"use client";

import {
  Children,
  ComponentProps,
  forwardRef,
  ForwardRefExoticComponent,
  ReactNode,
  RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { CrossIcon } from "../icons/cross";
import { DocumentIcon } from "../icons/document";
import { ExcelIcon } from "../icons/excel";
import { PdfIcon } from "../icons/pdf";
import { PowerpointMediaIcon } from "../icons/powerpoint-media";
import { UploadIcon } from "../icons/upload";
import { WordIcon } from "../icons/word";
import { clx } from "../utils";
import { composeEventHandlers } from "../utils/compose-event-handlers";
import { sharedContext } from "../utils/registry";
import { useRemovedFocus } from "../utils/removed-focus";
import { useBothRefs } from "../utils/set-ref";
import { Button, ButtonIcon } from "./button";
import { Spinner } from "./spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

/** A file the person picked that the FileUpload doesn't take */
export interface FileRejection {
  file: File;
  /** `type` when `accept` doesn't list it, `size` when it's over `maxSize` */
  reason: "type" | "size";
}

const FileUploadContext = sharedContext<{
  id?: string;
  files?: File[];
  disabled?: boolean;
  input?: RefObject<HTMLInputElement | null>;
  trigger?: RefObject<HTMLButtonElement | null>;
  remove?: (file: File) => void;
}>("FileUploadContext", {});

// The file's extension with its dot, or "" for a name without one
const extensionOf = (name: string) => /[^.](\.[^.\s]+)$/.exec(name)?.[1] ?? "";

// Whether `accept`, written as for an `<input>`, lists the file. The browser
// only filters what its picker shows, and the person can pick past that.
function isAccepted(file: File, accept: string | undefined) {
  const types = (accept ?? "")
    .split(",")
    .map((type) => type.trim().toLowerCase())
    .filter(Boolean);
  if (types.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return types.some((accepted) => {
    if (accepted.startsWith(".")) return name.endsWith(accepted);
    // A type the system doesn't know, which only the server can check
    if (type === "") return true;
    return accepted.endsWith("/*")
      ? type.startsWith(accepted.slice(0, -1))
      : type === accepted;
  });
}

const isSameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

const NO_FILES: File[] = [];

interface FileUploadProps extends Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange"
> {
  /** The files, when your app holds them */
  value?: File[];
  defaultValue?: File[];
  /** Called with every file as one is added or removed */
  onValueChange?: (files: File[]) => void;
  /**
   * Called with the files a pick held that aren't taken. Show the reason in a
   * FileUploadError.
   */
  onReject?: (rejections: FileRejection[]) => void;
  /** The types it takes, as an `<input>`'s `accept`: `".pdf,image/*"` */
  accept?: string;
  /** The most bytes a file can have */
  maxSize?: number;
  /** Takes many files. Without it, a new file replaces the last. */
  multiple?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** The name a form submits the files under */
  name?: string;
  /** The `id` of the form it's in, when it's outside that form */
  form?: string;
}

/**
 * Takes files from the person and lists them. It checks each file's type and
 * size as it's picked; check them again on your server.
 */
const FileUpload: ForwardRefExoticComponent<FileUploadProps> = forwardRef(
  (
    {
      value,
      defaultValue = NO_FILES,
      onValueChange,
      onReject,
      accept,
      maxSize,
      multiple,
      disabled,
      required,
      name,
      form,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const id = useId();
    const [ownFiles, setOwnFiles] = useState(defaultValue);
    const files = value ?? ownFiles;
    const input = useRef<HTMLInputElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    // The names of the files just added, which nothing else reads out: focus
    // is on the button again once the picker closes
    const [added, setAdded] = useState("");

    const update = (next: File[]) => {
      if (value === undefined) setOwnFiles(next);
      onValueChange?.(next);
    };

    // The input holds the files a form submits. Each pick replaces what it
    // held, so it's given every file again.
    const fillInput = useCallback(() => {
      if (!input.current) return;
      const transfer = new DataTransfer();
      for (const file of files) transfer.items.add(file);
      input.current.files = transfer.files;
    }, [files]);
    useEffect(fillInput, [fillInput]);

    const reset = useRef(() => {});
    useEffect(() => {
      reset.current = () => update(defaultValue);
    });
    useEffect(() => {
      const owner = input.current?.form;
      const handleReset = () => reset.current();
      owner?.addEventListener("reset", handleReset);
      return () => owner?.removeEventListener("reset", handleReset);
    }, [form]);

    const handlePick = (picked: File[]) => {
      // Back to what's held, until the new files are
      fillInput();
      const rejections: FileRejection[] = [];
      const accepted = picked.filter((file) => {
        const reason = !isAccepted(file, accept)
          ? "type"
          : maxSize !== undefined && file.size > maxSize
            ? "size"
            : undefined;
        if (reason) rejections.push({ file, reason });
        return !reason;
      });
      const fresh = multiple
        ? accepted.filter(
            (file) => !files.some((held) => isSameFile(held, file)),
          )
        : accepted;
      if (fresh.length > 0) {
        update(multiple ? [...files, ...fresh] : fresh);
        setAdded(fresh.map((file) => file.name).join(", "));
      }
      if (rejections.length > 0) onReject?.(rejections);
    };

    const remove = useRef<(file: File) => void>(() => {});
    useEffect(() => {
      remove.current = (file) => {
        update(files.filter((held) => held !== file));
        setAdded("");
      };
    });
    const context = useMemo(
      () => ({
        id,
        files,
        disabled,
        input,
        trigger,
        remove: (file: File) => remove.current(file),
      }),
      [id, files, disabled],
    );

    return (
      <FileUploadContext.Provider value={context}>
        <div
          ref={ref}
          role="group"
          aria-labelledby={props["aria-label"] ? undefined : `${id}-title`}
          className={clx(
            "border-otl-gray-200 font-body relative flex w-full flex-col gap-4 rounded-md border p-4",
            className,
          )}
          {...props}
        >
          <input
            ref={input}
            type="file"
            aria-hidden
            tabIndex={-1}
            className="sr-only"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            required={required}
            name={name}
            form={form}
            onChange={(event) => handlePick([...(event.target.files ?? [])])}
            // The browser focuses it when it stops a form for want of a file
            onFocus={() => trigger.current?.focus()}
          />
          {children}
          <span role="status" className="sr-only">
            {added}
          </span>
        </div>
      </FileUploadContext.Provider>
    );
  },
);
FileUpload.displayName = "FileUpload";

/** Holds the title, the description and the button */
const FileUploadHeader: ForwardRefExoticComponent<ComponentProps<"div">> =
  forwardRef(({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={clx(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1",
        className,
      )}
      {...props}
    />
  ));
FileUploadHeader.displayName = "FileUploadHeader";

/** What to upload. It names the whole FileUpload. */
const FileUploadTitle: ForwardRefExoticComponent<ComponentProps<"p">> =
  forwardRef(({ className, ...props }, ref) => {
    const { id } = useContext(FileUploadContext);
    return (
      <p
        ref={ref}
        id={id && `${id}-title`}
        className={clx(
          "text-body-md text-txt-black-900 col-start-1 font-medium",
          className,
        )}
        {...props}
      />
    );
  });
FileUploadTitle.displayName = "FileUploadTitle";

/** The types and the size it takes, each in a `<p>` */
const FileUploadDescription: ForwardRefExoticComponent<ComponentProps<"div">> =
  forwardRef(({ className, ...props }, ref) => {
    const { id } = useContext(FileUploadContext);
    return (
      <div
        ref={ref}
        id={id && `${id}-description`}
        className={clx(
          "text-body-sm text-txt-black-500 col-start-1 flex flex-col gap-1",
          className,
        )}
        {...props}
      />
    );
  });
FileUploadDescription.displayName = "FileUploadDescription";

/** The button that opens the system's file picker */
const FileUploadTrigger: ForwardRefExoticComponent<
  ComponentProps<typeof Button>
> = forwardRef(
  ({ children = "Upload", className, disabled, onClick, ...props }, ref) => {
    const context = useContext(FileUploadContext);
    const { id, input, trigger } = context;
    const triggerRef = useBothRefs(
      ref,
      useCallback(
        (node: HTMLButtonElement | null) => {
          if (trigger)
            (trigger as { current: HTMLButtonElement | null }).current = node;
        },
        [trigger],
      ),
    );
    return (
      <Button
        ref={triggerRef}
        type="button"
        variant="default-outline"
        size="medium"
        aria-describedby={id && `${id}-title ${id}-description ${id}-error`}
        disabled={disabled ?? context.disabled}
        className={clx("col-start-2 row-span-2 row-start-1", className)}
        onClick={composeEventHandlers(onClick, () => input?.current?.click())}
        {...props}
      >
        <ButtonIcon>
          <UploadIcon aria-hidden="true" />
        </ButtonIcon>
        {children}
      </Button>
    );
  },
);
FileUploadTrigger.displayName = "FileUploadTrigger";

/** Why a file wasn't taken, or what else went wrong. Render it only then. */
const FileUploadError: ForwardRefExoticComponent<ComponentProps<"p">> =
  forwardRef(({ className, ...props }, ref) => {
    const { id } = useContext(FileUploadContext);
    return (
      <p
        ref={ref}
        id={id && `${id}-error`}
        role="alert"
        className={clx("text-body-sm text-txt-danger", className)}
        {...props}
      />
    );
  });
FileUploadError.displayName = "FileUploadError";

interface FileUploadListProps extends Omit<ComponentProps<"ul">, "children"> {
  /**
   * What it lists. Without children, a FilePreview for each file the
   * FileUpload holds. A function renders each of those itself, such as one
   * that's still uploading. Anything else is listed as it is, such as the
   * files your server already has.
   */
  children?: ReactNode | ((file: File, remove: () => void) => ReactNode);
  /** Text over the list, under a divider, such as "Previously uploaded" */
  label?: ReactNode;
}

/** A list of FilePreviews. With nothing to list, it renders nothing. */
const FileUploadList: ForwardRefExoticComponent<FileUploadListProps> =
  forwardRef(({ children, className, label, ...props }, ref) => {
    const labelId = useId();
    const {
      disabled,
      files = NO_FILES,
      remove,
    } = useContext(FileUploadContext);
    const ofFile =
      typeof children === "function"
        ? children
        : (file: File, onRemove: () => void) => (
            <FilePreview file={file} disabled={disabled} onRemove={onRemove} />
          );
    const items =
      children === undefined || typeof children === "function"
        ? files.map((file) => (
            <li key={`${file.name}-${file.size}-${file.lastModified}`}>
              {ofFile(file, () => remove?.(file))}
            </li>
          ))
        : Children.map(children, (child) =>
            child == null || typeof child === "boolean" ? null : (
              <li>{child}</li>
            ),
          );
    if (!items?.length) return null;
    const list = (
      <ul
        ref={ref}
        aria-labelledby={label == null ? undefined : labelId}
        className={clx(
          // Three across, and fewer where one would be under 180px
          "grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(180px,(100%-1rem)/3)),1fr))] gap-2",
          className,
        )}
        {...props}
      >
        {items}
      </ul>
    );
    if (label == null) return list;
    return (
      <div className="border-otl-gray-200 flex flex-col gap-3 border-t pt-3">
        <p id={labelId} className="text-body-sm text-txt-black-500">
          {label}
        </p>
        {list}
      </div>
    );
  });
FileUploadList.displayName = "FileUploadList";

/*========================================================================================================================*/

const iconOf = (extension: string) => {
  switch (extension.toLowerCase()) {
    case ".pdf":
      return PdfIcon;
    case ".doc":
    case ".docx":
      return WordIcon;
    case ".xls":
    case ".xlsx":
    case ".csv":
      return ExcelIcon;
    case ".ppt":
    case ".pptx":
      return PowerpointMediaIcon;
    default:
      return DocumentIcon;
  }
};

// "1.2 MB", with 1024 bytes to a KB, as `maxSize` is usually counted
function sizeText(bytes: number) {
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${unit === 0 || size >= 100 ? Math.round(size) : Number(size.toFixed(1))} ${units[unit]}`;
}

// An address for the picture in `file`, for as long as it's shown
function usePicture(file: File | undefined) {
  const [picture, setPicture] = useState<string>();
  useEffect(() => {
    if (!file?.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setPicture(url);
    return () => {
      setPicture(undefined);
      URL.revokeObjectURL(url);
    };
  }, [file]);
  return picture;
}

interface FilePreviewProps extends Omit<ComponentProps<"div">, "children"> {
  /** A file from the person's device, which gives its name, size and picture */
  file?: File;
  /** Its name with its extension, for a file you have no `File` of */
  name?: string;
  /** Its size in bytes, or text such as "1.2 MB" */
  size?: number | string;
  /** The address of a thumbnail, in place of the icon of its type */
  src?: string;
  /** Adds the remove button. Remove the preview in it. */
  onRemove?: () => void;
  /**
   * The remove button's tooltip, and with the file's name, its accessible name
   * @default "Remove file"
   */
  removeLabel?: string;
  /** Shows a Spinner and `loadingLabel` in place of the file's details */
  loading?: boolean;
  /** @default "Uploading…" */
  loadingLabel?: ReactNode;
  /** Dims it and takes its remove button away */
  disabled?: boolean;
}

/** One uploaded file: its picture or icon, its name and size, and a button
 * that removes it */
const FilePreview: ForwardRefExoticComponent<FilePreviewProps> = forwardRef(
  (
    {
      file,
      name = file?.name ?? "",
      size = file?.size,
      src,
      onRemove,
      removeLabel = "Remove file",
      loading,
      loadingLabel = "Uploading…",
      disabled,
      className,
      ...props
    },
    ref,
  ) => {
    const picture = usePicture(src === undefined ? file : undefined);
    const thumbnail = src ?? picture;
    const willRemove = useRemovedFocus();
    const extension = extensionOf(name);
    const Icon = iconOf(extension);
    return (
      <div
        ref={ref}
        className={clx(
          "border-otl-gray-200 bg-bg-white font-body flex min-h-[54px] w-full items-center gap-2 rounded-md border p-[7px] transition-colors",
          disabled ? "bg-bg-washed" : !loading && "hover:bg-bg-washed",
          className,
        )}
        {...props}
      >
        <span className="text-txt-black-900 flex size-[38px] shrink-0 items-center justify-center">
          {loading ? (
            <Spinner size="medium" />
          ) : thumbnail ? (
            // Its name is beside it
            <img
              src={thumbnail}
              alt=""
              className="size-full rounded-sm object-cover"
            />
          ) : (
            <Icon aria-hidden="true" className="size-6" />
          )}
        </span>
        {loading ? (
          <span role="status" className="text-body-sm text-txt-black-900">
            {loadingLabel}
          </span>
        ) : (
          <span className="min-w-0 flex-1">
            <span
              title={name}
              className={clx(
                "text-body-sm text-txt-black-900 flex",
                disabled && "text-txt-black-disabled",
              )}
            >
              <span className="truncate">
                {name.slice(0, name.length - extension.length)}
              </span>
              <span className="shrink-0">{extension}</span>
            </span>
            {size !== undefined && (
              <span
                className={clx(
                  "text-body-xs text-txt-black-500 block",
                  disabled && "text-txt-black-disabled",
                )}
              >
                {typeof size === "number" ? sizeText(size) : size}
              </span>
            )}
          </span>
        )}
        {onRemove && !disabled && !loading && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="danger-ghost"
                iconOnly
                aria-label={`${removeLabel}: ${name}`}
                onClick={(event) => {
                  const button = event.currentTarget;
                  if (button.parentElement)
                    willRemove(button.parentElement, button);
                  onRemove();
                }}
              >
                <ButtonIcon>
                  <CrossIcon aria-hidden="true" />
                </ButtonIcon>
              </Button>
            </TooltipTrigger>
            <TooltipContent>{removeLabel}</TooltipContent>
          </Tooltip>
        )}
      </div>
    );
  },
);
FilePreview.displayName = "FilePreview";

export {
  FileUpload,
  FileUploadHeader,
  FileUploadTitle,
  FileUploadDescription,
  FileUploadTrigger,
  FileUploadError,
  FileUploadList,
  FilePreview,
};
