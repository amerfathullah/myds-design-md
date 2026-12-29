import React, {
  ComponentProps,
  ForwardRefExoticComponent,
  Dispatch,
  KeyboardEvent,
  MouseEvent,
  RefObject,
  SetStateAction,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  forwardRef,
} from "react";
import { Command, useCommandState } from "cmdk";
import { Button, ButtonProps } from "./button";
import { CrossIcon, SearchIcon } from "../icons";
import { clx } from "../utils";
import { cva } from "class-variance-authority";
import { sharedContext } from "../utils/registry";
import { composeEventHandlers } from "../utils/compose-event-handlers";
import { focusWithoutScroll, isTabbable } from "../utils/focus";

type SearchBarSize = "small" | "medium" | "large";
const DEFAULT_SIZE: SearchBarSize = "medium";

/**
 * A results part mounted in a SearchBar: a SearchBarResults panel and the id
 * given to it, or a SearchBarResultsList, whether it's displayed, and its
 * hidden `--` option
 */
type Part =
  | { kind: "panel"; id: string | undefined }
  | {
      kind: "list";
      displayed: boolean;
      hiddenOption: RefObject<HTMLElement | null>;
    };

/** How SearchBarInput wires its <input>, from the parts mounted */
type Wiring = {
  /** Its `aria-expanded`: whether a listbox is displayed */
  expanded: boolean;
  /**
   * What its `aria-controls` names: cmdk's listbox, while one is mounted;
   * else the panel, by `givenId` or the generated id; else nothing
   */
  controls: "listbox" | "panel" | "nothing";
  /** The id given to the panel the input names, if any */
  givenId?: string;
};

// The input's wiring with no parts mounted, and until it reads them
const COLLAPSED: Wiring = { expanded: false, controls: "nothing" };

/**
 * The results parts mounted in one SearchBar. They add themselves from layout
 * effects, and SearchBarInput subscribes, so a part mounting, unmounting or
 * changing rewires the input alone, before paint. SearchBar's context value
 * never changes with them: on React 18 a change there during hydration would
 * client-render any `<Suspense>` boundary inside the bar (#204).
 */
function createParts() {
  const parts = new Set<Part>();
  const listeners = new Set<() => void>();
  let wiring = COLLAPSED;
  const rewire = () => {
    let lists = false;
    let displayed = false;
    let panels = false;
    let givenId: string | undefined;
    for (const part of parts) {
      if (part.kind === "list") {
        lists = true;
        displayed = displayed || part.displayed;
      } else {
        panels = true;
        // The last panel given an id wins, as the last id given did before
        if (part.id) givenId = part.id;
      }
    }
    const next: Wiring = lists
      ? { expanded: displayed, controls: "listbox" }
      : panels
        ? { expanded: false, controls: "panel", givenId }
        : COLLAPSED;
    if (
      next.expanded === wiring.expanded &&
      next.controls === wiring.controls &&
      next.givenId === wiring.givenId
    )
      return;
    wiring = next;
    listeners.forEach((listener) => listener());
  };
  return {
    /** Counts `part` as mounted until the function it returns is called */
    add: (part: Part) => {
      parts.add(part);
      rewire();
      return () => {
        parts.delete(part);
        rewire();
      };
    },
    /** Calls `listener` after each change of wiring, until unsubscribed */
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    wiring: () => wiring,
    /** The hidden `--` options of the lists displayed */
    displayedHiddenOptions: () => {
      const options: Element[] = [];
      for (const part of parts)
        if (part.kind === "list" && part.displayed && part.hiddenOption.current)
          options.push(part.hiddenOption.current);
      return options;
    },
  };
}

type Parts = ReturnType<typeof createParts>;

// Every copy of the library's major shares this context and its default, so
// a field added to it is optional, and read with a fallback (`registry.ts`)
type Context = {
  size: SearchBarSize;
  /** The id SearchBarResults renders when it's given none */
  generatedResultsId?: string;
  /**
   * What an older copy's SearchBarInput points `aria-controls` at. An older
   * copy's SearchBar sets it to the id given to SearchBarResults, else the
   * generated one; this one sets the generated one.
   */
  resultsId?: string;
  /**
   * Registers the id given to SearchBarResults in an older copy's SearchBar.
   * This one's does nothing: parts register in `parts`.
   */
  setGivenResultsId: Dispatch<SetStateAction<string | undefined>>;
  /** The results parts mounted in this SearchBar. An older copy has none. */
  parts?: Parts;
};

const SearchBarContext = sharedContext<Context>("SearchBarContext", {
  size: DEFAULT_SIZE,
  setGivenResultsId: () => {},
});

/**
 * Whether the nearest SearchBarResults is open. A SearchBarResultsList
 * outside one counts as displayed.
 */
const SearchBarResultsContext = sharedContext<{ open: boolean }>(
  "SearchBarResultsContext",
  { open: true },
);

const ignoreGivenResultsId = () => {};

// Layout effects don't run on the server, and React 18 warns there, so the
// server gets useEffect
const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

// SearchBarInput's wiring from `parts`. It's collapsed until a layout effect
// reads the parts, as in server HTML, so hydration matches; then it follows
// each change before paint.
function useWiring(parts: Parts | undefined) {
  const [wiring, setWiring] = useState(COLLAPSED);
  useBeforePaint(() => {
    if (!parts) return;
    const read = () => setWiring(parts.wiring());
    read();
    return parts.subscribe(read);
  }, [parts]);
  return wiring;
}

// The marker on SearchBarResultsList's hidden `--` option
const MARKER = "data-nothing-highlighted";

// Whether `element` belongs to the SearchBar whose cmdk root is `root`, not
// to one nested in it
const inRoot = (element: Element, root: Element) =>
  element.closest("[cmdk-root]") === root;

// The hidden `--` options in the SearchBar whose cmdk root is `root`
const hiddenOptions = (root: Element) =>
  [...root.querySelectorAll(`[cmdk-item][${MARKER}]`)].filter((option) =>
    inRoot(option, root),
  );

// The <input>s this copy's SearchBarInput renders. cmdk's own
// `aria-activedescendant` never reaches them, so `nameHighlighted` names
// their active option; it leaves other inputs to cmdk.
const ownInputs = new WeakSet<Element>();

// Sets `element`'s `aria-activedescendant` to `id`, or removes it for none
function setActive(element: Element, id: string | undefined) {
  if (id === undefined) element.removeAttribute("aria-activedescendant");
  else if (element.getAttribute("aria-activedescendant") !== id)
    element.setAttribute("aria-activedescendant", id);
}

/**
 * Points the `aria-activedescendant` of this copy's inputs and listboxes in
 * the SearchBar whose cmdk root is `root` at the highlighted result: the
 * option cmdk marks selected, in a list that's displayed, other than the
 * hidden `--`. With none, they name nothing. In an older copy's SearchBar,
 * which has no `parts`, every list counts as displayed.
 *
 * cmdk 1.1.1 works out its own id only when its selection changes, and before
 * the options re-render, so it can name a result that's no longer selected,
 * the hidden `--`, or an option that's gone (#398, #205). It puts that id on
 * the listbox after the props it spreads, so this sets it on the element,
 * after each commit that could change it.
 */
function nameHighlighted(root: Element, parts: Parts | undefined) {
  const displayed = parts
    ? parts.displayedHiddenOptions()
    : hiddenOptions(root);
  let highlighted: Element | undefined;
  for (const hidden of displayed) {
    const listbox = hidden.closest("[cmdk-list]");
    const option = listbox?.querySelector(
      `[cmdk-item][aria-selected="true"]:not([${MARKER}])`,
    );
    if (option && option.closest("[cmdk-list]") === listbox) {
      highlighted = option;
      break;
    }
  }
  for (const input of root.querySelectorAll("[cmdk-input]"))
    if (ownInputs.has(input) && inRoot(input, root))
      setActive(input, highlighted?.id);
  for (const hidden of hiddenOptions(root)) {
    const listbox = hidden.closest("[cmdk-list]");
    if (listbox)
      setActive(
        listbox,
        highlighted && listbox.contains(highlighted)
          ? highlighted.id
          : undefined,
      );
  }
}

/**
 * Names the highlighted result after every commit of the component calling
 * it, in the SearchBar `element` is in. The component re-renders when cmdk's
 * selection, or the id cmdk works out for it, changes, in the same commit as
 * cmdk's own parts.
 */
function useNameHighlighted(
  element: RefObject<Element | null>,
  parts: Parts | undefined,
) {
  useCommandState((state) => state.value);
  useCommandState((state) => state.selectedItemId);
  useBeforePaint(() => {
    const root = element.current?.closest("[cmdk-root]");
    if (root) nameHighlighted(root, parts);
  });
}

/**
 * Whether cmdk 1.1.1's root acts on `event`: ArrowDown, ArrowUp, Home, End
 * and Enter, and with `vimBindings` Ctrl+N, J, P and K. It skips a key sent
 * during an IME composition, and one whose React event reads as cancelled.
 */
function cmdkActsOn(event: KeyboardEvent, vimBindings: boolean) {
  if (
    event.defaultPrevented ||
    event.nativeEvent.isComposing ||
    event.keyCode === 229
  )
    return false;
  switch (event.key) {
    case "ArrowDown":
    case "ArrowUp":
    case "Home":
    case "End":
    case "Enter":
      return true;
    case "n":
    case "j":
    case "p":
    case "k":
      return vimBindings && event.ctrlKey;
    default:
      return false;
  }
}

// Whether `event` was pressed in the cmdk input of the root it reached
const inInput = (event: KeyboardEvent<HTMLDivElement>) => {
  const target = event.target as Partial<Element>;
  return (
    !!target.hasAttribute?.("cmdk-input") &&
    target.closest?.("[cmdk-root]") === event.currentTarget
  );
};

// Whether `event` is a key that edits the text in every state (#399): Home
// and End with any modifiers, and Meta+ArrowUp and Meta+ArrowDown with any
// others. cmdk 1.1.1 moves to the first or last option on each.
const editsText = ({ key, metaKey }: KeyboardEvent) =>
  key === "Home" ||
  key === "End" ||
  (metaKey && (key === "ArrowUp" || key === "ArrowDown"));

/**
 * Takes the hidden `--` options in `root` out of cmdk's navigation for the key
 * being handled (#205). cmdk 1.1.1 moves through, and selects first from, the
 * same options, `[cmdk-item]:not([aria-disabled="true"])`, and never checks
 * whether they're shown. So this marks each `aria-disabled` while cmdk moves,
 * and puts it back in a microtask, once the key's handlers have run: after a
 * query change, cmdk's select-first still lands on it.
 */
function skipHiddenOptions(root: Element) {
  const marked: [Element, string | null][] = [];
  for (const option of hiddenOptions(root))
    if (option.getAttribute("aria-disabled") !== "true") {
      marked.push([option, option.getAttribute("aria-disabled")]);
      option.setAttribute("aria-disabled", "true");
    }
  if (marked.length)
    queueMicrotask(() => {
      for (const [option, disabled] of marked)
        if (disabled === null) option.removeAttribute("aria-disabled");
        else option.setAttribute("aria-disabled", disabled);
    });
}

interface SearchBarProps extends ComponentProps<typeof Command> {
  size?: SearchBarSize;
}

/**
 * Uses cmdk's Command API. cmdk's keys act on the results only while a
 * SearchBarResultsList is displayed, and only when pressed in the input.
 * Otherwise the browser acts on them, as in a plain text field: Enter submits
 * a surrounding form. Home, End, Meta+ArrowUp and Meta+ArrowDown always edit
 * the text, and never move through the results. Your `onKeyDown` runs first,
 * once per key, and its `preventDefault` stops both.
 * @see https://github.com/pacocoursey/cmdk#command-cmdk-root
 */
const SearchBar: ForwardRefExoticComponent<SearchBarProps> = forwardRef(
  ({ children, className, size = DEFAULT_SIZE, onKeyDown, ...props }, ref) => {
    // One id per SearchBar, so two on a page don't share their results' id
    const generatedResultsId = useId();
    const [parts] = useState(createParts);
    const context = useMemo(
      () => ({
        size,
        generatedResultsId,
        resultsId: generatedResultsId,
        setGivenResultsId: ignoreGivenResultsId,
        parts,
      }),
      [size, generatedResultsId, parts],
    );
    return (
      <SearchBarContext.Provider value={context}>
        <Command
          ref={ref}
          className={clx("relative z-0", className)}
          shouldFilter={false}
          {...props}
          // cmdk calls this before it handles the key
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (!cmdkActsOn(event, props.vimBindings ?? true)) return;
            // Keep the key from cmdk while no list is displayed, when it's
            // pressed outside the input, such as on the clear button (#398),
            // and when it edits the text (#399). cmdk skips a key whose React
            // event reads as cancelled, and this cancels only that, so the
            // browser still acts on it.
            if (!inInput(event) || !parts.wiring().expanded || editsText(event))
              event.defaultPrevented = true;
            // The other keys move cmdk's selection, except Enter, and never
            // onto the hidden `--`
            else if (event.key !== "Enter")
              skipHiddenOptions(event.currentTarget);
          }}
        >
          {children}
        </Command>
      </SearchBarContext.Provider>
    );
  },
);
SearchBar.displayName = "SearchBar";

const search_bar_input_container_cva = cva(
  [
    // The border is 3:1 or more against the page, so the bar can be seen
    // (#582)
    "flex items-center bg-bg-white border border-bg-black-500 hover:border-bg-black-700 shadow-button",
    // Fainter while its input is disabled
    "has-[input:disabled]:border-otl-gray-200 has-[input:disabled]:hover:border-otl-gray-300",
    "has-[input:focus]:ring-3 has-[input:focus]:ring-fr-primary has-[input:focus]:border-otl-primary-300",
  ],
  {
    variants: {
      size: {
        small: "pl-[10px] pr-2 py-[6px] gap-2 rounded-sm text-sm",
        medium: "px-[12px] pr-2.5 py-[7px] gap-2 rounded-md text-body-md",
        large: "pl-[18px] pr-1.5 py-[6px] gap-2.5 rounded-full text-body-md",
      },
    },
    defaultVariants: {
      size: DEFAULT_SIZE,
    },
  },
);
export const SearchBarInputContainer: ForwardRefExoticComponent<
  ComponentProps<"div">
> = forwardRef(({ className, ...props }, ref) => {
  const { size } = useContext(SearchBarContext);
  return (
    <div
      ref={ref}
      className={search_bar_input_container_cva({ size, className })}
      {...props}
    />
  );
});
SearchBarInputContainer.displayName = "SearchBarInputContainer";

// A naming prop counts only when it holds text: `undefined`, as a
// prop-forwarding wrapper passes, and an empty or blank string name nothing
const hasText = (value: string | undefined): value is string =>
  typeof value === "string" && value.trim() !== "";

interface SearchBarInputProps extends Omit<
  ComponentProps<typeof Command.Input>,
  "asChild"
> {
  /**
   * A key that focuses the input from anywhere on the page, such as `"/"`. It
   * does nothing while the person types in a field or holds Ctrl, Alt or ⌘.
   * Show the key in a SearchBarHint. WCAG 2.1.4 asks for a way to turn a
   * single-key shortcut off, so there's none by default: pass `undefined`
   * when the person has turned yours off.
   */
  shortcut?: string;
}

// Whether a key pressed in `target` types into it
const takesText = (target: EventTarget | undefined) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches("input, textarea, select"));

/**
 * Focuses `input` when `shortcut` is pressed on its page. It leaves a key that
 * something has handled, and one it can't act on: while the input is hidden,
 * disabled or behind an open dialog, the key does what it does elsewhere.
 */
function useShortcut(
  input: RefObject<HTMLInputElement | null>,
  shortcut: string | undefined,
) {
  useEffect(() => {
    const document = input.current?.ownerDocument;
    if (!shortcut || !document) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== shortcut.toLowerCase()) return;
      if (event.defaultPrevented || event.isComposing) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      // The first is the element itself, in a shadow root too
      if (takesText(event.composedPath()[0])) return;
      const element = input.current;
      if (!element || !isTabbable(element)) return;
      if (element.closest('[aria-hidden="true"]')) return;
      event.preventDefault(); // Keeps the key out of the query
      element.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [input, shortcut]);
}

/**
 * Uses cmdk's Command.Input API. Its own `aria-labelledby` names the input,
 * then its own `aria-label`, then SearchBar's `label`; it has no default.
 * cmdk owns the input's `id`, so an `id` doesn't reach it: for a visible
 * label, point `aria-labelledby` at a Label's `id`.
 *
 * It's expanded while a SearchBarResultsList is displayed, and its
 * `aria-controls` names that listbox while one is mounted, else the
 * SearchBarResults panel, else nothing. An `aria-expanded` or
 * `aria-controls` you pass wins.
 * @see https://github.com/pacocoursey/cmdk#input-cmdk-input
 */
export const SearchBarInput: ForwardRefExoticComponent<SearchBarInputProps> =
  forwardRef(
    (
      {
        className,
        shortcut,
        "aria-controls": ariaControls,
        "aria-expanded": ariaExpanded,
        "aria-labelledby": ariaLabelledBy,
        ...props
      },
      ref,
    ) => {
      const { resultsId, generatedResultsId, parts } =
        useContext(SearchBarContext);
      const wiring = useWiring(parts);
      const input = useRef<HTMLInputElement>(null);
      // After every commit that changes the wiring or cmdk's selection, name
      // the highlighted result on this input
      useBeforePaint(
        () => void (input.current && ownInputs.add(input.current)),
      );
      useNameHighlighted(input, parts);
      useShortcut(input, shortcut);
      // A controlled value reaches cmdk only when it isn't cmdk's query
      // already, as when the author sets it. Typing then leaves cmdk's input
      // uncontrolled, so cmdk takes the query in its change handler, and
      // selects first inside the keystroke. A controlled cmdk input takes it
      // in an effect, which React 18.3 renders later: a key pressed in between
      // was undone (#205).
      const search = useCommandState((state) => state.search);
      const controlled = props.value != null;
      const toCmdk =
        controlled && props.value !== search ? props.value : undefined;
      // In an older copy's SearchBar, which has no parts, the input keeps that
      // copy's wiring: its results id, and cmdk's `aria-expanded`
      const controls =
        ariaControls != null
          ? { "aria-controls": ariaControls }
          : !parts
            ? { "aria-controls": resultsId }
            : wiring.controls === "listbox"
              ? {}
              : {
                  "aria-controls":
                    wiring.controls === "panel"
                      ? (wiring.givenId ?? generatedResultsId)
                      : undefined,
                };
      const expanded =
        ariaExpanded != null
          ? { "aria-expanded": ariaExpanded }
          : parts
            ? { "aria-expanded": wiring.expanded }
            : {};
      // cmdk's `aria-labelledby` points at its hidden label, which holds
      // SearchBar's `label`. It stays unless the author names the input: their
      // `aria-labelledby` replaces it, and their `aria-label` drops it, as
      // dom-accessibility-api, and so Testing Library, doesn't fall through
      // from an empty label to an `aria-label`. The key is left off the child
      // otherwise, since even an `undefined` there would erase cmdk's.
      const labelledBy = hasText(ariaLabelledBy)
        ? { "aria-labelledby": ariaLabelledBy }
        : hasText(props["aria-label"])
          ? { "aria-labelledby": undefined }
          : {};
      return (
        <Command.Input
          ref={ref}
          aria-keyshortcuts={shortcut || undefined}
          className={clx(
            "text-txt-black-900 placeholder:text-txt-black-500 min-w-0 flex-1 bg-transparent focus:outline-hidden",
            className,
          )}
          {...props}
          value={toCmdk}
          // After the props, so an untyped `asChild={false}` can't make cmdk
          // render a second <input> around this one (#206)
          asChild
        >
          {/* cmdk always says the input is expanded, and points `aria-controls`
        at its listbox, SearchBarResultsList, mounted or not. So the input is
        expanded only while a listbox is displayed, and names the listbox
        while one is mounted by leaving cmdk's `aria-controls` in place. With
        no list it names the SearchBarResults panel, and with no panel either
        an `undefined` erases cmdk's, so it never names a missing id. Server
        HTML is collapsed and names nothing, as the parts register only once
        the page hydrates. The wiring and the name sit on this child because
        a key it sets wins over cmdk's, even an `undefined` one, and cmdk
        sets its own after spreading ours. cmdk's `aria-activedescendant` is
        erased the same way: `nameHighlighted` sets it. A controlled value
        sits here too, so the <input> shows it while cmdk's isn't. */}
          <input
            ref={input}
            {...(controlled ? { value: props.value } : {})}
            {...controls}
            {...expanded}
            {...labelledBy}
            aria-activedescendant={undefined}
          />
        </Command.Input>
      );
    },
  );
SearchBarInput.displayName = "SearchBarInput";

/**
 * The icon-only search button. Screen readers announce it as "Search"; pass
 * an `aria-label` to name it in your site's language.
 */
export const SearchBarSearchButton: ForwardRefExoticComponent<ButtonProps> =
  forwardRef(({ className, ...props }, ref) => {
    const { size } = useContext(SearchBarContext);
    if (size === "large") {
      return (
        <Button
          ref={ref}
          className={clx(
            "border-primary-600 from-primary-400 to-primary-600 rounded-full border bg-linear-to-b/srgb p-1",
            className,
          )}
          aria-label="Search"
          {...props}
        >
          <SearchIcon aria-hidden="true" className="text-white" />
        </Button>
      );
    }
    return (
      <Button
        ref={ref}
        variant="default-ghost"
        className={clx("p-0", className)}
        aria-label="Search"
        {...props}
      >
        <SearchIcon aria-hidden="true" className="text-txt-black-500" />
      </Button>
    );
  });
SearchBarSearchButton.displayName = "SearchBarSearchButton";

/**
 * The icon-only clear button. Screen readers announce it as "Clear"; pass an
 * `aria-label` to name it in your site's language.
 */
export const SearchBarClearButton: ForwardRefExoticComponent<ButtonProps> =
  forwardRef(({ className, onClick, ...props }, ref) => {
    // The button usually goes with the query it clears, so focus returns to
    // the input, as with a browser's own search field, not to the button's
    // place (ADR-0019). The author's `onClick` runs first. Focus it moved
    // stays.
    const focusInput = ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
      const { activeElement, body } = currentTarget.ownerDocument;
      if (
        activeElement &&
        activeElement !== body &&
        activeElement !== currentTarget
      )
        return;
      const input = currentTarget
        .closest("[cmdk-root]")
        ?.querySelector<HTMLInputElement>("[cmdk-input]");
      if (input) focusWithoutScroll(input);
    };
    return (
      <Button
        ref={ref}
        variant="default-ghost"
        className={clx("p-0", className)}
        aria-label="Clear"
        {...props}
        onClick={composeEventHandlers(onClick, focusInput)}
      >
        <CrossIcon aria-hidden="true" className="text-txt-black-500" />
      </Button>
    );
  });
SearchBarClearButton.displayName = "SearchBarClearButton";

export const SearchBarHint: ForwardRefExoticComponent<ComponentProps<"div">> =
  forwardRef(({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clx(
          "text-txt-black-500 flex items-center gap-1 text-sm",
          className,
        )}
        {...props}
      />
    );
  });
SearchBarHint.displayName = "SearchBarHint";

const search_bar_results_dropdown_cva = cva(
  [
    "-z-10 bg-bg-white absolute w-full border border-t-0 border-otl-gray-200 shadow px-[6px] py-[8px] shadow-context-menu",
    "before:bg-bg-white before:-left-px before:-right-px before:-top-4 before:border-x before:border-otl-gray-200  before:h-4 before:absolute",
  ],
  {
    variants: {
      size: {
        small: "rounded-b-sm",
        medium: "rounded-b-md",
        large: "rounded-b-2xl",
      },
    },
    defaultVariants: {
      size: DEFAULT_SIZE,
    },
  },
);
/**
 * The results panel. SearchBarInput's `aria-controls` names it while no
 * SearchBarResultsList is mounted, and the listbox while one is. Its id is
 * generated, one per SearchBar, unless you pass one. A list inside it is
 * displayed only while it's `open`.
 */
export const SearchBarResults: ForwardRefExoticComponent<
  ComponentProps<"div"> & {
    open: boolean;
  }
> = forwardRef(({ className, open, id, ...props }, ref) => {
  const { size, generatedResultsId, setGivenResultsId, parts } =
    useContext(SearchBarContext);
  // Count this panel, and the id given to it, from before the browser paints
  // until it unmounts. An older copy's SearchBar has no parts: point its
  // input at a given id, and stop when it's taken away, unless another has
  // replaced it by then.
  useBeforePaint(() => {
    if (parts) return parts.add({ kind: "panel", id: id || undefined });
    if (!id) return;
    setGivenResultsId(id);
    return () =>
      setGivenResultsId((current) => (current === id ? undefined : current));
  }, [parts, id, setGivenResultsId]);
  const results = useMemo(() => ({ open: Boolean(open) }), [open]);
  return (
    <SearchBarResultsContext.Provider value={results}>
      <div
        ref={ref}
        className={clx(
          search_bar_results_dropdown_cva({ size, className }),
          !open && "hidden",
        )}
        {...props}
        id={id || generatedResultsId}
      />
    </SearchBarResultsContext.Provider>
  );
});
SearchBarResults.displayName = "SearchBarResults";

/**
 * Uses cmdk's Command.List API. Screen readers announce the list as
 * "Suggestions"; pass an `aria-label` to name it in your site's language.
 * While it's mounted, SearchBarInput's `aria-controls` names it, and the
 * input is expanded unless the SearchBarResults around it is closed. Past
 * 400px high it scrolls; a `max-h-*` in `className` changes that.
 * @see https://github.com/pacocoursey/cmdk#list-cmdk-list
 */
export const SearchBarResultsList: ForwardRefExoticComponent<
  ComponentProps<typeof Command.List>
> = forwardRef(
  ({ children, "aria-label": ariaLabel, label, className, ...props }, ref) => {
    const { parts } = useContext(SearchBarContext);
    const { open } = useContext(SearchBarResultsContext);
    const hiddenOption = useRef<HTMLDivElement>(null);
    // Count this list, whether it's displayed, and its hidden `--` option, from
    // before the browser paints until it unmounts
    useBeforePaint(
      () => parts?.add({ kind: "list", displayed: open, hiddenOption }),
      [parts, open],
    );
    // After every commit that changes this list or cmdk's selection, name the
    // highlighted result, and again once the list has gone
    useNameHighlighted(hiddenOption, parts);
    useBeforePaint(() => {
      const root = hiddenOption.current?.closest("[cmdk-root]");
      if (root) return () => queueMicrotask(() => nameHighlighted(root, parts));
    }, [parts]);
    return (
      // cmdk names the listbox from `label`, after the props it spreads, so an
      // `aria-label` reaches the listbox only through `label`
      <Command.List
        ref={ref}
        label={ariaLabel ?? label ?? "Suggestions"}
        className={clx("max-h-[400px] overflow-y-auto", className)}
        {...props}
      >
        {/* The hidden `--` option, which holds cmdk's selection while nothing
      is highlighted. cmdk 1.1.1 selects the first option it finds, at rest,
      after each query change, and when the highlighted result unmounts, so
      this one keeps any result from being highlighted until the person moves
      into the results. cmdk's navigation finds options the same way, so
      SearchBar marks this one disabled for each key that moves (#205), and
      never names it in `aria-activedescendant` (#398). It finds it by its
      marker. Both rely on cmdk 1.1.1's internals, which is why cmdk is
      pinned to exactly 1.1.1 (ADR-0015). */}
        <Command.Item
          ref={hiddenOption}
          className="hidden"
          data-nothing-highlighted=""
        >
          --
        </Command.Item>
        {children}
      </Command.List>
    );
  },
);
SearchBarResultsList.displayName = "SearchBarResultsList";

/**
 * Uses cmdk's Command.Group API.
 * @see https://github.com/pacocoursey/cmdk#group-cmdk-group-hidden
 */
export const SearchBarResultsGroup: ForwardRefExoticComponent<
  ComponentProps<typeof Command.Group>
> = forwardRef(({ className, ...props }, ref) => {
  return (
    <Command.Group
      ref={ref}
      className={clx(
        "my-2 text-sm first:mt-0 last:mt-0",
        "[&_[cmdk-group-heading]]:text-txt-black-500 [&_[cmdk-group-heading]]:mb-1 [&_[cmdk-group-heading]]:ml-3 [&_[cmdk-group-heading]]:font-medium",
        className,
      )}
      {...props}
    />
  );
});
SearchBarResultsGroup.displayName = "SearchBarResultsGroup";

/**
 * Uses cmdk's Command.Item API.
 *
 * DOM focus stays in the input, so the highlighted result, the one Enter
 * chooses, shows the guideline's `bg-washed` fill and a 3px inset
 * `fr-primary` ring. The fill alone is 1.055:1 against the panel in dark
 * (#269).
 * @see https://github.com/pacocoursey/cmdk#item-cmdk-item-data-disabled-data-selected
 */
export const SearchBarResultsItem: ForwardRefExoticComponent<
  ComponentProps<typeof Command.Item>
> = forwardRef(({ className, ...props }, ref) => {
  return (
    <Command.Item
      ref={ref}
      className={clx(
        "data-[selected=true]:bg-bg-washed data-[selected=true]:ring-fr-primary text-txt-black-900 flex cursor-pointer items-center gap-2 rounded px-3 py-2 data-[selected=true]:ring-3 data-[selected=true]:ring-inset",
        className,
      )}
      {...props}
    />
  );
});
SearchBarResultsItem.displayName = "SearchBarResultsItem";

export { SearchBar };
