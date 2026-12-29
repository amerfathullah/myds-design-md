"use client";

import { baseKeymap, setBlockType, toggleMark } from "prosemirror-commands";
import { history, redo, undo } from "prosemirror-history";
import { keymap } from "prosemirror-keymap";
import type { MarkType } from "prosemirror-model";
import {
  liftListItem,
  sinkListItem,
  splitListItem,
} from "prosemirror-schema-list";
import { type Command, EditorState, TextSelection } from "prosemirror-state";
import { Decoration, DecorationSet, EditorView } from "prosemirror-view";
import {
  ComponentProps,
  FocusEvent,
  forwardRef,
  ForwardRefExoticComponent,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  RefAttributes,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { BoldIcon } from "../icons/bold";
import { BulletedListIcon } from "../icons/bulleted-list";
import { CheckIcon } from "../icons/check";
import { CrossIcon } from "../icons/cross";
import { EditIcon } from "../icons/edit";
import { EllipsisVerticalIcon } from "../icons/ellipsis-vertical";
import { ItalicIcon } from "../icons/italic";
import { LinkIcon } from "../icons/link";
import { NumberedListIcon } from "../icons/numbered-list";
import { RedoIcon } from "../icons/redo";
import { StrikethroughIcon } from "../icons/strikethrough";
import { UnderlineIcon } from "../icons/underline";
import { UndoIcon } from "../icons/undo";
import { UnlinkIcon } from "../icons/unlink";
import { clx } from "../utils";
import { focusWithoutScroll } from "../utils/focus";
import {
  documentFrom,
  hrefFrom,
  htmlFrom,
  isEmpty,
  linkAt,
  listAt,
  schema,
  toggleList,
} from "../utils/rich-text";
import { Button, ButtonIcon } from "./button";
import { Input, InputIcon } from "./input";
import { Link } from "./link";
import { Popover, PopoverAnchor, PopoverContent, PopoverTail } from "./popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

const defaultLabels = {
  toolbar: "Formatting",
  style: "Text style",
  paragraph: "Paragraph",
  heading: (level: number) => `Heading ${level}`,
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strikethrough: "Strikethrough",
  numberedList: "Numbered list",
  bulletedList: "Bulleted list",
  link: "Link",
  undo: "Undo",
  redo: "Redo",
  more: "More",
  linkAddress: "Link address",
  linkInvalid: "Enter a web address, such as https://www.malaysia.gov.my",
  saveLink: "Save link",
  cancelLink: "Cancel",
  editLink: "Edit link",
  removeLink: "Remove link",
};

/** The text of the editor's controls, in your site's language */
export type WysiwygEditorLabels = typeof defaultLabels;

const HEADINGS = [1, 2, 3, 4, 5, 6] as const;

// Each style is shown in itself, as the guideline draws the menu
const heading_text = {
  1: "text-rich-h1 font-semibold",
  2: "text-rich-h2 font-semibold",
  3: "text-rich-h3 font-semibold",
  4: "text-rich-h4 font-semibold",
  5: "text-rich-h5 font-semibold",
  6: "text-rich-h6 font-semibold",
};

const { nodes, marks } = schema;

// The link pop-up, and the text it's about
type LinkPopup = {
  mode: "view" | "edit";
  from: number;
  to: number;
  href: string;
  /** Whether a click on the link opened it, which leaves focus in the text */
  clicked?: boolean;
};

const takeFocus = (field: HTMLElement | null) => field?.focus();

const createState = (html: string) =>
  EditorState.create({ doc: documentFrom(html) });

export interface WysiwygEditorProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange" | "ref"
> {
  /** The text as HTML, when your app holds it. "" is an empty editor. */
  value?: string;
  /** The HTML it starts with */
  defaultValue?: string;
  /** Called with the text's HTML as it changes, and "" once it's empty */
  onValueChange?: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Sets the text's `aria-invalid`, which shows the error styling */
  invalid?: boolean | null;
  /** The name a form submits the HTML under */
  name?: string;
  /** The `id` of the form it's in, when it's outside that form */
  form?: string;
  /** Its controls' text, each in place of the English default */
  labels?: Partial<WysiwygEditorLabels>;
}

/**
 * A field for text with headings, lists and links, which it takes and gives
 * as HTML. Name it with `aria-labelledby` or `aria-label`: a `<label>` can't
 * name what isn't a form control. Its ref is the element the text is typed in.
 *
 * It drops what it can't show, scripts included, from the HTML it's given.
 * Your server still has to clean the HTML it's sent.
 */
const WysiwygEditor: ForwardRefExoticComponent<
  WysiwygEditorProps & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, WysiwygEditorProps>(
  (
    {
      value,
      defaultValue = "",
      onValueChange,
      placeholder,
      disabled = false,
      invalid,
      name,
      form,
      labels: ownLabels,
      className,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": labelledBy,
      "aria-describedby": describedBy,
      "aria-required": required,
      ...props
    },
    ref,
  ) => {
    const labels = { ...defaultLabels, ...ownLabels };
    const moreId = useId();
    const hintId = useId();

    const mount = useRef<HTMLDivElement>(null);
    const view = useRef<EditorView | null>(null);
    const hidden = useRef<HTMLInputElement>(null);
    const [state, setState] = useState<EditorState>();
    // The HTML last given to the app, or taken from it
    const html = useRef(value ?? defaultValue);
    const [submitted, setSubmitted] = useState(html.current);
    const [popup, setPopup] = useState<LinkPopup>();
    // The last one stays as it is, and where it is, while it fades out
    // A new one, with its own focus on opening, takes its place at once.
    const [openings, setOpenings] = useState(0);
    const lastPopup = useRef<LinkPopup | undefined>(undefined);
    const [address, setAddress] = useState("");
    const [refused, setRefused] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [stop, setStop] = useState("style");

    useImperativeHandle(ref, () => mount.current!, []);

    // What the editor's callbacks read, as of the last render
    const latest = useRef({ disabled, onValueChange, popup });
    useEffect(() => {
      latest.current = { disabled, onValueChange, popup };
    });

    const openPopup = useCallback((next: LinkPopup) => {
      if (!latest.current.popup) setOpenings((count) => count + 1);
      lastPopup.current = next;
      setPopup(next);
      setAddress(next.href);
      setRefused(false);
    }, []);

    const openLink = useCallback(() => {
      if (!view.current) return;
      const { state } = view.current;
      const { from, to } = state.selection;
      const link = linkAt(state, from);
      if (link && to <= link.to) openPopup({ mode: "view", ...link });
      else openPopup({ mode: "edit", from, to, href: "" });
    }, [openPopup]);

    const plugins = useCallback(
      () => [
        history(),
        keymap({
          "Mod-z": undo,
          "Shift-Mod-z": redo,
          "Mod-y": redo,
          "Mod-b": toggleMark(marks.bold),
          "Mod-i": toggleMark(marks.italic),
          "Mod-u": toggleMark(marks.underline),
          "Mod-k": () => {
            openLink();
            return true;
          },
          // Tab isn't one of these, so that it always leaves the editor
          "Mod-]": sinkListItem(nodes.list_item),
          "Mod-[": liftListItem(nodes.list_item),
          Enter: splitListItem(nodes.list_item),
          "Shift-Enter": (state, dispatch) => {
            dispatch?.(
              state.tr
                .replaceSelectionWith(nodes.hard_break.create())
                .scrollIntoView(),
            );
            return true;
          },
        }),
        keymap(baseKeymap),
      ],
      [openLink],
    );

    useEffect(() => {
      const editor = new EditorView(
        { mount: mount.current! },
        {
          state: createState(html.current).reconfigure({ plugins: plugins() }),
          editable: () => !latest.current.disabled,
          // Shows the text a link is for while its address is typed, as the
          // browser shows a selection only where focus is
          decorations: ({ doc }) => {
            const { popup } = latest.current;
            return popup?.mode === "edit" && popup.to <= doc.content.size
              ? DecorationSet.create(doc, [
                  Decoration.inline(popup.from, popup.to, {
                    class: "bg-bg-primary-100",
                  }),
                ])
              : null;
          },
          dispatchTransaction: (transaction) => {
            const next = editor.state.apply(transaction);
            editor.updateState(next);
            setState(next);
            const { popup } = latest.current;
            if (
              popup &&
              (transaction.docChanged ||
                next.selection.from < popup.from ||
                next.selection.to > popup.to)
            )
              setPopup(undefined);
            if (!transaction.docChanged) return;
            html.current = htmlFrom(next.doc);
            setSubmitted(html.current);
            latest.current.onValueChange?.(html.current);
          },
          handleClick: (editor, pos) => {
            const link = linkAt(editor.state, pos);
            if (link && editor.editable)
              openPopup({ mode: "view", clicked: true, ...link });
            else setPopup(undefined);
            return false;
          },
        },
      );
      view.current = editor;
      setState(editor.state);
      return () => {
        view.current = null;
        editor.destroy();
      };
    }, [openPopup, plugins]);

    // Takes new HTML from the app, not the HTML it was just given. An undo
    // doesn't go back past it.
    const load = useCallback(
      (next: string) => {
        html.current = next;
        setSubmitted(next);
        setPopup(undefined);
        if (!view.current) return;
        const state = createState(next).reconfigure({ plugins: plugins() });
        view.current.updateState(state);
        setState(state);
      },
      [plugins],
    );
    useEffect(() => {
      if (value !== undefined && value !== html.current) load(value);
    }, [value, load]);

    // `editable` and `decorations` are read again
    useEffect(() => {
      view.current?.setProps({});
    }, [disabled, popup]);

    const first = useRef(value ?? defaultValue);
    useEffect(() => {
      const owner = hidden.current?.form;
      const reset = () => {
        load(first.current);
        latest.current.onValueChange?.(first.current);
      };
      owner?.addEventListener("reset", reset);
      return () => owner?.removeEventListener("reset", reset);
    }, [form, load]);

    const run = (command: Command) => {
      const editor = view.current;
      if (editor) command(editor.state, editor.dispatch);
    };
    const can = (command: Command) => Boolean(state && command(state));

    const hasMark = (type: MarkType) => {
      if (!state) return false;
      const { from, to, empty, $from } = state.selection;
      return empty
        ? Boolean(type.isInSet(state.storedMarks ?? $from.marks()))
        : state.doc.rangeHasMark(from, to, type);
    };

    const block = state?.selection.$from.parent;
    const style = block?.type === nodes.heading ? `h${block.attrs.level}` : "p";
    const list = state && listAt(state);

    const setStyle = (next: string) => {
      run(
        next === "p"
          ? setBlockType(nodes.paragraph)
          : setBlockType(nodes.heading, { level: Number(next.slice(1)) }),
      );
    };

    // Closes the pop-up, back to the text at once: the pop-up fades out first,
    // and what's typed meanwhile would be lost
    const leavePopup = () => {
      setPopup(undefined);
      view.current?.focus();
    };

    const saveLink = () => {
      const editor = view.current;
      const href = hrefFrom(address);
      if (!editor || !popup) return;
      if (!href) {
        setRefused(true);
        return;
      }
      const { tr } = editor.state;
      const { from, to } = popup;
      const mark = marks.link.create({ href });
      // With nothing selected, the address is the link's text
      if (from === to) tr.insertText(address.trim(), from);
      const end = from === to ? from + address.trim().length : to;
      tr.removeMark(from, end, marks.link)
        .addMark(from, end, mark)
        .setSelection(TextSelection.create(tr.doc, end));
      editor.dispatch(tr);
      leavePopup();
    };

    const removeLink = () => {
      const editor = view.current;
      if (!editor || !popup) return;
      editor.dispatch(
        editor.state.tr.removeMark(popup.from, popup.to, marks.link),
      );
      leavePopup();
    };

    // Where the pop-up points: the middle of the text it's about
    const anchor = useRef({
      get contextElement() {
        return view.current?.dom;
      },
      getBoundingClientRect: () => {
        const editor = view.current;
        const popup = lastPopup.current;
        if (!editor || !popup) return new DOMRect();
        const size = editor.state.doc.content.size;
        const start = editor.coordsAtPos(Math.min(popup.from, size), 1);
        const end = editor.coordsAtPos(Math.min(popup.to, size), -1);
        // Over more than one line, it points at the last
        const left = start.top < end.top ? end.left : start.left;
        return new DOMRect(
          Math.min(left, end.right),
          end.top,
          Math.abs(end.right - left),
          end.bottom - end.top,
        );
      },
    });

    // The toolbar is one stop for Tab, and the arrow keys move in it. Once
    // focus leaves, the stop is its first control again, which is shown at
    // any width.
    const handleToolbarKey = (event: KeyboardEvent<HTMLDivElement>) => {
      const { key, currentTarget, target } = event;
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
      if (!currentTarget.contains(target as Element)) return; // The menu's
      const controls = [
        ...currentTarget.querySelectorAll<HTMLElement>("[data-tool]"),
      ].filter((control) => control.checkVisibility?.() ?? true);
      const at = controls.indexOf(target as HTMLElement);
      const last = controls.length - 1;
      const next = {
        ArrowLeft: at === 0 ? last : at - 1,
        ArrowRight: at === last ? 0 : at + 1,
        Home: 0,
        End: last,
      }[key as "Home"];
      event.preventDefault();
      if (controls[next]) focusWithoutScroll(controls[next]);
    };

    const tool = (key: string) => ({
      "data-tool": key,
      tabIndex: key === stop ? 0 : -1,
      disabled,
      onFocus: () => setStop(key),
    });

    const renderButton = (
      key: string,
      label: string,
      icon: ReactElement,
      command: Command | (() => void),
      {
        pressed,
        enabled = true,
      }: { pressed?: boolean; enabled?: boolean } = {},
    ) => (
      <Button
        type="button"
        variant="default-ghost"
        iconOnly
        aria-label={label}
        title={label}
        aria-pressed={pressed}
        // Not `disabled`, which would drop the focus of a person who has just
        // undone the last change
        aria-disabled={enabled ? undefined : true}
        className={clx(
          "text-txt-black-900 aria-pressed:bg-bg-washed-active",
          "aria-disabled:text-txt-black-disabled aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent",
        )}
        {...tool(key)}
        // The text keeps its focus and selection
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event: MouseEvent) => {
          if (!enabled) return;
          run(command as Command);
          // From the keyboard, focus stays on the button
          if (event.detail > 0 && key !== "link") view.current?.focus();
        }}
      >
        <ButtonIcon>{icon}</ButtonIcon>
      </Button>
    );
    const divider = (shown?: string) => (
      <span
        aria-hidden="true"
        className={clx("bg-otl-gray-200 mx-1.5 h-[18px] w-px shrink-0", shown)}
      />
    );

    return (
      <div
        className={clx(
          "border-bg-black-500 bg-bg-white font-body shadow-button w-full rounded-md border transition-colors",
          "has-[[role=textbox]:focus]:border-otl-primary-300 has-[[role=textbox]:focus]:ring-fr-primary has-[[role=textbox]:focus]:ring-3",
          invalid &&
            "border-bg-danger-600 has-[[role=textbox]:focus]:border-bg-danger-600 has-[[role=textbox]:focus]:ring-fr-danger",
          disabled && "border-otl-gray-200 bg-bg-washed",
          className,
        )}
        {...props}
      >
        {/* The keys and the focus are its controls', which bubble here */}
        <div
          role="toolbar"
          aria-label={labels.toolbar}
          tabIndex={-1}
          className="border-otl-gray-200 flex flex-wrap items-center gap-x-1 border-b px-[7px] focus:outline-hidden"
          onKeyDown={handleToolbarKey}
          onBlur={(event: FocusEvent<HTMLDivElement>) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setStop("style");
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-1 py-[7px] sm:flex-none">
            <Select
              size="small"
              value={style}
              onValueChange={setStyle}
              disabled={disabled}
            >
              <SelectTrigger
                aria-label={labels.style}
                className="mr-1 min-w-0"
                {...tool("style")}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                className="max-h-80"
                // Back to the text: on the trigger, the next letters typed
                // would pick another style
                onCloseAutoFocus={(event) => {
                  event.preventDefault();
                  view.current?.focus();
                }}
              >
                <SelectItem value="p" className="text-rich-p font-normal">
                  {labels.paragraph}
                </SelectItem>
                {HEADINGS.map((level) => (
                  <SelectItem
                    key={level}
                    value={`h${level}`}
                    className={heading_text[level]}
                  >
                    {labels.heading(level)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {renderButton(
              "bold",
              labels.bold,
              <BoldIcon aria-hidden="true" />,
              toggleMark(marks.bold),
              { pressed: hasMark(marks.bold) },
            )}
            {renderButton(
              "italic",
              labels.italic,
              <ItalicIcon aria-hidden="true" />,
              toggleMark(marks.italic),
              { pressed: hasMark(marks.italic) },
            )}
            {renderButton(
              "underline",
              labels.underline,
              <UnderlineIcon aria-hidden="true" />,
              toggleMark(marks.underline),
              { pressed: hasMark(marks.underline) },
            )}
            {renderButton(
              "strikethrough",
              labels.strikethrough,
              <StrikethroughIcon aria-hidden="true" />,
              toggleMark(marks.strikethrough),
              { pressed: hasMark(marks.strikethrough) },
            )}
            <span className="ml-auto sm:hidden">
              <Button
                type="button"
                variant="default-ghost"
                iconOnly
                aria-label={labels.more}
                title={labels.more}
                aria-expanded={expanded}
                aria-controls={moreId}
                className="text-txt-black-900 aria-expanded:bg-bg-washed-active"
                {...tool("more")}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setExpanded(!expanded)}
              >
                <ButtonIcon>
                  <EllipsisVerticalIcon aria-hidden="true" />
                </ButtonIcon>
              </Button>
            </span>
          </div>
          <div
            id={moreId}
            className={clx(
              "border-otl-divider w-full items-center gap-1 border-t py-[7px] sm:flex sm:w-auto sm:flex-1 sm:border-t-0",
              expanded ? "flex" : "hidden",
            )}
          >
            {divider("hidden sm:block")}
            {renderButton(
              "numbered-list",
              labels.numberedList,
              <NumberedListIcon aria-hidden="true" />,
              toggleList(nodes.ordered_list),
              { pressed: list === nodes.ordered_list },
            )}
            {renderButton(
              "bulleted-list",
              labels.bulletedList,
              <BulletedListIcon aria-hidden="true" />,
              toggleList(nodes.bullet_list),
              { pressed: list === nodes.bullet_list },
            )}
            {divider()}
            {renderButton(
              "link",
              labels.link,
              <LinkIcon aria-hidden="true" />,
              () => (popup ? leavePopup() : openLink()),
              { pressed: hasMark(marks.link) },
            )}
            <span className="ml-auto flex gap-1">
              {renderButton(
                "undo",
                labels.undo,
                <UndoIcon aria-hidden="true" />,
                undo,
                { enabled: can(undo) },
              )}
              {renderButton(
                "redo",
                labels.redo,
                <RedoIcon aria-hidden="true" />,
                redo,
                { enabled: can(redo) },
              )}
            </span>
          </div>
        </div>
        <div className="relative">
          <div
            ref={mount}
            id={id}
            role="textbox"
            aria-multiline="true"
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            aria-required={required}
            aria-invalid={invalid ?? undefined}
            aria-disabled={disabled || undefined}
            aria-placeholder={placeholder}
            suppressContentEditableWarning
            className={clx(
              "rich-text min-h-[152px] rounded-b-md p-[15px] wrap-break-word whitespace-pre-wrap focus:outline-hidden",
              disabled &&
                "text-txt-black-disabled cursor-not-allowed [&_a]:text-inherit",
            )}
          />
          {placeholder && (state ? isEmpty(state.doc) : !submitted) && (
            <span
              aria-hidden="true"
              className="text-rich-p text-txt-black-500 pointer-events-none absolute top-[15px] right-[15px] left-[15px]"
            >
              {placeholder}
            </span>
          )}
        </div>
        <input
          ref={hidden}
          type="hidden"
          name={name}
          form={form}
          value={submitted}
          disabled={disabled || !name}
        />
        <Popover
          open={popup !== undefined}
          onOpenChange={(open) => {
            if (!open) setPopup(undefined);
          }}
        >
          <PopoverAnchor virtualRef={anchor} />
          <PopoverContent
            key={openings}
            sideOffset={0}
            collisionPadding={8}
            aria-label={labels.link}
            className="flex w-auto max-w-[calc(100vw-1rem)] items-start gap-1 rounded-lg p-1.5"
            // A click on a link shows its address and leaves the cursor there
            onOpenAutoFocus={(event) => {
              if (popup?.clicked) event.preventDefault();
            }}
            onEscapeKeyDown={(event) => {
              event.preventDefault();
              leavePopup();
            }}
            // Focus is where it should be by then
            onCloseAutoFocus={(event) => event.preventDefault()}
            onInteractOutside={(event) => {
              // A press on the link button or in the text closes it, or opens
              // the one of another link, by itself
              const target = event.target as Element;
              if (
                target.closest('[data-tool="link"]') ||
                view.current?.dom.contains(target)
              )
                event.preventDefault();
            }}
          >
            {lastPopup.current?.mode === "view" ? (
              <>
                <Link
                  href={lastPopup.current.href}
                  newTab
                  rel="noopener noreferrer"
                  primary
                  underline="hover"
                  className="text-body-sm my-1.5 ml-2 max-w-[300px] truncate rounded-xs"
                >
                  {lastPopup.current.href}
                </Link>
                <span
                  aria-hidden="true"
                  className="bg-otl-gray-200 mx-2 h-5 w-px shrink-0 self-center"
                />
                <Button
                  type="button"
                  variant="default-ghost"
                  iconOnly
                  aria-label={labels.editLink}
                  title={labels.editLink}
                  onClick={() =>
                    popup &&
                    openPopup({ ...popup, mode: "edit", clicked: false })
                  }
                >
                  <ButtonIcon>
                    <EditIcon aria-hidden="true" />
                  </ButtonIcon>
                </Button>
                <Button
                  type="button"
                  variant="default-ghost"
                  iconOnly
                  aria-label={labels.removeLink}
                  title={labels.removeLink}
                  onClick={removeLink}
                >
                  <ButtonIcon>
                    <UnlinkIcon aria-hidden="true" />
                  </ButtonIcon>
                </Button>
              </>
            ) : (
              <>
                <div className="w-[300px] min-w-0 shrink">
                  <Input
                    type="url"
                    ref={takeFocus}
                    aria-label={labels.linkAddress}
                    aria-describedby={refused ? hintId : undefined}
                    placeholder="https://"
                    value={address}
                    invalid={refused}
                    onChange={(event) => {
                      setAddress(event.target.value);
                      setRefused(false);
                    }}
                    // Not a form of its own, whose submit would reach the
                    // page's form through React
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return;
                      event.preventDefault();
                      saveLink();
                    }}
                  >
                    <InputIcon>
                      <LinkIcon
                        aria-hidden="true"
                        className="text-txt-black-700"
                      />
                    </InputIcon>
                  </Input>
                  {refused && (
                    <p
                      id={hintId}
                      role="alert"
                      className="text-body-sm text-txt-danger mt-1.5 px-1"
                    >
                      {labels.linkInvalid}
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  variant="default-ghost"
                  iconOnly
                  aria-label={labels.saveLink}
                  title={labels.saveLink}
                  onClick={saveLink}
                >
                  <ButtonIcon>
                    <CheckIcon
                      aria-hidden="true"
                      className="text-txt-success"
                    />
                  </ButtonIcon>
                </Button>
                <Button
                  type="button"
                  variant="danger-ghost"
                  iconOnly
                  aria-label={labels.cancelLink}
                  title={labels.cancelLink}
                  onClick={leavePopup}
                >
                  <ButtonIcon>
                    <CrossIcon aria-hidden="true" />
                  </ButtonIcon>
                </Button>
              </>
            )}
            <PopoverTail />
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);
WysiwygEditor.displayName = "WysiwygEditor";

export { WysiwygEditor };
