import type { Meta, StoryObj } from "@storybook/react-vite";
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
import { useState, type ReactNode } from "react";
import { createRender } from "../utils";

/**
 * ### Overview
 * Lets people choose files to send, and lists the ones they chose.
 *
 * ### Usage
 * ```tsx
 * import {
 *   FilePreview,
 *   FileUpload,
 *   FileUploadDescription,
 *   FileUploadError,
 *   FileUploadHeader,
 *   FileUploadList,
 *   FileUploadTitle,
 *   FileUploadTrigger,
 * } from "@amerfathullah/myds-react/file-upload";
 *
 * <FileUpload
 *   name="documents"
 *   accept=".jpg,.png,.pdf"
 *   maxSize={25 * 1024 * 1024}
 *   multiple
 * >
 *   <FileUploadHeader>
 *     <FileUploadTitle>Upload required documents</FileUploadTitle>
 *     <FileUploadDescription>
 *       <p>File types: JPG, PNG &amp; PDF</p>
 *       <p>Max file size: 25MB</p>
 *     </FileUploadDescription>
 *     <FileUploadTrigger />
 *   </FileUploadHeader>
 *   <FileUploadList />
 * </FileUpload>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/FileUpload",
  component: FileUpload,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <FileUpload
    name="documents"
    accept=".jpg,.png,.pdf"
    maxSize={25 * 1024 * 1024}
    multiple
  >
    <FileUploadHeader>
      <FileUploadTitle>Upload required documents</FileUploadTitle>
      <FileUploadDescription>
        <p>File types: JPG, PNG &amp; PDF</p>
        <p>Max file size: 25MB</p>
      </FileUploadDescription>
      <FileUploadTrigger />
    </FileUploadHeader>
    <FileUploadList />
  </FileUpload>
);

const ErrorsExample = () => {
  const [error, setError] = useState("");

  return (
    <FileUpload
      accept=".pdf"
      maxSize={1024 * 1024}
      onValueChange={() => setError("")}
      onReject={([{ reason }]) =>
        setError(
          reason === "size"
            ? "Choose a file smaller than 1MB."
            : "Choose a PDF file.",
        )
      }
    >
      <FileUploadHeader>
        <FileUploadTitle>Upload your payslip</FileUploadTitle>
        <FileUploadDescription>
          <p>File type: PDF</p>
          <p>Max file size: 1MB</p>
        </FileUploadDescription>
        <FileUploadTrigger />
      </FileUploadHeader>
      {error && <FileUploadError>{error}</FileUploadError>}
      <FileUploadList />
    </FileUpload>
  );
};

const PreviouslyUploadedExample = () => (
  <FileUpload multiple>
    <FileUploadHeader>
      <FileUploadTitle>Upload required documents</FileUploadTitle>
      <FileUploadTrigger />
    </FileUploadHeader>
    <FileUploadList />
    <FileUploadList label="Previously uploaded">
      <FilePreview name="Payslip.pdf" size="1.2 MB" />
      <FilePreview name="Application form.docx" size="80 KB" disabled />
      <FilePreview name="Photo.jpeg" loading />
    </FileUploadList>
  </FileUpload>
);

const DisabledExample = () => (
  <FileUpload disabled>
    <FileUploadHeader>
      <FileUploadTitle>Upload required documents</FileUploadTitle>
      <FileUploadDescription>Uploads open on 1 March</FileUploadDescription>
      <FileUploadTrigger />
    </FileUploadHeader>
  </FileUpload>
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const Errors: Story = createRender(ErrorsExample);

export const PreviouslyUploaded: Story = createRender(
  PreviouslyUploadedExample,
);

export const Disabled: Story = createRender(DisabledExample);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const ErrorsDark: Story = createRender(inDark(ErrorsExample), "dark");

export const PreviouslyUploadedDark: Story = createRender(
  inDark(PreviouslyUploadedExample),
  "dark",
);

export const DisabledDark: Story = createRender(
  inDark(DisabledExample),
  "dark",
);
