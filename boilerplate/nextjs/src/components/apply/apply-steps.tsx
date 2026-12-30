"use client";

import { CharacterCount } from "@amerfathullah/myds-react/character-count";
import { Combobox } from "@amerfathullah/myds-react/combobox";
import { DateField } from "@amerfathullah/myds-react/date-field";
import {
  FilePreview,
  FileUpload,
  FileUploadDescription,
  FileUploadError,
  FileUploadHeader,
  FileUploadList,
  FileUploadTitle,
  FileUploadTrigger,
} from "@amerfathullah/myds-react/file-upload";
import { Input } from "@amerfathullah/myds-react/input";
import {
  Radio,
  RadioButton,
  RadioHintText,
  RadioItem,
  RadioLabel,
} from "@amerfathullah/myds-react/radio";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amerfathullah/myds-react/select";
import { TextArea } from "@amerfathullah/myds-react/textarea";
import { useState } from "react";
import {
  activityKinds,
  type Answers,
  applicantKinds,
  type Errors,
  largestPlan,
  longestDescription,
  places,
  planTypes,
  today,
} from "@/application-form";
import type { Dictionary } from "@/dictionaries";
import { Field, FieldError } from "../field";
import { getErrorText } from "./error-text";

type StepProps = {
  text: Dictionary["apply"];
  answers: Answers;
  errors: Errors;
  onChange: (change: Partial<Answers>) => void;
};

/** Select and Combobox have no error styling, so these borrow Input's */
const menuClass =
  "w-full justify-between aria-invalid:border-bg-danger-600 aria-invalid:focus-visible:ring-fr-danger";

export function ApplicantStep({ text, answers, errors, onChange }: StepProps) {
  const { fields } = text;
  const kindError = getErrorText(text, errors, "kind");
  return (
    <>
      <Field
        name="name"
        label={fields.name}
        error={getErrorText(text, errors, "name")}
      >
        {(control) => (
          <Input
            {...control}
            autoComplete="name"
            value={answers.name}
            onChange={(event) => onChange({ name: event.target.value })}
          />
        )}
      </Field>
      <Field
        name="email"
        label={fields.email}
        hint={text.hints.email}
        error={getErrorText(text, errors, "email")}
      >
        {(control) => (
          <Input
            {...control}
            type="email"
            autoComplete="email"
            value={answers.email}
            onChange={(event) => onChange({ email: event.target.value })}
          />
        )}
      </Field>
      <div className="flex flex-col gap-3">
        {/* A Label is for one control, and this names a group of them */}
        <p id="kind-label" className="text-body-md text-txt-black-700">
          {fields.kind}
        </p>
        <Radio
          size="medium"
          aria-labelledby="kind-label"
          aria-describedby={kindError && "kind-error"}
          aria-invalid={!!kindError}
          required
          value={answers.kind}
          onValueChange={(value) =>
            onChange({ kind: value as Answers["kind"] })
          }
        >
          {applicantKinds.map((kind) => (
            <RadioItem key={kind}>
              <RadioButton id={`kind-${kind}`} value={kind} />
              <div className="grid">
                <RadioLabel htmlFor={`kind-${kind}`}>
                  {text.kinds[kind].label}
                </RadioLabel>
                <RadioHintText>{text.kinds[kind].hint}</RadioHintText>
              </div>
            </RadioItem>
          ))}
        </Radio>
        <FieldError id="kind-error">{kindError}</FieldError>
      </div>
      {answers.kind === "organisation" && (
        <Field
          name="organisation"
          label={fields.organisation}
          error={getErrorText(text, errors, "organisation")}
        >
          {(control) => (
            <Input
              {...control}
              autoComplete="organization"
              value={answers.organisation}
              onChange={(event) =>
                onChange({ organisation: event.target.value })
              }
            />
          )}
        </Field>
      )}
    </>
  );
}

export function ActivityStep({ text, answers, errors, onChange }: StepProps) {
  const { fields, menus, count } = text;
  return (
    <>
      <Field
        name="activity"
        label={fields.activity}
        error={getErrorText(text, errors, "activity")}
      >
        {({ id, invalid, size, "aria-describedby": describedBy }) => (
          <Select
            size={size}
            value={answers.activity}
            onValueChange={(value) =>
              onChange({ activity: value as Answers["activity"] })
            }
          >
            <SelectTrigger
              id={id}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              className={menuClass}
            >
              <SelectValue placeholder={menus.choose} />
            </SelectTrigger>
            <SelectContent>
              {activityKinds.map((kind) => (
                <SelectItem key={kind} value={kind}>
                  {text.activities[kind]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>
      <Field
        name="place"
        label={fields.place}
        error={getErrorText(text, errors, "place")}
      >
        {({ id, invalid, size, "aria-describedby": describedBy }) => (
          <Combobox
            id={id}
            // The Label names only the button, and this its menu too
            aria-labelledby="place-label"
            size={size}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            className={menuClass}
            options={places.map((place) => ({ value: place, label: place }))}
            value={answers.place}
            onValueChange={(place) => onChange({ place })}
            placeholder={menus.choose}
            searchLabel={menus.search}
            noResultsLabel={menus.noResults}
          />
        )}
      </Field>
      <div className="flex flex-col gap-6 sm:flex-row sm:*:flex-1">
        <Field
          name="start"
          label={fields.start}
          error={getErrorText(text, errors, "start")}
        >
          {(control) => (
            <DateField
              {...control}
              min={today()}
              value={answers.start}
              onChange={(event) => onChange({ start: event.target.value })}
            />
          )}
        </Field>
        <Field
          name="end"
          label={fields.end}
          error={getErrorText(text, errors, "end")}
        >
          {(control) => (
            <DateField
              {...control}
              min={answers.start || today()}
              value={answers.end}
              onChange={(event) => onChange({ end: event.target.value })}
            />
          )}
        </Field>
      </div>
      <Field
        name="description"
        label={fields.description}
        hint={text.hints.description}
        error={getErrorText(text, errors, "description")}
      >
        {(control) => (
          <CharacterCount
            {...control}
            rows={4}
            limit={longestDescription}
            remainingLabel={(left) => count.left.replace("{count}", `${left}`)}
            nearLabel={(left) => count.left.replace("{count}", `${left}`)}
            overLabel={(over) => count.over.replace("{count}", `${over}`)}
            value={answers.description}
            onChange={(event) => onChange({ description: event.target.value })}
          />
        )}
      </Field>
    </>
  );
}

export function DocumentsStep({ text, answers, errors, onChange }: StepProps) {
  const { fields, hints, files } = text;
  // A file that isn't taken, said as it's picked
  const [rejected, setRejected] = useState<"type" | "size">();
  const { plan } = answers;
  const error = rejected ?? (plan ? undefined : errors.plan);
  return (
    <>
      <FileUpload
        name="plan"
        accept={planTypes.join(",")}
        maxSize={largestPlan}
        value={plan ? [plan] : []}
        onValueChange={([file]) => {
          setRejected(undefined);
          onChange({ plan: file });
        }}
        onReject={([rejection]) => setRejected(rejection?.reason)}
      >
        <FileUploadHeader>
          <FileUploadTitle>{fields.plan}</FileUploadTitle>
          <FileUploadDescription>
            <p>{hints.plan}</p>
            <p>{hints.planTypes}</p>
          </FileUploadDescription>
          <FileUploadTrigger aria-invalid={!!error}>
            {files.choose}
          </FileUploadTrigger>
        </FileUploadHeader>
        {error && (
          <FileUploadError>
            {getErrorText(text, { plan: error }, "plan")}
          </FileUploadError>
        )}
        <FileUploadList>
          {(file, remove) => (
            <FilePreview
              file={file}
              onRemove={remove}
              removeLabel={files.remove}
            />
          )}
        </FileUploadList>
      </FileUpload>
      <Field name="notes" label={fields.notes} hint={hints.notes} isOptional>
        {(control) => (
          <TextArea
            {...control}
            rows={4}
            value={answers.notes}
            onChange={(event) => onChange({ notes: event.target.value })}
          />
        )}
      </Field>
    </>
  );
}
