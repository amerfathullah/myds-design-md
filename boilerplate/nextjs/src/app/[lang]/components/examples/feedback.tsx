"use client";

import { Button } from "@amerfathullah/myds-react/button";
import {
  Callout,
  CalloutAction,
  CalloutContent,
  CalloutTitle,
} from "@amerfathullah/myds-react/callout";
import { useToast } from "@amerfathullah/myds-react/hooks";
import {
  CheckCircleIcon,
  QuestionCircleIcon,
} from "@amerfathullah/myds-react/icon";
import {
  Panel,
  PanelContent,
  PanelDetail,
  PanelIcon,
  PanelLabel,
  PanelTitle,
} from "@amerfathullah/myds-react/panel";
import { ProgressBar } from "@amerfathullah/myds-react/progress-bar";
import { Skeleton } from "@amerfathullah/myds-react/skeleton";
import { Tag } from "@amerfathullah/myds-react/tag";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@amerfathullah/myds-react/tooltip";
import { ComponentExamples, Example, type ExamplesProps } from "./example";

const en = {
  variants: "Variants",
  sizes: "Sizes",
  shapes: "Shapes",
  forms: "As a pill, and with a dot",
  dismissible: "With an action, and one people can close",
  basic: "Basic",
  small: "Small",
  medium: "Medium",
  large: "Large",
  default: "Default",
  primary: "Primary",
  message: "Message",
  info: "Information",
  success: "Success",
  warning: "Warning",
  danger: "Danger",
  error: "Error",
  about: "What happened, and what to do next.",
  action: "Try again",
  close: "Close",
  uploading: "Uploading documents: {percent}%",
  unknown: "Uploading, for as long as it takes",
  reference: "Your reference number:",
  more: "More about this",
  tooltip: "A short explanation",
  loading: "While content loads",
};
const ms: typeof en = {
  variants: "Varian",
  sizes: "Saiz",
  shapes: "Bentuk",
  forms: "Sebagai pil, dan dengan titik",
  dismissible: "Dengan tindakan, dan yang boleh ditutup",
  basic: "Asas",
  small: "Kecil",
  medium: "Sederhana",
  large: "Besar",
  default: "Lalai",
  primary: "Utama",
  message: "Mesej",
  info: "Maklumat",
  success: "Berjaya",
  warning: "Amaran",
  danger: "Bahaya",
  error: "Ralat",
  about: "Perkara yang berlaku, dan langkah seterusnya.",
  action: "Cuba lagi",
  close: "Tutup",
  uploading: "Memuat naik dokumen: {percent}%",
  unknown: "Memuat naik, selama yang diperlukan",
  reference: "Nombor rujukan anda:",
  more: "Maklumat lanjut",
  tooltip: "Penjelasan ringkas",
  loading: "Semasa kandungan dimuatkan",
};

const statuses = ["info", "success", "warning", "danger"] as const;
const sizes = ["small", "medium", "large"] as const;

export function FeedbackExamples(props: ExamplesProps) {
  const text = { en, ms }[props.lang];
  const { toast } = useToast();
  return (
    <>
      <ComponentExamples component="callout" {...props}>
        <Example title={text.variants}>
          {statuses.map((variant) => (
            <Callout key={variant} variant={variant}>
              <CalloutTitle>{text[variant]}</CalloutTitle>
              <CalloutContent>{text.about}</CalloutContent>
            </Callout>
          ))}
        </Example>
        <Example title={text.dismissible}>
          <Callout variant="danger">
            <CalloutTitle>{text.error}</CalloutTitle>
            <CalloutContent>{text.about}</CalloutContent>
            <CalloutAction>
              <Button variant="default-outline">{text.action}</Button>
            </CalloutAction>
          </Callout>
          <Callout dismissible closeLabel={text.close}>
            <CalloutTitle>{text.info}</CalloutTitle>
            <CalloutContent>{text.about}</CalloutContent>
          </Callout>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="toast" {...props}>
        <Example title={text.variants} isRow>
          {(["message", "info", "success", "warning", "error"] as const).map(
            (variant) => (
              <Button
                key={variant}
                variant="default-outline"
                size="medium"
                // The page frame shows it, in the corner
                onClick={() =>
                  toast({
                    variant,
                    title: text[variant],
                    description: text.about,
                  })
                }
              >
                {text[variant]}
              </Button>
            ),
          )}
        </Example>
      </ComponentExamples>

      <ComponentExamples component="tag" {...props}>
        <Example title={text.variants} isRow>
          {(
            ["default", "primary", "success", "warning", "danger"] as const
          ).map((variant) => (
            <Tag key={variant} variant={variant}>
              {text[variant]}
            </Tag>
          ))}
        </Example>
        <Example title={text.sizes} isRow>
          {sizes.map((size) => (
            <Tag key={size} variant="primary" size={size}>
              {text[size]}
            </Tag>
          ))}
        </Example>
        <Example title={text.forms} isRow>
          <Tag variant="success" mode="pill">
            {text.success}
          </Tag>
          <Tag variant="warning" mode="pill" dot>
            {text.warning}
          </Tag>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="skeleton" {...props}>
        <Example title={text.shapes}>
          <div aria-busy className="flex items-center gap-4">
            <span className="sr-only">{text.loading}</span>
            <Skeleton shape="circle" className="size-12 shrink-0" />
            <div className="flex grow flex-col gap-2">
              <Skeleton shape="line" className="w-1/2" />
              <Skeleton shape="line" />
            </div>
            <Skeleton shape="block" className="h-16 w-24 shrink-0" />
          </div>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="progress-bar" {...props}>
        <Example title={text.variants}>
          {(["primary", "success", "warning", "danger"] as const).map(
            (variant, index) => (
              <ProgressBar
                key={variant}
                variant={variant}
                value={80 - index * 15}
                aria-label={text[variant]}
              />
            ),
          )}
        </Example>
        <Example title={text.sizes}>
          {([60, null] as const).map((value) => (
            <div key={value} className="flex flex-col gap-2">
              <p id={`progress-${value}`} className="text-body-sm">
                {value === null
                  ? text.unknown
                  : text.uploading.replace("{percent}", String(value))}
              </p>
              <ProgressBar
                value={value}
                size={value === null ? "medium" : "small"}
                aria-labelledby={`progress-${value}`}
              />
            </div>
          ))}
        </Example>
      </ComponentExamples>

      <ComponentExamples component="panel" {...props}>
        <Example title={text.variants}>
          {statuses.map((variant) => (
            <Panel key={variant} variant={variant}>
              <PanelIcon>
                <CheckCircleIcon />
              </PanelIcon>
              <PanelTitle asChild>
                <h4>{text[variant]}</h4>
              </PanelTitle>
              <PanelContent>
                <PanelLabel>{text.reference}</PanelLabel>
                <PanelDetail>SAMPLE-0000</PanelDetail>
              </PanelContent>
            </Panel>
          ))}
        </Example>
      </ComponentExamples>

      <ComponentExamples component="tooltip" {...props}>
        <Example title={text.basic} isRow>
          <Tooltip>
            <TooltipTrigger aria-label={text.more}>
              <QuestionCircleIcon className="size-5" />
            </TooltipTrigger>
            <TooltipContent>{text.tooltip}</TooltipContent>
          </Tooltip>
        </Example>
      </ComponentExamples>
    </>
  );
}
