// The Errors example of the FileUpload pages, which its Code tabs show
"use client";

import { useState } from "react";
import {
  FileUpload,
  FileUploadDescription,
  FileUploadError,
  FileUploadHeader,
  FileUploadList,
  FileUploadTitle,
  FileUploadTrigger,
} from "@amerfathullah/myds-react/file-upload";

const text = {
  eng: {
    small: "Choose a file smaller than 1MB.",
    type: "Choose a PDF file.",
    title: "Upload your payslip",
    types: "File type: PDF",
    size: "Max file size: 1MB",
    upload: "Upload",
  },
  bm: {
    small: "Pilih fail yang lebih kecil daripada 1MB.",
    type: "Pilih fail PDF.",
    title: "Muat naik slip gaji anda",
    types: "Jenis fail: PDF",
    size: "Saiz fail maksimum: 1MB",
    upload: "Muat naik",
  },
};

export const FileUploadErrorExample = ({
  lang,
}: {
  lang: keyof typeof text;
}) => {
  const words = text[lang];
  const [error, setError] = useState("");

  return (
    <FileUpload
      accept=".pdf"
      maxSize={1024 * 1024}
      onValueChange={() => setError("")}
      onReject={([{ reason }]) =>
        setError(reason === "size" ? words.small : words.type)
      }
    >
      <FileUploadHeader>
        <FileUploadTitle>{words.title}</FileUploadTitle>
        <FileUploadDescription>
          <p>{words.types}</p>
          <p>{words.size}</p>
        </FileUploadDescription>
        <FileUploadTrigger>{words.upload}</FileUploadTrigger>
      </FileUploadHeader>
      {error && <FileUploadError>{error}</FileUploadError>}
      <FileUploadList />
    </FileUpload>
  );
};
