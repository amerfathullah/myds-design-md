"use client";

import { Button } from "@amerfathullah/myds-react/button";
import {
  Callout,
  CalloutContent,
  CalloutTitle,
} from "@amerfathullah/myds-react/callout";
import { InsetText } from "@amerfathullah/myds-react/inset-text";
import {
  Multistep,
  MultistepItem,
  MultistepTitle,
} from "@amerfathullah/myds-react/multistep";
import { Spinner } from "@amerfathullah/myds-react/spinner";
import {
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  type Answers,
  type Errors,
  findStep,
  getErrors,
  noAnswers,
  type Step,
  steps,
} from "@/application-form";
import type { Dictionary } from "@/dictionaries";
import { sendApplication } from "@/send-application";
import { useFirstError } from "../use-first-error";
import { ActivityStep, ApplicantStep, DocumentsStep } from "./apply-steps";
import { getErrorText } from "./error-text";
import { Review } from "./review";
import { Sent } from "./sent";

type ApplyFormProps = { lang: string; text: Dictionary["apply"] };

const stepFields = {
  applicant: ApplicantStep,
  activity: ActivityStep,
  documents: DocumentsStep,
};

const allSteps = [...steps.map(({ step }) => step), "review"] as const;

/**
 * The application, a step at a time. The answers stay in this page's memory
 * until the last step sends them, so reloading or leaving the page loses them.
 */
export function ApplyForm({ lang, text }: ApplyFormProps) {
  const [step, setStep] = useState<Step | "review">("applicant");
  const [answers, setAnswers] = useState<Answers>(noAnswers);
  // Replaced each time a step is sent, even with the same errors
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState<string>();
  const [hasFailed, setHasFailed] = useState(false);
  const [isSending, startSending] = useTransition();

  // What had focus went with the last step, so the keyboard goes to the new
  // one's heading. Before `useFirstError`, whose field takes focus from it.
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef<string>(step);
  const screen = reference ?? step;
  useEffect(() => {
    if (shown.current === screen) return;
    shown.current = screen;
    heading.current?.focus();
  }, [screen]);
  const { form, isAnnounced } = useFirstError(errors);

  function goTo(next: Step | "review") {
    setErrors({});
    setHasFailed(false);
    setStep(next);
  }

  function send() {
    startSending(async () => {
      setHasFailed(false);
      const data = new FormData();
      for (const [name, value] of Object.entries(answers))
        if (value) data.set(name, value);
      try {
        const result = await sendApplication(data);
        if ("reference" in result) setReference(result.reference);
        else {
          setErrors(result.errors);
          setStep(findStep(result.errors) ?? "review");
        }
      } catch {
        // No connection, or the server failed. The answers are still here.
        setHasFailed(true);
      }
    });
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    if (step === "review") return send();

    const { fields } = steps.find((each) => each.step === step)!;
    const found = Object.entries(getErrors(answers)).filter(([field]) =>
      fields.some((each) => each === field),
    );
    if (found.length > 0) setErrors(Object.fromEntries(found));
    else goTo(allSteps[position + 1]!);
  }

  if (reference !== undefined)
    return (
      <Sent
        lang={lang}
        text={text.sent}
        reference={reference}
        heading={heading}
      />
    );

  const position = allSteps.indexOf(step);
  const StepFields = step === "review" ? undefined : stepFields[step];
  const [firstError] = Object.keys(errors) as (keyof Errors)[];

  return (
    <div className="mx-auto flex w-full max-w-(--breakpoint-md) flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-heading-md text-txt-black-900 font-semibold">
          {text.title}
        </h1>
        <p className="text-body-lg">{text.description}</p>
        <InsetText>{text.memory}</InsetText>
      </div>
      <Multistep
        current={position + 1}
        aria-label={text.steps.name}
        progressLabel={text.steps.progress
          .replace("{step}", String(position + 1))
          .replace("{steps}", String(allSteps.length))}
        completedLabel={text.steps.completed}
      >
        {allSteps.map((each) => (
          <MultistepItem key={each}>
            <MultistepTitle asChild>
              <button type="button" onClick={() => goTo(each)}>
                {text.steps[each]}
              </button>
            </MultistepTitle>
          </MultistepItem>
        ))}
      </Multistep>
      <form
        ref={form}
        onSubmit={submit}
        // The browser's own messages are in its language, not the page's
        noValidate
        className="flex flex-col gap-6"
      >
        <h2
          ref={heading}
          tabIndex={-1}
          className="text-heading-2xs text-txt-black-900 scroll-mt-4 rounded-xs font-semibold focus-visible:outline-hidden"
        >
          {text.steps[step]}
        </h2>
        {StepFields ? (
          <StepFields
            text={text}
            answers={answers}
            errors={errors}
            onChange={(change) => setAnswers({ ...answers, ...change })}
          />
        ) : (
          <Review lang={lang} text={text} answers={answers} onChange={goTo} />
        )}
        <div role="alert">
          {hasFailed && (
            <Callout variant="danger" role="none">
              <CalloutTitle>{text.failed.title}</CalloutTitle>
              <CalloutContent>{text.failed.text}</CalloutContent>
            </Callout>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            variant="primary-fill"
            size="medium"
            // Not `disabled`, which would take focus from it
            aria-disabled={isSending}
          >
            {isSending && <Spinner color="white" />}
            {step !== "review"
              ? text.next
              : isSending
                ? text.sending
                : text.send}
          </Button>
          {position > 0 && (
            <Button
              type="button"
              variant="default-outline"
              size="medium"
              onClick={() => goTo(allSteps[position - 1]!)}
            >
              {text.back}
            </Button>
          )}
        </div>
        {/* Always here, as an alert that arrives with its text may go unheard */}
        <p role="alert" className="sr-only">
          {isAnnounced && firstError && getErrorText(text, errors, firstError)}
        </p>
      </form>
    </div>
  );
}
