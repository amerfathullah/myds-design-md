// The page guideline-components.test.mjs checks: each component the guideline
// has a page for that the library gained last, under `?show=<name>`
import { useState } from "react";
import { createRoot } from "react-dom/client";

import { Backlink } from "../../react/src/components/backlink";
import { CharacterCount } from "../../react/src/components/character-count";
import { Combobox } from "../../react/src/components/combobox";
import {
  Details,
  DetailsContent,
  DetailsTrigger,
} from "../../react/src/components/details";
import {
  FilePreview,
  FileUpload,
  FileUploadDescription,
  FileUploadError,
  FileUploadHeader,
  FileUploadList,
  FileUploadTitle,
  FileUploadTrigger,
} from "../../react/src/components/file-upload";
import { BlockQuote, InsetText } from "../../react/src/components/inset-text";
import { Label } from "../../react/src/components/label";
import {
  Panel,
  PanelContent,
  PanelDetail,
  PanelIcon,
  PanelLabel,
  PanelTitle,
} from "../../react/src/components/panel";
import { PasswordInput } from "../../react/src/components/password-input";
import {
  TaskList,
  TaskListHint,
  TaskListItem,
  TaskListStatus,
  TaskListTitle,
} from "../../react/src/components/task-list";
import { WysiwygEditor } from "../../react/src/components/wysiwyg-editor";
import { CheckCircleIcon } from "../../react/src/icons/check-circle";

const states = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Pulau Pinang",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
].map((label, index) => ({
  value: label.toLowerCase().replaceAll(" ", "-"),
  label,
  description: `${index + 1} offices`,
  disabled: label === "Kelantan",
}));

function Upload(props) {
  const [error, setError] = useState();
  return (
    <FileUpload
      accept=".pdf,image/*"
      maxSize={1024}
      multiple
      name="documents"
      onValueChange={() => setError(undefined)}
      onReject={(rejections) =>
        setError(rejections.map(({ reason }) => reason).join())
      }
      {...props}
    >
      <FileUploadHeader>
        <FileUploadTitle>Upload Required Documents</FileUploadTitle>
        <FileUploadDescription>
          <p>File types: JPG, PNG &amp; PDF</p>
          <p>Max file size: 1KB</p>
        </FileUploadDescription>
        <FileUploadTrigger />
      </FileUploadHeader>
      {error && <FileUploadError>Rejected: {error}</FileUploadError>}
      <FileUploadList />
      <FileUploadList label="Previously uploaded">
        <FilePreview name="Document.pdf" size={1258291} onRemove={() => {}} />
        <FilePreview name="Document.pdf" size={1258291} disabled />
        <FilePreview loading />
        <FilePreview
          name="A very long name that can't fit in the card.docx"
          size="80 KB"
          onRemove={() => {}}
        />
      </FileUploadList>
    </FileUpload>
  );
}

function Editor(props) {
  const [html, setHtml] = useState(
    '<p><a href="https://design.digital.gov.my">Click here</a> to visit source page.</p>',
  );
  window.editorHtml = html;
  return (
    <WysiwygEditor
      aria-label="Letter"
      name="letter"
      value={html}
      onValueChange={setHtml}
      placeholder="Write here"
      {...props}
    />
  );
}

window.submitted = [];
const Form = ({ children }) => (
  <form
    id="form"
    onSubmit={(event) => {
      event.preventDefault();
      window.submitted.push([...new FormData(event.target)]);
    }}
  >
    {children}
    <button type="submit">Send</button>
    <button type="reset">Reset</button>
  </form>
);

const pages = {
  backlink: () => (
    <div className="flex flex-col items-start gap-4">
      <Backlink href="#back" />
      <Backlink asChild>
        <a href="#articles">Back to all articles</a>
      </Backlink>
    </div>
  ),
  "character-count": () => (
    <Form>
      <CharacterCount name="message" aria-label="Message" limit={20} />
    </Form>
  ),
  details: () => (
    <Details>
      <DetailsTrigger>
        What is a Design System, and why do we need one?
      </DetailsTrigger>
      <DetailsContent>
        A Design System is a set of reusable components and guidelines.
      </DetailsContent>
    </Details>
  ),
  "inset-text": () => (
    <div className="flex flex-col gap-8">
      <InsetText>
        It may take up to 1 month to receive application result.
      </InsetText>
      <BlockQuote author="The Designer">
        “Designing forms for government services isn&apos;t just about
        aesthetics.”
      </BlockQuote>
    </div>
  ),
  panel: () => (
    <div className="flex flex-col gap-4">
      {["info", "success", "warning", "danger"].map((variant) => (
        <Panel key={variant} variant={variant}>
          {variant === "success" && (
            <PanelIcon>
              <CheckCircleIcon />
            </PanelIcon>
          )}
          <PanelTitle>Panel Title</PanelTitle>
          <PanelContent>
            <PanelLabel>Placeholder:</PanelLabel>
            <PanelDetail size={variant === "success" ? "large" : "medium"}>
              Detail
            </PanelDetail>
          </PanelContent>
        </Panel>
      ))}
    </div>
  ),
  "password-input": () => (
    <Form>
      <div className="flex w-[400px] flex-col gap-6">
        <PasswordInput aria-label="Small" name="password" />
        <PasswordInput aria-label="Medium" size="medium" />
        <PasswordInput aria-label="Large" size="large" />
        <PasswordInput aria-label="Invalid" size="medium" invalid />
        <PasswordInput aria-label="Disabled" size="medium" disabled />
      </div>
    </Form>
  ),
  "task-list": () => (
    <TaskList>
      <TaskListItem>
        <TaskListTitle href="#register">Register an Account</TaskListTitle>
        <TaskListStatus variant="completed" />
      </TaskListItem>
      <TaskListItem>
        <TaskListTitle href="#upload">
          Upload Supporting Documents
        </TaskListTitle>
        <TaskListHint>Include payslips from the past 6 months</TaskListHint>
        <TaskListStatus />
      </TaskListItem>
      <TaskListItem>
        <TaskListTitle>Submit Application</TaskListTitle>
        <TaskListStatus variant="completed">
          Can&apos;t start yet
        </TaskListStatus>
      </TaskListItem>
    </TaskList>
  ),
  "file-upload": () => (
    <Form>
      <Upload />
    </Form>
  ),
  editor: () => (
    <Form>
      <Editor />
    </Form>
  ),
  "editor-states": () => (
    <div className="flex flex-col gap-4">
      <Editor value="" onValueChange={undefined} />
      <Editor invalid />
      <Editor disabled />
    </div>
  ),
  "combobox-named": () => (
    <div className="flex flex-col items-start gap-4">
      <Label htmlFor="by-label">
        Negeri <span aria-hidden="true">*</span>
      </Label>
      <Combobox id="by-label" options={states} placeholder="Pilih" />
      <label>
        Daerah
        <Combobox options={states} placeholder="Pilih" />
      </label>
      <Label htmlFor="by-aria-label">Bandar</Label>
      <Combobox
        id="by-aria-label"
        aria-label="Bandar anda"
        options={states}
        placeholder="Pilih"
      />
      <span id="town">Pekan</span>
      <Combobox aria-labelledby="town" options={states} placeholder="Pilih" />
      <Combobox label="Mukim" options={states} placeholder="Pilih" />
    </div>
  ),
  combobox: () => (
    <Form>
      <div className="flex items-start gap-4">
        <Combobox
          aria-label="State"
          options={states}
          placeholder="Select a state"
          name="state"
          required
        />
        <Combobox
          multiple
          label="States"
          options={states}
          name="states"
          defaultValue={["johor", "kedah"]}
        />
        <Combobox
          multiple
          tags
          size="medium"
          label="Tags"
          searchPosition="bottom"
          options={states}
          name="tags"
          defaultValue={["sabah", "perak"]}
        />
      </div>
    </Form>
  ),
};

const Page = pages[new URLSearchParams(location.search).get("show")];
createRoot(document.getElementById("root")).render(<Page />);
