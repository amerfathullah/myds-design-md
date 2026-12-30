"use client";

import { CharacterCount } from "@amerfathullah/myds-react/character-count";
import { DateField } from "@amerfathullah/myds-react/date-field";
import { DatePicker } from "@amerfathullah/myds-react/date-picker";
import { DateRangePicker } from "@amerfathullah/myds-react/daterange-picker";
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
import { EmailIcon } from "@amerfathullah/myds-react/icon";
import { Input, InputAddon, InputIcon } from "@amerfathullah/myds-react/input";
import { InputOTP, InputOTPSlot } from "@amerfathullah/myds-react/input-otp";
import { Label } from "@amerfathullah/myds-react/label";
import { PasswordInput } from "@amerfathullah/myds-react/password-input";
import { Pill } from "@amerfathullah/myds-react/pill";
import {
  SearchBar,
  SearchBarClearButton,
  SearchBarInput,
  SearchBarInputContainer,
  SearchBarResults,
  SearchBarResultsItem,
  SearchBarResultsList,
  SearchBarSearchButton,
} from "@amerfathullah/myds-react/search-bar";
import { TextArea } from "@amerfathullah/myds-react/textarea";
import { TimeField } from "@amerfathullah/myds-react/time-field";
import { WysiwygEditor } from "@amerfathullah/myds-react/wysiwyg-editor";
import { useState } from "react";
import { places } from "@/application-form";
import { ComponentExamples, Example, type ExamplesProps } from "./example";

const en = {
  sizes: "Sizes",
  states: "Error and disabled",
  additions: "With an icon or other text",
  removable: "Removable",
  results: "With results",
  loading: "While a file uploads",
  basic: "Basic",
  small: "Small",
  medium: "Medium",
  large: "Large",
  invalid: "With an error",
  invalidText: "Say what is wrong and how to put it right",
  disabled: "Disabled",
  email: "Email address",
  amount: "Amount",
  message: "Message",
  day: "Day",
  time: "Time",
  dates: "Travel dates",
  code: "Code",
  password: "Password",
  show: "Show password",
  hide: "Hide password",
  summary: "Summary",
  summaryText: "A short example.",
  left: "Characters left: {count}",
  over: "Characters over the limit: {count}",
  calendar: "Choose a date",
  start: "Choose the first day",
  end: "Choose the last day",
  previousYear: "Go to the previous year",
  nextYear: "Go to the next year",
  file: "Supporting document",
  fileHint: "PDF, up to 1 MB",
  choose: "Choose a file",
  remove: "Remove file",
  type: "Choose a PDF file",
  size: "Choose a file of 1 MB or less",
  uploading: "Uploading…",
  announcement: "Announcement",
  announcementText:
    "<p>The counter opens at <strong>9 am</strong>. Bring:</p><ul><li>your letter</li><li>your receipt</li></ul>",
  search: "Search the states",
  searchAction: "Search",
  clear: "Clear",
  noResults: "No results",
  removePill: "Remove {name}",
  editor: {},
};
const ms: Omit<typeof en, "editor"> & {
  editor: Parameters<typeof WysiwygEditor>[0]["labels"];
} = {
  sizes: "Saiz",
  states: "Ralat dan dilumpuhkan",
  additions: "Dengan ikon atau teks lain",
  removable: "Boleh dibuang",
  results: "Dengan hasil carian",
  loading: "Semasa fail dimuat naik",
  basic: "Asas",
  small: "Kecil",
  medium: "Sederhana",
  large: "Besar",
  invalid: "Dengan ralat",
  invalidText: "Nyatakan kesilapannya dan cara membetulkannya",
  disabled: "Dilumpuhkan",
  email: "Alamat e-mel",
  amount: "Jumlah",
  message: "Mesej",
  day: "Hari",
  time: "Masa",
  dates: "Tarikh perjalanan",
  code: "Kod",
  password: "Kata laluan",
  show: "Tunjukkan kata laluan",
  hide: "Sembunyikan kata laluan",
  summary: "Ringkasan",
  summaryText: "Contoh yang pendek.",
  left: "Baki aksara: {count}",
  over: "Aksara melebihi had: {count}",
  calendar: "Pilih tarikh",
  start: "Pilih hari pertama",
  end: "Pilih hari terakhir",
  previousYear: "Pergi ke tahun sebelumnya",
  nextYear: "Pergi ke tahun seterusnya",
  file: "Dokumen sokongan",
  fileHint: "PDF, sehingga 1 MB",
  choose: "Pilih fail",
  remove: "Buang fail",
  type: "Pilih fail PDF",
  size: "Pilih fail bersaiz 1 MB atau kurang",
  uploading: "Sedang memuat naik…",
  announcement: "Pengumuman",
  announcementText:
    "<p>Kaunter dibuka pada pukul <strong>9 pagi</strong>. Bawa:</p><ul><li>surat anda</li><li>resit anda</li></ul>",
  search: "Cari negeri",
  searchAction: "Cari",
  clear: "Kosongkan",
  noResults: "Tiada hasil",
  removePill: "Buang {name}",
  // The editor's own words, which are in English without these
  editor: {
    toolbar: "Pemformatan",
    style: "Gaya teks",
    paragraph: "Perenggan",
    heading: (level) => `Tajuk ${level}`,
    bold: "Tebal",
    italic: "Condong",
    underline: "Garis bawah",
    strikethrough: "Garis lorek",
    numberedList: "Senarai bernombor",
    bulletedList: "Senarai berbulet",
    link: "Pautan",
    undo: "Buat asal",
    redo: "Buat semula",
    more: "Lagi",
    linkAddress: "Alamat pautan",
    linkInvalid: "Masukkan alamat web, seperti https://www.malaysia.gov.my",
    saveLink: "Simpan pautan",
    cancelLink: "Batal",
    editLink: "Ubah pautan",
    removeLink: "Buang pautan",
  },
};

const sizes = ["small", "medium", "large"] as const;
const slots = [0, 1, 2, 3, 4, 5];

export function InputExamples(props: ExamplesProps) {
  const { lang } = props;
  const text = { en, ms }[lang];
  return (
    <>
      <ComponentExamples component="input" {...props}>
        <Example title={text.sizes}>
          {sizes.map((size) => (
            <div key={size} className="flex flex-col gap-2">
              <Label htmlFor={`input-${size}`} size={size}>
                {text[size]}
              </Label>
              <Input id={`input-${size}`} size={size} />
            </div>
          ))}
        </Example>
        <Example title={text.additions}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="input-icon">{text.email}</Label>
            <Input id="input-icon" type="email" size="medium">
              <InputIcon>
                <EmailIcon />
              </InputIcon>
            </Input>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="input-addon">{text.amount}</Label>
            <Input
              id="input-addon"
              inputMode="decimal"
              size="medium"
              prepend={<InputAddon>RM</InputAddon>}
            />
          </div>
        </Example>
        <Example title={text.states}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="input-invalid">{text.invalid}</Label>
            <Input
              id="input-invalid"
              size="medium"
              invalid
              aria-describedby="input-error"
            />
            <p id="input-error" className="text-body-sm text-txt-danger">
              {text.invalidText}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="input-disabled">{text.disabled}</Label>
            <Input id="input-disabled" size="medium" disabled />
          </div>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="textarea" {...props}>
        <Example title={text.basic}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="textarea">{text.message}</Label>
            <TextArea id="textarea" size="medium" rows={3} />
          </div>
        </Example>
        <Example title={text.states}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="textarea-invalid">{text.invalid}</Label>
            <TextArea id="textarea-invalid" size="medium" rows={2} invalid />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="textarea-disabled">{text.disabled}</Label>
            <TextArea id="textarea-disabled" size="medium" rows={2} disabled />
          </div>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="label" {...props}>
        <Example title={text.sizes} isRow>
          {sizes.map((size) => (
            <span key={size} className="flex items-center gap-2">
              <Label htmlFor={`label-${size}`} size={size}>
                {text[size]}
              </Label>
              <Input id={`label-${size}`} size={size} className="w-24" />
            </span>
          ))}
        </Example>
      </ComponentExamples>

      <ComponentExamples component="date-field" {...props}>
        <Example title={text.basic}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="date-field-day">{text.day}</Label>
            <DateField id="date-field-day" size="medium" />
          </div>
        </Example>
        <Example title={text.states}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="date-field-invalid">{text.invalid}</Label>
            <DateField id="date-field-invalid" size="medium" invalid />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="date-field-disabled">{text.disabled}</Label>
            <DateField id="date-field-disabled" size="medium" disabled />
          </div>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="time-field" {...props}>
        <Example title={text.basic}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="time-field-time">{text.time}</Label>
            <TimeField id="time-field-time" size="medium" />
          </div>
        </Example>
        <Example title={text.states}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="time-field-invalid">{text.invalid}</Label>
            <TimeField id="time-field-invalid" size="medium" invalid />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="time-field-disabled">{text.disabled}</Label>
            <TimeField id="time-field-disabled" size="medium" disabled />
          </div>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="date-picker" {...props}>
        <Example title={text.basic}>
          <div className="flex flex-col items-start gap-2">
            <Label id="date-picker-day">{text.day}</Label>
            <DatePicker
              aria-labelledby="date-picker-day"
              locale={lang}
              size="medium"
              calendarLabel={text.calendar}
              previousYearLabel={text.previousYear}
              nextYearLabel={text.nextYear}
            />
          </div>
        </Example>
        <Example title={text.disabled}>
          <DatePicker
            aria-label={text.day}
            locale={lang}
            size="medium"
            disabled
          />
        </Example>
      </ComponentExamples>

      <ComponentExamples component="daterange-picker" {...props}>
        <Example title={text.basic}>
          <div className="flex flex-col items-start gap-2">
            <Label id="daterange-picker-dates">{text.dates}</Label>
            {/* Its two halves are wider than a phone, so they wrap */}
            <div className="*:flex-wrap">
              {" "}
              <DateRangePicker
                aria-labelledby="daterange-picker-dates"
                locale={lang}
                size="medium"
                fromCalendarLabel={text.start}
                toCalendarLabel={text.end}
                previousYearLabel={text.previousYear}
                nextYearLabel={text.nextYear}
              />
            </div>
          </div>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="input-otp" {...props}>
        <Example title={text.basic}>
          <Label htmlFor="input-otp-code">{text.code}</Label>
          <InputOTP
            id="input-otp-code"
            maxLength={slots.length}
            containerClassName="max-w-full"
          >
            {slots.map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTP>
        </Example>
        <Example title={text.invalid}>
          <InputOTP
            aria-label={text.code}
            defaultValue="123"
            maxLength={slots.length}
            containerClassName="max-w-full"
            invalid
          >
            {slots.map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTP>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="character-count" {...props}>
        <Example title={text.basic}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="character-count-summary">{text.summary}</Label>
            <CharacterCount
              id="character-count-summary"
              size="medium"
              rows={2}
              limit={40}
              defaultValue={text.summaryText}
              remainingLabel={(left) => text.left.replace("{count}", `${left}`)}
              nearLabel={(left) => text.left.replace("{count}", `${left}`)}
              overLabel={(over) => text.over.replace("{count}", `${over}`)}
            />
          </div>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="password-input" {...props}>
        <Example title={text.basic}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password-input-password">{text.password}</Label>
            <PasswordInput
              id="password-input-password"
              size="medium"
              // Not one the browser should fill in or save
              autoComplete="off"
              placeholder=""
              showLabel={text.show}
              hideLabel={text.hide}
            />
          </div>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="file-upload" {...props}>
        <Example title={text.basic}>
          <FileExample text={text} />
        </Example>
        <Example title={text.loading}>
          <FilePreview
            name="contoh.pdf"
            loading
            loadingLabel={text.uploading}
          />
        </Example>
      </ComponentExamples>

      <ComponentExamples component="wysiwyg-editor" {...props}>
        <Example title={text.basic}>
          <WysiwygEditor
            aria-label={text.announcement}
            defaultValue={text.announcementText}
            labels={text.editor}
          />
        </Example>
      </ComponentExamples>

      <ComponentExamples component="search-bar" {...props}>
        <Example title={text.results}>
          <SearchExample text={text} />
        </Example>
        <Example title={text.sizes}>
          {sizes.map((size) => (
            <SearchBar key={size} size={size}>
              <SearchBarInputContainer>
                <SearchBarInput
                  aria-label={text[size]}
                  placeholder={text[size]}
                />
                <SearchBarSearchButton aria-label={text.searchAction} />
              </SearchBarInputContainer>
            </SearchBar>
          ))}
        </Example>
      </ComponentExamples>

      <ComponentExamples component="pill" {...props}>
        <Example title={text.sizes} isRow>
          {sizes.map((size) => (
            <Pill key={size} size={size}>
              {text[size]}
            </Pill>
          ))}
        </Example>
        <Example title={text.removable} isRow>
          <PillExample text={text} />
          <Pill size="medium" disabled aria-disabled>
            {text.disabled}
          </Pill>
        </Example>
      </ComponentExamples>
    </>
  );
}

type Text = typeof en | typeof ms;

function FileExample({ text }: { text: Text }) {
  const [error, setError] = useState<string>();
  return (
    <FileUpload
      accept=".pdf"
      maxSize={1024 * 1024}
      multiple
      onValueChange={() => setError(undefined)}
      onReject={([rejection]) => setError(rejection && text[rejection.reason])}
    >
      <FileUploadHeader>
        <FileUploadTitle>{text.file}</FileUploadTitle>
        <FileUploadDescription>
          <p>{text.fileHint}</p>
        </FileUploadDescription>
        <FileUploadTrigger>{text.choose}</FileUploadTrigger>
      </FileUploadHeader>
      {error && <FileUploadError>{error}</FileUploadError>}
      <FileUploadList>
        {(file, remove) => (
          <FilePreview
            file={file}
            onRemove={remove}
            removeLabel={text.remove}
          />
        )}
      </FileUploadList>
    </FileUpload>
  );
}

function SearchExample({ text }: { text: Text }) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const found = places.filter((place) =>
    place.toLowerCase().includes(query.toLowerCase()),
  );
  const isShown = isOpen && query !== "";

  return (
    <SearchBar size="large">
      <SearchBarInputContainer>
        <SearchBarInput
          aria-label={text.search}
          placeholder={text.search}
          value={query}
          onValueChange={(value) => {
            setQuery(value);
            setIsOpen(true);
          }}
          onBlur={() => setIsOpen(false)}
        />
        {query && (
          <SearchBarClearButton
            aria-label={text.clear}
            onClick={() => setQuery("")}
          />
        )}
        <SearchBarSearchButton aria-label={text.searchAction} />
      </SearchBarInputContainer>
      <SearchBarResults open={isShown}>
        {found.length > 0 ? (
          <SearchBarResultsList>
            {found.map((place) => (
              <SearchBarResultsItem
                key={place}
                value={place}
                onSelect={() => {
                  setQuery(place);
                  setIsOpen(false);
                }}
              >
                {place}
              </SearchBarResultsItem>
            ))}
          </SearchBarResultsList>
        ) : (
          <p className="text-body-sm p-4">{text.noResults}</p>
        )}
      </SearchBarResults>
      {/* The list's own text isn't announced when it changes */}
      <output className="sr-only">
        {isShown && found.length === 0 && text.noResults}
      </output>
    </SearchBar>
  );
}

function PillExample({ text }: { text: Text }) {
  const [names, setNames] = useState(["Johor", "Sabah"]);
  return names.map((name) => (
    <Pill
      key={name}
      size="medium"
      closeLabel={text.removePill.replace("{name}", name)}
      onDismiss={() => setNames(names.filter((each) => each !== name))}
    >
      {name}
    </Pill>
  ));
}
