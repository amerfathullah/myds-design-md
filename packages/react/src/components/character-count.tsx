"use client";

import {
  ComponentProps,
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { clx } from "../utils";
import { useBothRefs } from "../utils/set-ref";
import { TextArea } from "./textarea";

const characters = (count: number) =>
  `${count} ${count === 1 ? "character" : "characters"}`;

export interface CharacterCountProps extends Omit<
  ComponentProps<typeof TextArea>,
  "maxLength"
> {
  /**
   * The most characters the field takes. The person can type past it, and is
   * told by how much. It counts as `maxLength` on a `<textarea>` does, so an
   * emoji counts as 2 or more.
   */
  limit: number;
  /**
   * How many characters are left when the count turns to a warning
   * @default 10
   */
  warnAt?: number;
  /**
   * The count's text while there's room
   * @default (count) => `${count} characters remaining`
   */
  remainingLabel?: (count: number) => string;
  /**
   * Its text from `warnAt` characters down to none
   * @default (count) => `${count} characters left`
   */
  nearLabel?: (count: number) => string;
  /**
   * Its text past the limit, from how far past it is. A form can't be
   * submitted meanwhile, and the browser gives this as the reason.
   * @default (count) => `-${count} characters over the limit`
   */
  overLabel?: (count: number) => string;
}

/** A TextArea with a count under it of the characters left to type */
const CharacterCount = forwardRef<HTMLTextAreaElement, CharacterCountProps>(
  (
    {
      limit,
      warnAt = 10,
      remainingLabel = (count) => `${characters(count)} remaining`,
      nearLabel = (count) => `${characters(count)} left`,
      overLabel = (count) => `-${characters(count)} over the limit`,
      className,
      invalid,
      value,
      defaultValue,
      onChange,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) => {
    const countId = useId();
    const field = useRef<HTMLTextAreaElement | null>(null);
    const fieldRef = useBothRefs(
      ref,
      useCallback((node: HTMLTextAreaElement | null) => {
        field.current = node;
      }, []),
    );

    const [typed, setTyped] = useState(String(defaultValue ?? "").length);
    const length = value === undefined ? typed : String(value).length;
    useEffect(() => {
      const element = field.current;
      if (!element) return;
      const read = () => setTyped(element.value.length);
      // What was typed before the page's script loaded, or that the browser
      // kept from the last visit
      read();
      const { form } = element;
      // The form empties its fields once this event is over
      const onReset = () => setTimeout(read);
      form?.addEventListener("reset", onReset);
      return () => form?.removeEventListener("reset", onReset);
    }, [props.form]);

    const left = limit - length;
    const over = left < 0;
    const text = over
      ? overLabel(-left)
      : (left <= warnAt ? nearLabel : remainingLabel)(left);

    const error = over ? text : "";
    const lastError = useRef("");
    useEffect(() => {
      // An error the app set itself stays, unless this one takes its place
      if (error || lastError.current) field.current?.setCustomValidity(error);
      lastError.current = error;
    }, [error]);

    // Read out once typing stops, not at each key
    const [announced, setAnnounced] = useState("");
    const lastText = useRef(text);
    useEffect(() => {
      if (lastText.current === text) return;
      const timer = setTimeout(() => {
        lastText.current = text;
        setAnnounced(text);
      }, 1000);
      return () => clearTimeout(timer);
    }, [text]);

    return (
      <div className={clx("flex w-full flex-col gap-1.5", className)}>
        <TextArea
          ref={fieldRef}
          {...props}
          value={value}
          defaultValue={defaultValue}
          invalid={over || invalid}
          aria-describedby={clx(describedBy, countId)}
          onChange={(event) => {
            setTyped(event.target.value.length);
            onChange?.(event);
          }}
        />
        <p
          id={countId}
          className={clx(
            "text-body-sm text-txt-black-500",
            left <= warnAt && "text-txt-warning",
            over && "text-txt-danger",
          )}
        >
          {text}
        </p>
        <span role="status" className="sr-only">
          {announced}
        </span>
      </div>
    );
  },
);
CharacterCount.displayName = "CharacterCount";

export { CharacterCount };
