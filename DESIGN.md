---
version: alpha
name: MYDS
description: An unofficial description of the Malaysian Government Design System as built in `@amerfathullah/myds-react` and `@amerfathullah/myds-style`, for official Malaysian government services only. A calm, institutional, accessibility-first utility for government digital services. A white canvas and near-black text, one blue primary kept for action and selection, Poppins headings over an Inter body, status colours kept for status, and a light and a dark theme driven by semantic tokens. Every page sits in a fixed frame of CookieBanner (while it's shown), SkipLink, Masthead (Malaysia flag), Navbar and Footer, on a 12-8-4 grid.

colors:
  white: "#FFFFFF"
  gray-50: "#FAFAFA"
  gray-100: "#F4F4F5"
  gray-200: "#E4E4E7"
  gray-300: "#D4D4D8"
  gray-400: "#A1A1AA"
  gray-500: "#6B6B74"
  gray-600: "#52525B"
  gray-700: "#3F3F46"
  gray-800: "#27272A"
  gray-850: "#1D1D21"
  gray-900: "#18181B"
  gray-930: "#161619"
  gray-950: "#09090B"
  primary-50: "#EFF6FF"
  primary-100: "#DBEAFE"
  primary-200: "#C2D5FF"
  primary-300: "#96B7FF"
  primary-400: "#6394FF"
  primary-500: "#3A75F6"
  primary-600: "#2563EB"
  primary-700: "#1D4ED8"
  primary-800: "#1E40AF"
  primary-900: "#1E3A8A"
  primary-950: "#172554"
  danger-50: "#FEF2F2"
  danger-100: "#FEE2E2"
  danger-200: "#FECACA"
  danger-300: "#FCA5A5"
  danger-400: "#F87171"
  danger-500: "#EF4444"
  danger-600: "#DC2626"
  danger-700: "#B91C1C"
  danger-800: "#991B1B"
  danger-900: "#7F1D1D"
  danger-950: "#450A0A"
  success-50: "#F0FDF4"
  success-100: "#DCFCE7"
  success-200: "#BBF7D0"
  success-300: "#83DAA3"
  success-400: "#4ADE80"
  success-500: "#22C55E"
  success-600: "#16A34A"
  success-700: "#15803D"
  success-800: "#166534"
  success-900: "#14532D"
  success-950: "#052E16"
  warning-50: "#FEFCE8"
  warning-100: "#FEF9C3"
  warning-200: "#FEF08A"
  warning-300: "#FDE047"
  warning-400: "#FACC15"
  warning-500: "#EAB308"
  warning-600: "#CA8A04"
  warning-700: "#A16207"
  warning-800: "#854D0E"
  warning-900: "#713F12"
  warning-950: "#422006"
  white-disabled: "#FFFFFF66"
  bg-white: "{colors.white}"
  bg-white-hover: "{colors.gray-50}"
  bg-white-disabled: "#F4F4F566"
  bg-washed: "{colors.gray-100}"
  bg-washed-active: "{colors.gray-100}"
  bg-contrast: "{colors.white}"
  bg-dialog: "{colors.white}"
  bg-dialog-active: "{colors.white}"
  bg-black-950: "{colors.gray-950}"
  bg-black-900: "{colors.gray-900}"
  bg-black-800: "{colors.gray-800}"
  bg-black-700: "{colors.gray-700}"
  bg-black-600: "{colors.gray-600}"
  bg-black-500: "{colors.gray-500}"
  bg-black-400: "{colors.gray-400}"
  bg-black-300: "{colors.gray-300}"
  bg-black-200: "{colors.gray-200}"
  bg-black-100: "{colors.gray-100}"
  bg-black-50: "{colors.gray-50}"
  bg-black-disabled: "#18181B66"
  bg-gray-50: "{colors.gray-50}"
  bg-primary-50: "{colors.primary-50}"
  bg-primary-100: "{colors.primary-100}"
  bg-primary-200: "{colors.primary-200}"
  bg-primary-300: "{colors.primary-300}"
  bg-primary-400: "{colors.primary-400}"
  bg-primary-500: "{colors.primary-500}"
  bg-primary-600: "{colors.primary-600}"
  bg-primary-700: "{colors.primary-700}"
  bg-primary-800: "{colors.primary-800}"
  bg-primary-900: "{colors.primary-900}"
  bg-primary-950: "{colors.primary-950}"
  bg-primary-disabled: "{colors.primary-200}"
  bg-danger-50: "{colors.danger-50}"
  bg-danger-100: "{colors.danger-100}"
  bg-danger-200: "{colors.danger-200}"
  bg-danger-300: "{colors.danger-300}"
  bg-danger-400: "{colors.danger-400}"
  bg-danger-500: "{colors.danger-500}"
  bg-danger-600: "{colors.danger-600}"
  bg-danger-700: "{colors.danger-700}"
  bg-danger-800: "{colors.danger-800}"
  bg-danger-900: "{colors.danger-900}"
  bg-danger-950: "{colors.danger-950}"
  bg-danger-disabled: "{colors.danger-200}"
  bg-success-50: "{colors.success-50}"
  bg-success-100: "{colors.success-100}"
  bg-success-200: "{colors.success-200}"
  bg-success-300: "{colors.success-300}"
  bg-success-400: "{colors.success-400}"
  bg-success-500: "{colors.success-500}"
  bg-success-600: "{colors.success-600}"
  bg-success-700: "{colors.success-700}"
  bg-success-800: "{colors.success-800}"
  bg-success-900: "{colors.success-900}"
  bg-success-950: "{colors.success-950}"
  bg-success-disabled: "{colors.success-200}"
  bg-warning-50: "{colors.warning-50}"
  bg-warning-100: "{colors.warning-100}"
  bg-warning-200: "{colors.warning-200}"
  bg-warning-300: "{colors.warning-300}"
  bg-warning-400: "{colors.warning-400}"
  bg-warning-500: "{colors.warning-500}"
  bg-warning-600: "{colors.warning-600}"
  bg-warning-700: "{colors.warning-700}"
  bg-warning-800: "{colors.warning-800}"
  bg-warning-900: "{colors.warning-900}"
  bg-warning-950: "{colors.warning-950}"
  bg-warning-disabled: "{colors.warning-200}"
  txt-white: "{colors.white}"
  txt-white-disabled: "#FFFFFF66"
  txt-black-900: "{colors.gray-900}"
  txt-black-700: "{colors.gray-700}"
  txt-black-500: "{colors.gray-500}"
  txt-black-disabled: "#52525B66"
  txt-primary: "{colors.primary-600}"
  txt-primary-disabled: "#2563EB66"
  txt-danger: "{colors.danger-700}"
  txt-danger-disabled: "#DC262666"
  txt-success: "{colors.success-700}"
  txt-success-disabled: "#15803D66"
  txt-warning: "{colors.warning-700}"
  txt-warning-disabled: "#A1620766"
  otl-divider: "{colors.gray-100}"
  otl-gray-200: "{colors.gray-200}"
  otl-gray-300: "{colors.gray-300}"
  otl-primary-disabled: "#C2D5FF66"
  otl-primary-200: "{colors.primary-200}"
  otl-primary-300: "{colors.primary-300}"
  otl-danger-disabled: "#FECACA66"
  otl-danger-200: "{colors.danger-200}"
  otl-danger-300: "{colors.danger-300}"
  otl-success-disabled: "#BBF7D066"
  otl-success-200: "{colors.success-200}"
  otl-success-300: "{colors.success-300}"
  otl-warning-disabled: "#FEF08A66"
  otl-warning-200: "{colors.warning-200}"
  otl-warning-300: "{colors.warning-300}"
  fr-primary: "{colors.primary-700}"
  fr-danger: "{colors.danger-700}"
  fr-gap: "{colors.white}"

typography:
  heading-xl:
    fontSize: 60px
    lineHeight: 72px
  heading-lg:
    fontSize: 48px
    lineHeight: 60px
  heading-md:
    fontSize: 36px
    lineHeight: 44px
  heading-sm:
    fontSize: 30px
    lineHeight: 38px
  heading-xs:
    fontSize: 24px
    lineHeight: 32px
  heading-2xs:
    fontSize: 20px
    lineHeight: 28px
  heading-3xs:
    fontSize: 16px
    lineHeight: 24px
  heading-4xs:
    fontSize: 14px
    lineHeight: 20px
  body-6xl:
    fontSize: 60px
    lineHeight: 72px
  body-5xl:
    fontSize: 48px
    lineHeight: 60px
  body-4xl:
    fontSize: 36px
    lineHeight: 44px
  body-3xl:
    fontSize: 30px
    lineHeight: 38px
  body-2xl:
    fontSize: 24px
    lineHeight: 32px
  body-xl:
    fontSize: 20px
    lineHeight: 28px
  body-lg:
    fontSize: 18px
    lineHeight: 26px
  body-md:
    fontSize: 16px
    lineHeight: 24px
  body-sm:
    fontSize: 14px
    lineHeight: 20px
  body-xs:
    fontSize: 12px
    lineHeight: 18px
  body-2xs:
    fontSize: 10px
    lineHeight: 12px
  rich-h1:
    fontSize: 30px
    lineHeight: 38px
  rich-h2:
    fontSize: 24px
    lineHeight: 32px
  rich-h3:
    fontSize: 20px
    lineHeight: 28px
  rich-h4:
    fontSize: 18px
    lineHeight: 26px
  rich-h5:
    fontSize: 16px
    lineHeight: 24px
  rich-h6:
    fontSize: 14px
    lineHeight: 20px
  rich-p:
    fontSize: 16px
    lineHeight: 28px

rounded:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 14px
  full: 9999px

spacing:
  "0.5": 2px
  "1": 4px
  "1.5": 6px
  "2": 8px
  "2.5": 10px
  "3": 12px
  "3.5": 14px
  "4": 16px
  "4.5": 18px
  "5": 20px
  "6": 24px
  "8": 32px
  "9": 36px
  "10": 40px
  "10.5": 42px
  "12": 48px
  "16": 64px

motion:
  instant:
    duration: 0ms
  linear-short:
    duration: 200ms
    timingFunction: linear
  linear-medium:
    duration: 400ms
    timingFunction: linear
  linear-long:
    duration: 600ms
    timingFunction: linear
  easeout-short:
    duration: 200ms
    timingFunction: cubic-bezier(0, 0, 0.58, 1)
  easeout-medium:
    duration: 400ms
    timingFunction: cubic-bezier(0, 0, 0.58, 1)
  easeout-long:
    duration: 600ms
    timingFunction: cubic-bezier(0, 0, 0.58, 1)
  easeoutback-short:
    duration: 200ms
    timingFunction: cubic-bezier(0.4, 1.4, 0.2, 1)
  easeoutback-medium:
    duration: 400ms
    timingFunction: cubic-bezier(0.4, 1.4, 0.2, 1)
  easeoutback-long:
    duration: 600ms
    timingFunction: cubic-bezier(0.4, 1.4, 0.2, 1)
  slide-up:
    duration: 200ms
    timingFunction: ease-out
  slide-down:
    duration: 200ms
    timingFunction: ease-out
  accordion-slide-down:
    duration: 200ms
    timingFunction: ease-out
  accordion-slide-up:
    duration: 200ms
    timingFunction: ease-out
  collapsible-slide-down:
    duration: 200ms
    timingFunction: ease-out
  collapsible-slide-up:
    duration: 200ms
    timingFunction: ease-out
  shimmer:
    duration: 1200ms
    timingFunction: linear
  progress:
    duration: 1500ms
    timingFunction: linear
  expire:
    duration: 5000ms
    timingFunction: linear

components:
  # Buttons & links
  button-primary-fill:
    backgroundColor: "{colors.primary-600}"
    textColor: "{colors.white}"
    borderColor: "{colors.primary-600}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  button-primary-fill-hover:
    backgroundColor: "{colors.primary-700}"
    textColor: "{colors.white}"
  button-primary-fill-disabled:
    backgroundColor: "{colors.bg-primary-disabled}"
    textColor: "{colors.white-disabled}"
    borderColor: "{colors.bg-primary-disabled}"
  button-primary-outline:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-primary}"
    borderColor: "{colors.otl-primary-200}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  button-primary-outline-hover:
    backgroundColor: "{colors.bg-primary-50}"
    textColor: "{colors.txt-primary}"
  button-primary-outline-disabled:
    backgroundColor: "{colors.bg-white-disabled}"
    textColor: "{colors.txt-primary-disabled}"
    borderColor: "#00000000"
  button-primary-ghost:
    textColor: "{colors.txt-primary}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  button-primary-ghost-hover:
    backgroundColor: "{colors.bg-primary-50}"
    textColor: "{colors.txt-primary}"
  button-primary-ghost-disabled:
    backgroundColor: "{colors.bg-white-disabled}"
    textColor: "{colors.txt-primary-disabled}"
  button-default-outline:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-700}"
    borderColor: "{colors.otl-gray-200}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  button-default-outline-hover:
    backgroundColor: "{colors.bg-white-hover}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.otl-gray-300}"
  button-default-outline-disabled:
    backgroundColor: "{colors.bg-white-disabled}"
    textColor: "{colors.txt-black-disabled}"
    borderColor: "#00000000"
  button-default-ghost:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  button-default-ghost-hover:
    backgroundColor: "{colors.bg-white-hover}"
    textColor: "{colors.txt-black-700}"
  button-default-ghost-disabled:
    backgroundColor: "{colors.bg-white-disabled}"
    textColor: "{colors.txt-black-disabled}"
  button-danger-fill:
    backgroundColor: "{colors.danger-600}"
    textColor: "{colors.white}"
    borderColor: "{colors.danger-600}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  button-danger-fill-hover:
    backgroundColor: "{colors.danger-700}"
    textColor: "{colors.white}"
  button-danger-fill-disabled:
    backgroundColor: "{colors.bg-danger-disabled}"
    textColor: "{colors.white-disabled}"
    borderColor: "{colors.bg-danger-disabled}"
  button-danger-outline:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-danger}"
    borderColor: "{colors.otl-danger-200}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  button-danger-outline-hover:
    backgroundColor: "{colors.bg-danger-50}"
    textColor: "{colors.txt-danger}"
  button-danger-outline-disabled:
    backgroundColor: "{colors.bg-white-disabled}"
    textColor: "{colors.txt-danger-disabled}"
    borderColor: "#00000000"
  button-danger-ghost:
    textColor: "{colors.txt-danger}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  button-danger-ghost-hover:
    backgroundColor: "{colors.bg-danger-50}"
    textColor: "{colors.txt-danger}"
  button-danger-ghost-disabled:
    backgroundColor: "{colors.bg-white-disabled}"
    textColor: "{colors.txt-danger-disabled}"
  button-size-small:
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  button-size-medium:
    typography: "{typography.body-md}"
    fontWeight: 500
    padding: "8px 12px"
    rounded: "{rounded.md}"
  button-size-large:
    typography: "{typography.body-lg}"
    fontWeight: 500
    padding: "10px 16px"
    rounded: "{rounded.md}"
  button-counter:
    backgroundColor: "{colors.bg-primary-600}"
    textColor: "{colors.txt-white}"
    rounded: "{rounded.full}"
  button-counter-primary-fill:
    backgroundColor: "{colors.white}"
    textColor: "{colors.primary-600}"
  button-counter-danger-fill:
    backgroundColor: "{colors.white}"
    textColor: "{colors.danger-600}"
  link-primary:
    textColor: "{colors.txt-primary}"
  backlink:
    textColor: "{colors.txt-primary}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    rounded: "{rounded.xs}"
  spinner-gray:
    textColor: "{colors.txt-black-500}"
    size: 16px
  spinner-white:
    textColor: "{colors.white}"
    size: 16px
  spinner-size-small:
    size: 16px
  spinner-size-medium:
    size: 20px
  spinner-size-large:
    size: 24px
  theme-switch:
    textColor: "{colors.txt-black-900}"
    padding: "{spacing.2}"
    rounded: "{rounded.md}"

  # Form inputs
  input:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-700}"
    borderColor: "{colors.bg-black-500}"
    typography: "{typography.body-sm}"
    padding: "6px 12px"
    rounded: "{rounded.md}"
  input-disabled:
    backgroundColor: "{colors.bg-washed}"
    textColor: "{colors.txt-black-disabled}"
    borderColor: "{colors.otl-gray-200}"
  input-invalid:
    borderColor: "{colors.bg-danger-600}"
  input-placeholder:
    textColor: "{colors.txt-black-500}"
  input-size-small:
    typography: "{typography.body-sm}"
    padding: "6px 12px"
  input-size-medium:
    typography: "{typography.body-md}"
    padding: "8px 12px"
  input-size-large:
    typography: "{typography.body-lg}"
    padding: "10px 14px"
  textarea:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-700}"
    borderColor: "{colors.bg-black-500}"
    typography: "{typography.body-md}"
    padding: "{spacing.3}"
    rounded: "{rounded.md}"
  textarea-disabled:
    backgroundColor: "{colors.bg-washed}"
    textColor: "{colors.txt-black-disabled}"
    borderColor: "{colors.otl-gray-200}"
  textarea-invalid:
    borderColor: "{colors.bg-danger-600}"
  textarea-size-small:
    typography: "{typography.body-sm}"
    padding: "{spacing.2.5}"
  textarea-size-medium:
    typography: "{typography.body-md}"
    padding: "{spacing.3}"
  textarea-size-large:
    typography: "{typography.body-lg}"
    padding: "{spacing.3.5}"
  label:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-md}"
  label-disabled:
    textColor: "{colors.txt-black-disabled}"
  label-size-small:
    typography: "{typography.body-sm}"
  label-size-medium:
    typography: "{typography.body-md}"
  label-size-large:
    typography: "{typography.body-lg}"
  date-field:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.bg-black-500}"
    typography: "{typography.body-sm}"
    fontWeight: 400
    padding: "6px 10px"
    rounded: "{rounded.md}"
  date-field-disabled:
    backgroundColor: "{colors.bg-washed}"
    textColor: "{colors.txt-black-500}"
    borderColor: "{colors.otl-gray-200}"
  date-field-invalid:
    borderColor: "{colors.bg-danger-600}"
  date-field-segment-active:
    backgroundColor: "{colors.primary-600}"
    textColor: "{colors.white}"
  date-field-size-small:
    typography: "{typography.body-sm}"
    padding: "6px 10px"
  date-field-size-medium:
    typography: "{typography.body-md}"
    padding: "8px 12px"
  date-field-size-large:
    typography: "{typography.body-lg}"
    padding: "10px 14px"
  time-field:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.bg-black-500}"
    typography: "{typography.body-sm}"
    fontWeight: 400
    padding: "6px 10px"
    rounded: "{rounded.md}"
  time-field-disabled:
    backgroundColor: "{colors.bg-washed}"
    textColor: "{colors.txt-black-500}"
    borderColor: "{colors.otl-gray-200}"
  time-field-invalid:
    borderColor: "{colors.bg-danger-600}"
  time-field-segment-active:
    backgroundColor: "{colors.primary-600}"
    textColor: "{colors.white}"
  time-field-size-small:
    typography: "{typography.body-sm}"
    padding: "6px 10px"
  time-field-size-medium:
    typography: "{typography.body-md}"
    padding: "8px 12px"
  time-field-size-large:
    typography: "{typography.body-lg}"
    padding: "10px 14px"
  date-picker-day-active:
    backgroundColor: "{colors.primary-600}"
    textColor: "{colors.white}"
  date-picker-day-range:
    backgroundColor: "{colors.bg-primary-100}"
  date-picker-day-range-hover:
    backgroundColor: "{colors.bg-primary-200}"
  date-picker-day-today:
    textColor: "{colors.txt-primary}"
  date-picker-day-disabled:
    textColor: "{colors.txt-black-disabled}"
  date-picker-weekday:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-xs}"
  input-otp-slot:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.bg-black-500}"
    typography: "{typography.heading-md}"
    fontWeight: 500
    width: 50px
    height: 68px
    rounded: "{rounded.md}"
  input-otp-slot-active:
    borderColor: "{colors.otl-primary-300}"
  input-otp-slot-invalid:
    borderColor: "{colors.bg-danger-600}"
  input-otp-slot-disabled:
    backgroundColor: "{colors.bg-washed}"
    textColor: "{colors.txt-black-500}"
    borderColor: "{colors.otl-gray-200}"
  character-count:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
  character-count-warning:
    textColor: "{colors.txt-warning}"
  character-count-over:
    textColor: "{colors.txt-danger}"
  password-input-toggle:
    textColor: "{colors.txt-black-500}"
    rounded: "{rounded.md}"
  password-input-toggle-hover:
    textColor: "{colors.txt-black-700}"
  file-upload:
    borderColor: "{colors.otl-gray-200}"
    padding: "16px"
    rounded: "{rounded.md}"
  file-upload-title:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-md}"
    fontWeight: 500
  file-upload-description:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
  file-upload-error:
    textColor: "{colors.txt-danger}"
    typography: "{typography.body-sm}"
  file-preview:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.otl-gray-200}"
    typography: "{typography.body-sm}"
    padding: "7px"
    rounded: "{rounded.md}"
  file-preview-hover:
    backgroundColor: "{colors.bg-washed}"
  file-preview-size:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-xs}"
  wysiwyg-editor:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-700}"
    borderColor: "{colors.bg-black-500}"
    typography: "{typography.rich-p}"
    padding: "15px"
    rounded: "{rounded.md}"
  wysiwyg-editor-toolbar:
    borderColor: "{colors.otl-gray-200}"
    padding: "7px"
  wysiwyg-editor-control-active:
    backgroundColor: "{colors.bg-washed-active}"
    textColor: "{colors.txt-black-900}"
  wysiwyg-editor-invalid:
    borderColor: "{colors.bg-danger-600}"
  wysiwyg-editor-disabled:
    backgroundColor: "{colors.bg-washed}"
    borderColor: "{colors.otl-gray-200}"
  search-bar:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.bg-black-500}"
    typography: "{typography.body-md}"
    padding: "7px 10px 7px 12px"
    rounded: "{rounded.md}"
  search-bar-hover:
    borderColor: "{colors.bg-black-700}"
  search-bar-size-small:
    typography: "{typography.body-sm}"
    padding: "6px 8px 6px 10px"
    rounded: "{rounded.sm}"
  search-bar-size-medium:
    typography: "{typography.body-md}"
    padding: "7px 10px 7px 12px"
    rounded: "{rounded.md}"
  search-bar-size-large:
    typography: "{typography.body-md}"
    padding: "6px 6px 6px 18px"
    rounded: "{rounded.full}"
  search-bar-submit:
    backgroundColor: "{colors.primary-600}"
    textColor: "{colors.white}"
    borderColor: "{colors.primary-600}"
    padding: "{spacing.1}"
    rounded: "{rounded.full}"
  search-bar-results:
    backgroundColor: "{colors.bg-white}"
    borderColor: "{colors.otl-gray-200}"
    typography: "{typography.body-sm}"
    padding: "8px 6px"
  search-bar-result:
    textColor: "{colors.txt-black-900}"
    padding: "8px 12px"
    rounded: "{rounded.md}"
  search-bar-result-active:
    backgroundColor: "{colors.bg-washed}"
    textColor: "{colors.txt-black-900}"
  pill:
    backgroundColor: "{colors.bg-dialog}"
    textColor: "{colors.txt-black-700}"
    borderColor: "{colors.otl-gray-300}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "4px 8px"
    rounded: "{rounded.sm}"
  pill-disabled:
    backgroundColor: "{colors.bg-white-disabled}"
    textColor: "{colors.txt-black-disabled}"
    borderColor: "{colors.otl-gray-200}"
  pill-size-small:
    typography: "{typography.body-xs}"
    padding: "2px 6px"
  pill-size-medium:
    typography: "{typography.body-sm}"
    padding: "4px 8px"
  pill-size-large:
    typography: "{typography.body-md}"
    padding: "4px 10px"

  # Selection controls
  checkbox:
    backgroundColor: "{colors.bg-white}"
    borderColor: "{colors.bg-black-500}"
    size: 16px
    rounded: "{rounded.xs}"
  checkbox-hover:
    borderColor: "{colors.bg-black-700}"
  checkbox-checked:
    backgroundColor: "{colors.primary-600}"
    textColor: "{colors.white}"
  checkbox-checked-hover:
    backgroundColor: "{colors.primary-700}"
    textColor: "{colors.white}"
  checkbox-disabled:
    backgroundColor: "{colors.bg-washed}"
    borderColor: "{colors.otl-gray-200}"
  checkbox-size-small:
    size: 16px
    rounded: "{rounded.xs}"
  checkbox-size-medium:
    size: 20px
    rounded: 5px
  checkbox-size-large:
    size: 20px
    rounded: 5px
  radio:
    borderColor: "{colors.bg-black-500}"
    size: 20px
    rounded: "{rounded.full}"
  radio-hover:
    borderColor: "{colors.bg-black-700}"
  radio-checked:
    backgroundColor: "{colors.primary-600}"
  radio-disabled:
    backgroundColor: "{colors.bg-washed}"
    borderColor: "{colors.otl-gray-200}"
  radio-label:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-md}"
    fontWeight: 500
  radio-label-disabled:
    textColor: "{colors.txt-black-disabled}"
  radio-hint:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
  radio-hint-disabled:
    textColor: "{colors.otl-gray-300}"
  radio-size-small:
    size: 16px
    typography: "{typography.body-sm}"
  radio-size-medium:
    size: 20px
    typography: "{typography.body-md}"
  radio-size-large:
    size: 20px
    typography: "{typography.body-lg}"
  toggle:
    backgroundColor: "{colors.otl-gray-200}"
    borderColor: "{colors.bg-black-500}"
    width: 30px
    height: 20px
    rounded: "{rounded.full}"
  toggle-hover:
    backgroundColor: "{colors.otl-gray-300}"
    borderColor: "{colors.bg-black-700}"
  toggle-checked:
    backgroundColor: "{colors.primary-600}"
  toggle-checked-hover:
    backgroundColor: "{colors.primary-700}"
  toggle-disabled:
    backgroundColor: "{colors.bg-washed}"
  toggle-checked-disabled:
    backgroundColor: "{colors.bg-primary-disabled}"
  toggle-thumb:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.full}"
  toggle-size-small:
    width: 24px
    height: 16px
  toggle-size-medium:
    width: 30px
    height: 20px
  toggle-size-large:
    width: 36px
    height: 24px

  # Feedback
  callout-info:
    backgroundColor: "{colors.bg-primary-50}"
    textColor: "{colors.txt-primary}"
    typography: "{typography.body-sm}"
    fontWeight: 600
    padding: "{spacing.3}"
    rounded: "{rounded.md}"
  callout-success:
    backgroundColor: "{colors.bg-success-50}"
    textColor: "{colors.txt-success}"
    typography: "{typography.body-sm}"
    fontWeight: 600
    padding: "{spacing.3}"
    rounded: "{rounded.md}"
  callout-warning:
    backgroundColor: "{colors.bg-warning-50}"
    textColor: "{colors.txt-warning}"
    typography: "{typography.body-sm}"
    fontWeight: 600
    padding: "{spacing.3}"
    rounded: "{rounded.md}"
  callout-danger:
    backgroundColor: "{colors.bg-danger-50}"
    textColor: "{colors.txt-danger}"
    typography: "{typography.body-sm}"
    fontWeight: 600
    padding: "{spacing.3}"
    rounded: "{rounded.md}"
  callout-description:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-sm}"
    fontWeight: 400
  toast:
    backgroundColor: "{colors.bg-dialog-active}"
    borderColor: "{colors.bg-washed-active}"
    padding: "{spacing.3}"
    rounded: "{rounded.md}"
  toast-title-message:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-sm}"
    fontWeight: 600
  toast-title-success:
    textColor: "{colors.txt-success}"
    typography: "{typography.body-sm}"
    fontWeight: 600
  toast-title-info:
    textColor: "{colors.txt-primary}"
    typography: "{typography.body-sm}"
    fontWeight: 600
  toast-title-warning:
    textColor: "{colors.txt-warning}"
    typography: "{typography.body-sm}"
    fontWeight: 600
  toast-title-error:
    textColor: "{colors.txt-danger}"
    typography: "{typography.body-sm}"
    fontWeight: 600
  toast-description:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-sm}"
  toast-progress-message:
    backgroundColor: "{colors.bg-washed}"
    height: 4px
  toast-progress-success:
    backgroundColor: "{colors.txt-success}"
    height: 4px
  toast-progress-info:
    backgroundColor: "{colors.txt-primary}"
    height: 4px
  toast-progress-warning:
    backgroundColor: "{colors.txt-warning}"
    height: 4px
  toast-progress-error:
    backgroundColor: "{colors.txt-danger}"
    height: 4px
  tag-default:
    backgroundColor: "{colors.bg-washed}"
    textColor: "{colors.txt-black-500}"
    borderColor: "#52525B33"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "4px 8px"
    height: 28px
    rounded: "{rounded.sm}"
  tag-primary:
    backgroundColor: "{colors.bg-primary-50}"
    textColor: "{colors.txt-primary}"
    borderColor: "#2563EB33"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "4px 8px"
    height: 28px
    rounded: "{rounded.sm}"
  tag-success:
    backgroundColor: "{colors.bg-success-50}"
    textColor: "{colors.txt-success}"
    borderColor: "#15803D33"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "4px 8px"
    height: 28px
    rounded: "{rounded.sm}"
  tag-danger:
    backgroundColor: "{colors.bg-danger-50}"
    textColor: "{colors.txt-danger}"
    borderColor: "#DC262633"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "4px 8px"
    height: 28px
    rounded: "{rounded.sm}"
  tag-warning:
    backgroundColor: "{colors.bg-warning-50}"
    textColor: "{colors.txt-warning}"
    borderColor: "#A1620733"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "4px 8px"
    height: 28px
    rounded: "{rounded.sm}"
  tag-size-small:
    typography: "{typography.body-xs}"
    padding: "2px 8px"
    height: 22px
  tag-size-medium:
    typography: "{typography.body-sm}"
    padding: "4px 8px"
    height: 28px
  tag-size-large:
    typography: "{typography.body-md}"
    padding: "4px 10px"
    height: 32px
  tag-mode-default:
    rounded: "{rounded.sm}"
  tag-mode-pill:
    rounded: "{rounded.full}"
  panel:
    backgroundColor: "{colors.primary-700}"
    textColor: "{colors.white}"
    typography: "{typography.body-md}"
    padding: "40px 24px"
    rounded: "{rounded.md}"
  panel-success:
    backgroundColor: "{colors.success-700}"
    textColor: "{colors.white}"
  panel-warning:
    backgroundColor: "{colors.warning-700}"
    textColor: "{colors.white}"
  panel-danger:
    backgroundColor: "{colors.danger-700}"
    textColor: "{colors.white}"
  panel-title:
    textColor: "{colors.white}"
    typography: "{typography.body-3xl}"
    fontWeight: 600
  panel-detail-medium:
    textColor: "{colors.white}"
    typography: "{typography.body-xl}"
    fontWeight: 600
  panel-detail-large:
    textColor: "{colors.white}"
    typography: "{typography.body-5xl}"
    fontWeight: 600
  tooltip:
    backgroundColor: "{colors.bg-black-900}"
    textColor: "{colors.txt-white}"
    typography: "{typography.body-xs}"
    padding: "8px 12px"
    rounded: "{rounded.sm}"

  # Navigation
  breadcrumb:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
    fontWeight: 500
  breadcrumb-hover:
    textColor: "{colors.txt-black-900}"
  breadcrumb-active:
    textColor: "{colors.txt-black-900}"
  breadcrumb-fill:
    backgroundColor: "{colors.bg-washed}"
    textColor: "{colors.txt-black-500}"
    padding: "4px 12px"
    rounded: "{rounded.md}"
  breadcrumb-separator:
    textColor: "{colors.bg-black-400}"
    size: 24px
  pagination-item:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-md}"
    size: 40px
    rounded: "{rounded.md}"
  pagination-item-active:
    backgroundColor: "{colors.bg-washed-active}"
    borderColor: "{colors.bg-black-700}"
    textColor: "{colors.txt-black-900}"
  tabs-line:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.md}"
  tabs-line-active:
    textColor: "{colors.txt-black-900}"
  tabs-line-indicator:
    backgroundColor: "{colors.primary-600}"
    height: 2px
  tabs-pill:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.full}"
  tabs-pill-active:
    backgroundColor: "{colors.bg-washed-active}"
    textColor: "{colors.txt-black-900}"
  tabs-pill-indicator:
    borderColor: "{colors.txt-primary}"
    height: 2px
  tabs-list-enclosed:
    backgroundColor: "{colors.bg-washed}"
    padding: "4px 0px"
    rounded: "{rounded.md}"
  tabs-enclosed:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.md}"
  tabs-enclosed-active:
    backgroundColor: "{colors.bg-dialog-active}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.otl-gray-200}"
  tabs-enclosed-indicator:
    borderColor: "{colors.txt-primary}"
    height: 2px
  tabs-size-small:
    typography: "{typography.body-sm}"
    padding: "6px 10px"
  tabs-size-medium:
    typography: "{typography.body-md}"
    padding: "8px 12px"

  # Data display
  details-trigger:
    textColor: "{colors.txt-primary}"
    typography: "{typography.body-md}"
    fontWeight: 500
    padding: "8px 0"
    rounded: "{rounded.xs}"
  details-content:
    textColor: "{colors.txt-black-700}"
    borderColor: "{colors.otl-gray-300}"
    typography: "{typography.body-md}"
    fontWeight: 500
    padding: "8px 0 8px 14px"
  inset-text:
    textColor: "{colors.txt-black-700}"
    borderColor: "{colors.otl-gray-300}"
    typography: "{typography.body-md}"
    fontWeight: 500
    padding: "8px 0 8px 14px"
  block-quote-author:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
    fontWeight: 400
  task-list-item:
    borderColor: "{colors.otl-gray-200}"
    padding: "12px 0"
  task-list-item-hover:
    backgroundColor: "{colors.bg-washed}"
  task-list-title:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-md}"
    fontWeight: 500
  task-list-hint:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-sm}"
  task-list-status:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
  multistep-marker:
    textColor: "{colors.txt-black-500}"
    borderColor: "{colors.otl-gray-300}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    size: 32px
    rounded: "{rounded.full}"
  multistep-marker-active:
    textColor: "{colors.txt-primary}"
    borderColor: "{colors.primary-600}"
  multistep-marker-completed:
    backgroundColor: "{colors.primary-600}"
    textColor: "{colors.white}"
  multistep-marker-invalid:
    backgroundColor: "{colors.danger-600}"
    textColor: "{colors.white}"
  multistep-bar:
    borderColor: "{colors.otl-gray-200}"
  multistep-bar-completed:
    borderColor: "{colors.primary-600}"
  multistep-title:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
    fontWeight: 500
  multistep-title-active:
    textColor: "{colors.txt-black-900}"
  multistep-title-completed:
    textColor: "{colors.txt-black-700}"
  multistep-title-invalid:
    textColor: "{colors.txt-danger}"
  multistep-description:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-sm}"
  accordion:
    backgroundColor: "{colors.bg-white}"
    borderColor: "{colors.otl-gray-200}"
  accordion-trigger:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-md}"
    fontWeight: 500
    padding: "16px 0px"
  accordion-trigger-hover:
    textColor: "{colors.txt-black-900}"
  accordion-trigger-disabled:
    textColor: "{colors.txt-black-disabled}"
  accordion-content:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-sm}"
    fontWeight: 400
  summary-list:
    borderColor: "{colors.otl-gray-200}"
    typography: "{typography.body-sm}"
    fontWeight: 500
  summary-list-title:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-xl}"
    fontWeight: 600
  summary-list-term:
    textColor: "{colors.txt-black-500}"
    padding: "12px 12px 12px 0px"
  summary-list-detail:
    textColor: "{colors.txt-black-900}"
    padding: "12px 12px 12px 0px"
  table-header:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-xs}"
    fontWeight: 500
    padding: "12px 12px 12px 0px"
  table-cell:
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.otl-gray-200}"
    typography: "14px/33.11px"
    padding: "6px 12px 6px 0px"
  skeleton-line:
    backgroundColor: "{colors.bg-black-100}"
    rounded: "{rounded.full}"
  skeleton-circle:
    backgroundColor: "{colors.bg-black-100}"
    rounded: "{rounded.full}"
  skeleton-block:
    backgroundColor: "{colors.bg-black-100}"
    rounded: "{rounded.md}"
  progress-bar:
    backgroundColor: "{colors.bg-washed-active}"
    height: 8px
    rounded: "{rounded.full}"
  progress-bar-small:
    height: 4px
  progress-bar-fill-primary:
    backgroundColor: "{colors.bg-primary-600}"
    rounded: "{rounded.full}"
  progress-bar-fill-success:
    backgroundColor: "{colors.bg-success-700}"
    rounded: "{rounded.full}"
  progress-bar-fill-warning:
    backgroundColor: "{colors.bg-warning-700}"
    rounded: "{rounded.full}"
  progress-bar-fill-danger:
    backgroundColor: "{colors.bg-danger-700}"
    rounded: "{rounded.full}"
  table-skeleton:
    backgroundColor: "{colors.bg-black-100}"
    rounded: "{rounded.full}"
  data-table-sort-active:
    textColor: "{colors.txt-primary}"
  data-table-header-expanded:
    borderColor: "{colors.otl-primary-300}"
  data-table-header-sorted:
    borderColor: "{colors.otl-primary-300}"
  data-table-select-checked:
    backgroundColor: "{colors.primary-600}"

  # Overlays
  dialog:
    backgroundColor: "{colors.bg-white}"
    borderColor: "{colors.otl-gray-200}"
    rounded: "{rounded.lg}"
  dialog-overlay:
    backgroundColor: "#00000080"
  dialog-title:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-lg}"
    fontWeight: 600
  dialog-description:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-sm}"
    fontWeight: 400
  dialog-icon-primary:
    textColor: "{colors.txt-primary}"
    size: 42px
  dialog-icon-success:
    textColor: "{colors.txt-success}"
    size: 42px
  dialog-icon-warning:
    textColor: "{colors.txt-warning}"
    size: 42px
  dialog-icon-danger:
    textColor: "{colors.txt-danger}"
    size: 42px
  dropdown:
    backgroundColor: "{colors.bg-dialog}"
    borderColor: "{colors.otl-gray-200}"
    padding: 5px
    rounded: "{rounded.md}"
  dropdown-item:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.xs}"
  dropdown-item-hover:
    backgroundColor: "{colors.bg-washed-active}"
    textColor: "{colors.txt-black-900}"
  dropdown-item-danger:
    textColor: "{colors.txt-danger}"
  dropdown-item-danger-hover:
    backgroundColor: "{colors.bg-danger-50}"
    textColor: "{colors.txt-danger}"
  select-outline:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.bg-black-500}"
    typography: "{typography.body-sm}"
    padding: "6px 10px"
    rounded: "{rounded.md}"
  select-outline-hover:
    backgroundColor: "{colors.bg-white-hover}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.bg-black-700}"
  select-ghost:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-sm}"
    padding: "6px 10px"
    rounded: "{rounded.md}"
  select-ghost-hover:
    backgroundColor: "{colors.bg-white-hover}"
    textColor: "{colors.txt-black-900}"
  select-disabled:
    backgroundColor: "{colors.bg-white-disabled}"
    textColor: "{colors.txt-black-disabled}"
  select-size-small:
    typography: "{typography.body-sm}"
    padding: "6px 10px"
  select-size-medium:
    typography: "{typography.body-md}"
    padding: "8px 12px"
  select-size-large:
    typography: "{typography.body-lg}"
    padding: "10px 16px"
  select-label:
    textColor: "{colors.txt-black-500}"
  select-counter:
    backgroundColor: "{colors.primary-600}"
    textColor: "{colors.white}"
    rounded: "{rounded.full}"
  select-content:
    backgroundColor: "{colors.bg-dialog}"
    borderColor: "{colors.otl-gray-200}"
    padding: "4px 0px"
    rounded: "{rounded.md}"
  select-item:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-xs}"
    fontWeight: 500
    padding: "6px 38px 6px 10px"
    rounded: "{rounded.xs}"
  select-item-hover:
    backgroundColor: "{colors.bg-washed-active}"
    textColor: "{colors.txt-black-900}"
  select-item-disabled:
    backgroundColor: "{colors.bg-white-disabled}"
    textColor: "{colors.txt-black-disabled}"
  select-group-label:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-xs}"
    fontWeight: 600
    padding: "6px 10px"
  combobox-content:
    backgroundColor: "{colors.bg-dialog}"
    borderColor: "{colors.otl-gray-200}"
    rounded: "{rounded.xl}"
  combobox-search:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.bg-black-500}"
    rounded: "{rounded.md}"
  combobox-search-size-small:
    typography: "{typography.body-sm}"
    padding: "4px 10px"
  combobox-search-size-medium:
    typography: "{typography.body-md}"
    padding: "6px 12px"
  combobox-search-size-large:
    typography: "{typography.body-lg}"
    padding: "6px 14px"
  combobox-group-label:
    textColor: "{colors.txt-black-500}"
    typography: "{typography.body-xs}"
    fontWeight: 600
    padding: "6px 10px"

  # Page-level
  skiplink:
    backgroundColor: "{colors.bg-white}"
    textColor: "{colors.txt-primary}"
    borderColor: "{colors.otl-primary-200}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.sm}"
  masthead:
    backgroundColor: "{colors.bg-washed}"
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-sm}"
    padding: "8px 18px"
  masthead-trigger:
    backgroundColor: "{colors.otl-gray-200}"
    textColor: "{colors.txt-primary}"
    padding: "{spacing.1}"
    rounded: "{rounded.md}"
  masthead-heading:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-sm}"
    fontWeight: 500
  navbar:
    backgroundColor: "{colors.bg-white}"
    borderColor: "{colors.otl-gray-200}"
    height: 64px
    padding: "0px 24px"
  navbar-logo-title:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-lg}"
    fontWeight: 600
  navbar-menu-item:
    textColor: "{colors.txt-black-700}"
    typography: "{typography.body-sm}"
    fontWeight: 500
    padding: "6px 10px"
    rounded: "{rounded.md}"
  navbar-menu-item-hover:
    backgroundColor: "{colors.bg-washed-active}"
    textColor: "{colors.txt-black-700}"
  navbar-dropdown:
    backgroundColor: "{colors.bg-white}"
    padding: "{spacing.1.5}"
    rounded: "{rounded.md}"
  navbar-mobile-menu:
    backgroundColor: "{colors.bg-dialog}"
    textColor: "{colors.txt-black-900}"
    borderColor: "{colors.otl-gray-200}"
    padding: "{spacing.3}"
  navbar-overlay:
    backgroundColor: "#00000080"
  footer:
    backgroundColor: "{colors.bg-gray-50}"
    borderColor: "{colors.otl-gray-200}"
    typography: "{typography.body-sm}"
  footer-logo-title:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-md}"
    fontWeight: 600
  footer-group-title:
    textColor: "{colors.txt-black-900}"
    fontWeight: 600
  footer-link:
    textColor: "{colors.txt-black-700}"
  footer-link-hover:
    textColor: "{colors.txt-black-900}"
  announce-bar:
    textColor: "{colors.txt-black-700}"
    borderColor: "{colors.otl-gray-200}"
    typography: "{typography.body-sm}"
    padding: "8px 0px"
  cookie-banner:
    backgroundColor: "{colors.bg-white}"
    borderColor: "{colors.otl-gray-200}"
    padding: "{spacing.4.5}"
    rounded: "{rounded.lg}"
  cookie-banner-title:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-md}"
    fontWeight: 600
  cookie-banner-description:
    textColor: "{colors.txt-black-900}"
    typography: "{typography.body-sm}"
    fontWeight: 400
---

# MYDS — Malaysian Government Design System

> **Unofficial.** Written independently from the public MYDS source. Not made or endorsed by GovTech Malaysia or Kementerian Digital.
>
> **For official Malaysian government services only.** The Masthead, the Malaysia flag and the Jata Negara tell citizens that the Government runs a site. If you aren't building an official government service, don't use this file, and never show those marks.
>
> The text of this file is © 2026 Amer Fathullah Nuaim Zakaria, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The licence covers the writing only, not MYDS's values, the quotes from its design guideline, or the national marks.

This file describes MYDS **as built**: the Tailwind 4 preset in `packages/style` (`@amerfathullah/myds-style`) and the React library in `packages/react` (`@amerfathullah/myds-react`). It was checked as a whole, Known Gaps included, against `@amerfathullah/myds-react` 3.0.0 and `@amerfathullah/myds-style` 2.5.0, and later changes to them update it. The design guideline in `apps/docs/content/docs/design` is used where code says nothing. Where the two disagree, this file prints what the code renders and lists the guideline's value under [Known Gaps](#known-gaps). Terms such as _semantic token_, _off-label pairing_, _page frame_, _variant_ and _state_ are defined in [`CONTEXT.md`](CONTEXT.md).

Install both with `npm install @amerfathullah/myds-react @amerfathullah/myds-style`, or only `@amerfathullah/myds-style` without React. From 2.0.0 they continue `@govtechmy/myds-*` 1.x under these names.

- **Requirements.** The React library supports React 18 and 19, and its tests run on React 18.3 and 19. The CSS import needs Tailwind 4 (`tailwindcss` ^4, an optional peer dependency); `full.css` needs no Tailwind. Either way the styles need Safari 16.4, Chrome 111, Firefox 128 or newer, because `full.css` is built with Tailwind 4 too.
- **With Tailwind 4**, import MYDS once, after Tailwind. The import loads no fonts, so load Inter and Poppins yourself. With the React library, also point `@source` at it: Tailwind doesn't scan `node_modules`, so without that line the components render unstyled. The templates' stylesheet does all three:

  ```css
  @import url("https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Poppins:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&display=swap");

  @import "tailwindcss";
  @import "@amerfathullah/myds-style";

  /* Path from this stylesheet to node_modules */
  @source "../node_modules/@amerfathullah/myds-react/dist";
  ```

- **Without Tailwind**, import the precompiled `full.css` from `@amerfathullah/myds-style`: Tailwind's preflight, the fonts, MYDS and every class the React library uses.
- **Both entries scroll, focus and underline alike.** Their base-layer rules give `html` a 65px `scroll-padding-top`, which clears the sticky Navbar, and smooth scrolling unless the user prefers reduced motion (see [Motion](#motion)). They hide the outline when focus isn't `:focus-visible`, as after a mouse click on a button or link. That hides an outline-width utility's outline too, such as `focus:outline-[3px]`, but not one whose style a utility sets, such as `focus:outline-solid`. And the `underline` utility, with any Tailwind variant, adds `text-underline-position: from-font`. `full.css` adds only the fonts and a box-sizing pair: `border-box` on `html` and `inherit` on every element, so the children of a `box-content` element are content-box too.

## Overview

MYDS is a civic utility, not a brand campaign. It exists so that a citizen moving between government services meets the same calm, predictable interface every time, and so that every agency builds to the same accessibility bar. The design guideline names the values behind it (transparency, inclusivity, efficiency, consistency, and accessibility to WCAG), and the built system expresses them through restraint.

The canvas is white and the text near-black. There is one primary colour, blue, and it marks what you can act on or what is selected, never decoration. Headings are set in Poppins and body text in Inter, and weights stop at Semibold. Danger, success and warning appear only when something has a status. The same semantic tokens drive a light and a dark theme. Agencies do not recolour the system: their identity enters only through the logo slots in the Navbar and Footer, inside a fixed page frame whose first visible part is always the Masthead and the Malaysia flag.

**Key Characteristics:**

1. A white canvas with near-black text: `bg-white` surfaces, `txt-black-900` for primary text.
2. Blue primary marks action and selection: primary buttons, links, checked controls, the active tab and the focus ring. It is not decoration.
3. Poppins headings (`font-heading` with `text-heading-*`) over an Inter body (`font-body` with `text-body-*`). Weights stop at Semibold 600; no component uses `font-bold`. Only text a person makes bold in the WYSIWYG editor renders Bold.
4. Danger, success and warning convey status only: callouts, tags, validation and toasts.
5. Light and dark themes come from semantic tokens plus the `.dark` class.
6. Keyboard focus shows as a visible `fr-primary` ring on the library's focusable controls, 6.70:1 against the page in light and 8.87:1 in dark; the few exceptions are under Focus in Components. On a filled control, such as a `primary-fill` button or a checked checkbox, the ring is 2px, outside a 2px `fr-gap` band that separates it from the fill. An invalid input, textarea, date field, time field, WYSIWYG editor or Input OTP keeps its `bg-danger-600` border when focused, and its ring is `fr-danger`, 6.47:1 against the page in light and 9.33:1 in dark.
7. A fixed page frame: CookieBanner (while it's shown) → SkipLink → Masthead (Malaysia flag) → Navbar (agency logo) … Footer (agency logo).
8. The 12-8-4 grid: 12 columns on desktop, 8 on tablet, 4 on mobile.

## Colors

The front matter records the **light theme**. `colors:` holds two layers. The primitive colours are literal hex values (`primary-600: "#2563EB"`). The semantic tokens alias a primitive under their verbatim MYDS names (`bg-primary-600: "{colors.primary-600}"`), exactly as `light.css` maps them. A token with alpha can't be an alias, so those are 8-digit hex literals: `bg-white-disabled` is `gray-100` @ 40%, `#F4F4F566`. `white-disabled` is the preset's white @ 40%, which disabled fill buttons use for their label.

There is no `primary` key. The preset's `primary` family has only numbered steps, so `bg-primary` doesn't exist and inventing it would document a class nobody can write.

Every value here comes from `packages/style/styles/theme/{color,light,dark}.css`. The design guideline's Colour page gives the same values in text, under "Colour values", and a test holds the two together. Its images are older and differ in places, which that page lists. Usage notes come from how the components actually use each token.

### Theming

- **Theme switching swaps the variables and the browser's `color-scheme`.** Semantic tokens are CSS variables defined on `:root` (`light.css`) and redefined under `.dark` (`dark.css`). Anything styled with a semantic token re-themes; anything styled with a primitive stays the same colour in both themes. `.dark` re-themes any subtree it is put on, but no class switches a subtree inside it back to light. The theme files also set `color-scheme`, `light` on `:root` and `dark` on `.dark`, so the browser draws its own parts to match: scrollbars, number spinners, the pickers of native date and time inputs, its own focus ring, and native form controls in the app's markup. They set it in `@layer base`, so a `scheme-*` utility, an inline style or an unlayered rule of the app's own overrides it. `.dark` wins on `<html>` only because `dark.css` comes after `light.css`, as both entries import them.
- **Put `.dark` on `<html>`, and colour `<body>`.** The page's own scrollbar follows the root, so it turns dark only when `.dark` is on `<html>`. A `.dark` subtree gets dark scrollbars and controls inside it, and the rest of the page stays light. On a dark root, the browser's canvas turns dark too, but not to MYDS's dark `bg-white`; text with no colour of its own turns white; and an iframe whose document doesn't declare dark shows an opaque light canvas. Give `<body>` `bg-bg-white text-txt-black-900`, so the page's background and default text follow the theme. Only `.dark` sets `dark`: under a custom theme class, such as `system`, the root keeps `light` unless the app sets `color-scheme` for that class.
- **Don't use `dark:`.** No component does. The preset leaves Tailwind 4's `dark` variant at its default, `prefers-color-scheme: dark`, so a `dark:` class follows the viewer's system setting, not the `.dark` class that switches MYDS. Use semantic tokens, which follow `.dark` on their own.
- **Class rule: `<utility>-<token>`.** The preset exposes each semantic token as a Tailwind colour (the theme variable `--color-bg-white` makes `bg-bg-white`), so the token name follows the utility: `bg-bg-white`, `text-txt-black-900`, `border-otl-gray-200`, `ring-fr-primary`, `ring-offset-fr-gap`. The doubled prefix is correct.
- **Any utility takes any token.** The prefix names the token's intended _visual role_: `bg` for surfaces, `txt` for glyphs and icons, `otl` for lines, edges and rings, `fr` for focus. The library sometimes pairs a token with an unexpected utility. Most of these are on-role, because the pixel really is that role: `stroke-txt-primary` on an icon, `fill-bg-black-900` on the tooltip's arrow. A border coloured to match its own fill is part of that surface, as on the tooltip (`border-bg-black-900`) and disabled fill buttons. A few are off-label pairings, which are documented as built but not recommended: the toast progress bar uses `bg-txt-{status}`, the toast border is `border-bg-washed-active`, the toggle track is `bg-otl-gray-200`, the border of a field, and of an unchecked checkbox, radio or switch, is `border-bg-black-500` (`border-bg-black-700` hovered, on those with a hover border), an invalid field's is `border-bg-danger-600`, the current pagination item's border is `border-bg-black-700`, the Masthead trigger is filled `bg-otl-gray-200` below `sm:`, the line under a selected `pill` or `enclosed` tab's label is `border-txt-primary`, the breadcrumb separator and the `/` between the calendar's month and year are `text-bg-black-400`, and a disabled radio hint is `text-otl-gray-300`.
- **Inversion rule.** In the dark theme, `bg-{family}-N` maps to primitive step 1000−N (50 ↔ 950), except `bg-black-900` and `bg-black-950`, which are both `white`. Step 500 is the pivot and is **theme-invariant**: `bg-{black,primary,danger,success,warning}-500` resolve to the same colour in both themes.
- The preset clears Tailwind's colours (`--color-*: initial`) before adding its own, so Tailwind's default palette (`blue-500`, `red-600`, …) is unavailable. Only the MYDS primitives and semantic tokens exist, plus `current`, `inherit` and `transparent`.
- **Base layer.** The preset keeps three Tailwind 3 defaults: a border with no colour class is `gray-200`, an input or textarea placeholder is `gray-400`, and enabled buttons get `cursor: pointer`. The first two are primitives, so they don't re-theme: a bare `border` stays #E4E4E7 in dark, where `otl-gray-200` turns #27272A. Give every border an `otl-*` class, and every placeholder `placeholder:text-txt-black-500` as the library's input, textarea and search bar do.

### Primitives

Five scales, plus `white` and `black`. `gray` is Tailwind 3's _zinc_ with its own 500 and two extra steps (850, 930). `primary` is Tailwind 3's _blue_ with its own 200–500. `danger`, `success` and `warning` are Tailwind 3's _red_, _green_ and _yellow_, apart from `success-300`. Tailwind 4 redefined these palettes in OKLCH, so they no longer match: Tailwind 4's `blue-600` is #155DFC, not #2563EB.

| Step | gray    | primary | danger  | success | warning |
| ---- | ------- | ------- | ------- | ------- | ------- |
| 50   | #FAFAFA | #EFF6FF | #FEF2F2 | #F0FDF4 | #FEFCE8 |
| 100  | #F4F4F5 | #DBEAFE | #FEE2E2 | #DCFCE7 | #FEF9C3 |
| 200  | #E4E4E7 | #C2D5FF | #FECACA | #BBF7D0 | #FEF08A |
| 300  | #D4D4D8 | #96B7FF | #FCA5A5 | #83DAA3 | #FDE047 |
| 400  | #A1A1AA | #6394FF | #F87171 | #4ADE80 | #FACC15 |
| 500  | #6B6B74 | #3A75F6 | #EF4444 | #22C55E | #EAB308 |
| 600  | #52525B | #2563EB | #DC2626 | #16A34A | #CA8A04 |
| 700  | #3F3F46 | #1D4ED8 | #B91C1C | #15803D | #A16207 |
| 800  | #27272A | #1E40AF | #991B1B | #166534 | #854D0E |
| 850  | #1D1D21 | —       | —       | —       | —       |
| 900  | #18181B | #1E3A8A | #7F1D1D | #14532D | #713F12 |
| 930  | #161619 | —       | —       | —       | —       |
| 950  | #09090B | #172554 | #450A0A | #052E16 | #422006 |

`white` #FFFFFF. `black` #000000 exists in `color.css`. Only `fr-gap` maps to it, in dark, and the preset doesn't expose it.

### Background (`bg-*`)

- **Surfaces:** `bg-white` is the page and card surface. `bg-white-hover` is its hover, and `bg-white-disabled` (`gray-100` @ 40%) is its disabled fill. `bg-washed` is the recessed surface (Masthead, enclosed tabs, disabled inputs, tag default), and `bg-gray-50` is the Footer. `bg-dialog` fills menus, popovers and select content. `bg-contrast` is unused by components.
- **`-active` tokens only differ in dark.** `bg-washed-active` equals `bg-washed`, and `bg-dialog-active` equals `bg-dialog`, in the light theme. They separate only in dark, as in the guideline's images. So in light the fill alone doesn't mark a state: `bg-washed-active` is 1.10:1 against the page or a menu's panel. Pair it with another mark, as the components do: a border on the current pagination item, a line under a selected pill or enclosed tab's label, and an inset ring on a highlighted Select or Dropdown item (see Known Gaps).
- **`bg-black-*`** is a neutral ramp that inverts (`bg-black-900` is `gray-900` in light and `white` in dark). The tooltip uses `bg-black-900`, and Skeleton shimmers between `bg-black-100` and `bg-black-300`. No component uses `bg-black-600` or `bg-black-950`. `bg-black-500`, which is `gray-500` in both themes, is the border of a field and of an unchecked checkbox, radio or switch, and `bg-black-700` its hover on those with a hover border, and the current pagination item's border, off-label pairings.
- **`bg-{primary,danger,success,warning}-*`** are the tinted status fills. Components use the 50 step for callouts, tags, and outline and ghost hovers. `bg-primary-100` and `bg-primary-200` are the date-range fill and its hover, and `bg-primary-100` also marks the text a link is for while its address is edited in the WYSIWYG editor. A progress bar's fill is `bg-primary-600`, or step 700 of a status. `bg-danger-600` is the border of an invalid field, an off-label pairing.
- **`bg-{status}-disabled`** are opaque: step 200 in light, step 950 in dark.

### Text (`txt-*`)

- `txt-black-900` is primary text, `txt-black-700` is body and control text, and `txt-black-500` is secondary text, placeholders and icons.
- `txt-primary`, `txt-danger`, `txt-success` and `txt-warning` colour links, status titles and status icons.
- **`txt-white` means "text on a filled surface", not literal white.** It flips to `gray-900` in dark, because the filled surface it sits on (tooltip `bg-black-900`) flips to white.
- `txt-*-disabled` are the matching colour @ 40%, except that in light `txt-danger-disabled` is `danger-600` and `txt-danger` is `danger-700` (see Known Gaps).

### Outline (`otl-*`)

- `otl-gray-200` is the default border and divider for cards, dialogs, select content, tables and the page frame. In select content it draws all three lines: the panel's border, a SelectSeparator and SelectFooter's top line. `otl-gray-300` is its hover. It is only 1.27:1 against the page in light and 1.19:1 in dark, so a field and an unchecked checkbox or radio, which can have nothing else to show them, and a switch that's off, whose track is as faint, take a stronger border while enabled (see Known Gaps).
- `otl-divider` is the faintest divider, for lines on the page. Only the WYSIWYG editor draws with it, for the line over the controls that its More button shows below `sm:`. In dark it is the colour of `bg-dialog` and `bg-washed`, so a line in it doesn't show on those surfaces.
- `otl-primary-300` is the focused or expanded border, and `otl-primary-200` the primary-outline button border. `otl-danger-300` is the border of an invalid field that's disabled; an enabled one's is `bg-danger-600`, an off-label pairing (see Known Gaps). `otl-danger-200` is the danger-outline button border.
- `otl-*-disabled` are the matching colour @ 40%.

### Focus ring (`fr-*`)

- `fr-primary` is the focus ring, danger variants included, on every control that shows one, except an invalid field and a highlighted `danger` dropdown item. It is opaque: `primary-700` #1D4ED8 in light and `primary-300` #96B7FF in dark, the primitives `bg-primary-700` uses.
- `fr-danger` is used only as the focus ring of an invalid input, textarea, date field, time field, WYSIWYG editor or Input OTP (on its active slot), and as the inset ring of a highlighted `danger` dropdown item. It is opaque: `danger-700` #B91C1C in light and `danger-300` #FCA5A5 in dark. At rest, an invalid field shows no ring, only its `bg-danger-600` border.
- **Both contrast at least 3:1 with the surface around the control,** as WCAG's SC 1.4.11 (Non-text Contrast) asks of a focus indicator. Against the page (`bg-white`), `fr-primary` is 6.70:1 in light and 8.87:1 in dark, and `fr-danger` 6.47:1 and 9.33:1. The lowest are on the Masthead trigger's `otl-gray-200` fill in light (5.28:1 for `fr-primary`, 5.10:1 for `fr-danger`) and the calendar's `bg-primary-100` range cells in dark (5.19:1 and 5.46:1). One surface falls short: a focused calendar day, month or year beside a filled neighbour (the selected day, a range's start or end, or the selected month or year) draws the side of its ring that faces it on that neighbour's `primary-600`, at 1.30:1 in light and 2.59:1 in dark. SC 1.4.11 measures a ring drawn outside a control against the background the control sits on, not against a neighbouring cell, so this doesn't fail it.
- `fr-gap` is the band between a filled control and its focus ring: `white` #FFFFFF in light and `black` #000000 in dark. It colours the ring's offset (`ring-offset-fr-gap`) and nothing else.
- **On a filled control, a 2px `fr-gap` band separates the ring from the fill.** Without it the ring sits close to the fill: a `primary-fill` button's `primary-600` is 1.30:1 against the ring in light and 2.59:1 in dark, and its hover fill, `primary-700`, is the light ring's own colour (a button can have keyboard focus and be hovered at once). So a focused filled control draws a 2px ring outside a 2px band, reaching 4px out (`ring-2 ring-offset-2 ring-offset-fr-gap` behind its focus variant, and behind the state that fills it where a state does): `primary-fill` and `danger-fill` buttons, which their variant fills, the large search bar's submit button among them; and, while checked or selected, checkboxes (indeterminate too), radios, the radio in a data table's selection column, the Switch's track, and the calendar's selected day, range start and end, and selected month and year. `danger-fill`'s ring stays `fr-primary`. Every other ring is 3px with no band.
- **The band contrasts at least 3:1 with every fill it touches, at rest and hovered,** so the ring reads as separate from the fill. That is the library's own bar: SC 1.4.11 asks a ring drawn outside a control to contrast with the surface around the control, as the bullet above shows, not with the control. White in light: `primary-600` 5.17:1, `primary-700` 6.70:1, `danger-600` 4.83:1, `danger-700` 6.47:1. Black in dark: `primary-600` 4.06:1, `primary-700` 3.13:1, `danger-600` 4.35:1, `danger-700` 3.25:1. The ring is 6.70:1 against the band in light and 10.51:1 in dark. Around the control the band shows only off the page: in light it is the page's white, 1.10:1 on `bg-washed`; in dark it is 1.19:1 against the page (`gray-900`) and 1.25:1 on `bg-dialog`.

### Dark theme

The dark theme redefines every semantic token. This table is generated from `light.css` and `dark.css`; alpha is shown as a percentage and as 8-digit hex.

| Token                  | Light                             | Dark                              |
| ---------------------- | --------------------------------- | --------------------------------- |
| `bg-white`             | `white` #FFFFFF                   | `gray-900` #18181B                |
| `bg-white-hover`       | `gray-50` #FAFAFA                 | `gray-800` #27272A                |
| `bg-white-disabled`    | `gray-100` @ 40% (`#F4F4F566`)    | `gray-800` @ 40% (`#27272A66`)    |
| `bg-washed`            | `gray-100` #F4F4F5                | `gray-850` #1D1D21                |
| `bg-washed-active`     | `gray-100` #F4F4F5                | `gray-800` #27272A                |
| `bg-contrast`          | `white` #FFFFFF                   | `gray-930` #161619                |
| `bg-dialog`            | `white` #FFFFFF                   | `gray-850` #1D1D21                |
| `bg-dialog-active`     | `white` #FFFFFF                   | `gray-800` #27272A                |
| `bg-black-950`         | `gray-950` #09090B                | `white` #FFFFFF                   |
| `bg-black-900`         | `gray-900` #18181B                | `white` #FFFFFF                   |
| `bg-black-800`         | `gray-800` #27272A                | `gray-200` #E4E4E7                |
| `bg-black-700`         | `gray-700` #3F3F46                | `gray-300` #D4D4D8                |
| `bg-black-600`         | `gray-600` #52525B                | `gray-400` #A1A1AA                |
| `bg-black-500`         | `gray-500` #6B6B74                | `gray-500` #6B6B74                |
| `bg-black-400`         | `gray-400` #A1A1AA                | `gray-600` #52525B                |
| `bg-black-300`         | `gray-300` #D4D4D8                | `gray-700` #3F3F46                |
| `bg-black-200`         | `gray-200` #E4E4E7                | `gray-800` #27272A                |
| `bg-black-100`         | `gray-100` #F4F4F5                | `gray-900` #18181B                |
| `bg-black-50`          | `gray-50` #FAFAFA                 | `gray-950` #09090B                |
| `bg-black-disabled`    | `gray-900` @ 40% (`#18181B66`)    | `white` @ 40% (`#FFFFFF66`)       |
| `bg-gray-50`           | `gray-50` #FAFAFA                 | `gray-930` #161619                |
| `bg-primary-50`        | `primary-50` #EFF6FF              | `primary-950` #172554             |
| `bg-primary-100`       | `primary-100` #DBEAFE             | `primary-900` #1E3A8A             |
| `bg-primary-200`       | `primary-200` #C2D5FF             | `primary-800` #1E40AF             |
| `bg-primary-300`       | `primary-300` #96B7FF             | `primary-700` #1D4ED8             |
| `bg-primary-400`       | `primary-400` #6394FF             | `primary-600` #2563EB             |
| `bg-primary-500`       | `primary-500` #3A75F6             | `primary-500` #3A75F6             |
| `bg-primary-600`       | `primary-600` #2563EB             | `primary-400` #6394FF             |
| `bg-primary-700`       | `primary-700` #1D4ED8             | `primary-300` #96B7FF             |
| `bg-primary-800`       | `primary-800` #1E40AF             | `primary-200` #C2D5FF             |
| `bg-primary-900`       | `primary-900` #1E3A8A             | `primary-100` #DBEAFE             |
| `bg-primary-950`       | `primary-950` #172554             | `primary-50` #EFF6FF              |
| `bg-primary-disabled`  | `primary-200` #C2D5FF             | `primary-950` #172554             |
| `bg-danger-50`         | `danger-50` #FEF2F2               | `danger-950` #450A0A              |
| `bg-danger-100`        | `danger-100` #FEE2E2              | `danger-900` #7F1D1D              |
| `bg-danger-200`        | `danger-200` #FECACA              | `danger-800` #991B1B              |
| `bg-danger-300`        | `danger-300` #FCA5A5              | `danger-700` #B91C1C              |
| `bg-danger-400`        | `danger-400` #F87171              | `danger-600` #DC2626              |
| `bg-danger-500`        | `danger-500` #EF4444              | `danger-500` #EF4444              |
| `bg-danger-600`        | `danger-600` #DC2626              | `danger-400` #F87171              |
| `bg-danger-700`        | `danger-700` #B91C1C              | `danger-300` #FCA5A5              |
| `bg-danger-800`        | `danger-800` #991B1B              | `danger-200` #FECACA              |
| `bg-danger-900`        | `danger-900` #7F1D1D              | `danger-100` #FEE2E2              |
| `bg-danger-950`        | `danger-950` #450A0A              | `danger-50` #FEF2F2               |
| `bg-danger-disabled`   | `danger-200` #FECACA              | `danger-950` #450A0A              |
| `bg-success-50`        | `success-50` #F0FDF4              | `success-950` #052E16             |
| `bg-success-100`       | `success-100` #DCFCE7             | `success-900` #14532D             |
| `bg-success-200`       | `success-200` #BBF7D0             | `success-800` #166534             |
| `bg-success-300`       | `success-300` #83DAA3             | `success-700` #15803D             |
| `bg-success-400`       | `success-400` #4ADE80             | `success-600` #16A34A             |
| `bg-success-500`       | `success-500` #22C55E             | `success-500` #22C55E             |
| `bg-success-600`       | `success-600` #16A34A             | `success-400` #4ADE80             |
| `bg-success-700`       | `success-700` #15803D             | `success-300` #83DAA3             |
| `bg-success-800`       | `success-800` #166534             | `success-200` #BBF7D0             |
| `bg-success-900`       | `success-900` #14532D             | `success-100` #DCFCE7             |
| `bg-success-950`       | `success-950` #052E16             | `success-50` #F0FDF4              |
| `bg-success-disabled`  | `success-200` #BBF7D0             | `success-950` #052E16             |
| `bg-warning-50`        | `warning-50` #FEFCE8              | `warning-950` #422006             |
| `bg-warning-100`       | `warning-100` #FEF9C3             | `warning-900` #713F12             |
| `bg-warning-200`       | `warning-200` #FEF08A             | `warning-800` #854D0E             |
| `bg-warning-300`       | `warning-300` #FDE047             | `warning-700` #A16207             |
| `bg-warning-400`       | `warning-400` #FACC15             | `warning-600` #CA8A04             |
| `bg-warning-500`       | `warning-500` #EAB308             | `warning-500` #EAB308             |
| `bg-warning-600`       | `warning-600` #CA8A04             | `warning-400` #FACC15             |
| `bg-warning-700`       | `warning-700` #A16207             | `warning-300` #FDE047             |
| `bg-warning-800`       | `warning-800` #854D0E             | `warning-200` #FEF08A             |
| `bg-warning-900`       | `warning-900` #713F12             | `warning-100` #FEF9C3             |
| `bg-warning-950`       | `warning-950` #422006             | `warning-50` #FEFCE8              |
| `bg-warning-disabled`  | `warning-200` #FEF08A             | `warning-950` #422006             |
| `txt-white`            | `white` #FFFFFF                   | `gray-900` #18181B                |
| `txt-white-disabled`   | `white` @ 40% (`#FFFFFF66`)       | `gray-900` @ 40% (`#18181B66`)    |
| `txt-black-900`        | `gray-900` #18181B                | `white` #FFFFFF                   |
| `txt-black-700`        | `gray-700` #3F3F46                | `gray-300` #D4D4D8                |
| `txt-black-500`        | `gray-500` #6B6B74                | `gray-400` #A1A1AA                |
| `txt-black-disabled`   | `gray-600` @ 40% (`#52525B66`)    | `gray-400` @ 40% (`#A1A1AA66`)    |
| `txt-primary`          | `primary-600` #2563EB             | `primary-400` #6394FF             |
| `txt-primary-disabled` | `primary-600` @ 40% (`#2563EB66`) | `primary-400` @ 40% (`#6394FF66`) |
| `txt-danger`           | `danger-700` #B91C1C              | `danger-400` #F87171              |
| `txt-danger-disabled`  | `danger-600` @ 40% (`#DC262666`)  | `danger-400` @ 40% (`#F8717166`)  |
| `txt-success`          | `success-700` #15803D             | `success-500` #22C55E             |
| `txt-success-disabled` | `success-700` @ 40% (`#15803D66`) | `success-500` @ 40% (`#22C55E66`) |
| `txt-warning`          | `warning-700` #A16207             | `warning-500` #EAB308             |
| `txt-warning-disabled` | `warning-700` @ 40% (`#A1620766`) | `warning-500` @ 40% (`#EAB30866`) |
| `otl-divider`          | `gray-100` #F4F4F5                | `gray-850` #1D1D21                |
| `otl-gray-200`         | `gray-200` #E4E4E7                | `gray-800` #27272A                |
| `otl-gray-300`         | `gray-300` #D4D4D8                | `gray-700` #3F3F46                |
| `otl-primary-disabled` | `primary-200` @ 40% (`#C2D5FF66`) | `primary-800` @ 40% (`#1E40AF66`) |
| `otl-primary-200`      | `primary-200` #C2D5FF             | `primary-800` #1E40AF             |
| `otl-primary-300`      | `primary-300` #96B7FF             | `primary-700` #1D4ED8             |
| `otl-danger-disabled`  | `danger-200` @ 40% (`#FECACA66`)  | `danger-800` @ 40% (`#991B1B66`)  |
| `otl-danger-200`       | `danger-200` #FECACA              | `danger-800` #991B1B              |
| `otl-danger-300`       | `danger-300` #FCA5A5              | `danger-700` #B91C1C              |
| `otl-success-disabled` | `success-200` @ 40% (`#BBF7D066`) | `success-800` @ 40% (`#16653466`) |
| `otl-success-200`      | `success-200` #BBF7D0             | `success-800` #166534             |
| `otl-success-300`      | `success-300` #83DAA3             | `success-700` #15803D             |
| `otl-warning-disabled` | `warning-200` @ 40% (`#FEF08A66`) | `warning-800` @ 40% (`#854D0E66`) |
| `otl-warning-200`      | `warning-200` #FEF08A             | `warning-800` #854D0E             |
| `otl-warning-300`      | `warning-300` #FDE047             | `warning-700` #A16207             |
| `fr-primary`           | `primary-700` #1D4ED8             | `primary-300` #96B7FF             |
| `fr-danger`            | `danger-700` #B91C1C              | `danger-300` #FCA5A5              |
| `fr-gap`               | `white` #FFFFFF                   | `black` #000000                   |

## Typography

- **Families.** `font-body` is Inter and `font-heading` is Poppins, each followed by Tailwind 3's sans stack (`ui-sans-serif, system-ui, sans-serif` and the emoji fonts), which the preset keeps. `font-mono` is the system's own monospace fonts (`ui-monospace, SFMono-Regular, Menlo` and so on), so there is nothing to load for it. Both Inter (variable 100–900) and Poppins (400, 500, 600) load from Google Fonts in the precompiled `full.css` (`input.tailwind.css`); with the Tailwind import, load them yourself, as in the stylesheet at the top of this file. Inter is the page's font under either entry: the preset puts it first in `font-sans`, Tailwind's default, and a `--font-sans` in an app's own `@theme` replaces it there. `font-body` is always Inter. The guideline says Poppins is for page headers and section titles, and Inter for everything else, so the preset's base layer sets `<h1>` to `<h6>` in `font-heading`; `font-body` on one puts it back in Inter. The library's own titles, such as a dialog's or an accordion's, are Inter, as the guideline draws them. Add `font-heading` to a page title that isn't a heading element.
- **Scale.** `typography:` copies the preset's `--text-*` theme variables exactly: eight heading sizes, eleven body sizes and the seven of the Rich Text Format scale, each a font size and line height, under the same names as the classes (`{typography.body-sm}` is `text-body-sm`). The bare `text` class (a utility the preset defines) equals `body-sm`, 14/20. The tokens carry no family or weight: MYDS sets those with separate classes.
- **Which size where.** `heading-md` (36/44) is `<h1>`, `heading-sm` is `<h2>`, `heading-xs` is `<h3>`, `heading-2xs` is `<h4>`, `heading-3xs` is `<h5>` and `heading-4xs` is `<h6>`. `heading-xl` and `heading-lg` are display sizes. Only Input OTP uses a `heading-*` size, `heading-md`, for its digits. Components use `body-sm` for small controls, `body-md` for medium and `body-lg` for large, and `body-lg` also sets the dialog title.
- **Long-form text.** Put `rich-text` on the element around an article, or around what a rich text editor saved. It sets the guideline's Rich Text Format scale on the elements inside, all in Inter: `<h1>` is `{typography.rich-h1}` (30/38) down to `<h6>` at `{typography.rich-h6}` (14/20), Semibold, with 12px under each, and `<p>` is `{typography.rich-p}` (16/28) with 28px under it. List items are 6px apart, links are `txt-primary` and underlined, and a `<blockquote>` has a 4px `otl-gray-300` bar. Nothing follows the last block. Its selectors have no specificity, so any class on an element inside wins. An article's `<h1>` is smaller than a page's.
- **Spacing in body text.** At every body size, the guideline puts 6px between a list's items (`space-y-1.5`) and 12px between paragraphs (`space-y-3`).
- **Weights.** Regular 400, Medium 500 and Semibold 600 (`font-normal`, `font-medium`, `font-semibold`). Controls, tags, breadcrumbs and menu items are Medium; titles are Semibold. Component entries carry the weight as a `fontWeight` number next to `typography`.
- **Off-scale sizes in the library.** Some components name Tailwind's `text-sm` and `text-base`, which render exactly `body-sm` and `body-md`, so the entry references those. Only two line heights are off the scale, both on purpose (see Known Gaps): a Navbar's two-line agency name, 12/14, and a table cell, 14/33.11. The table cell's entry carries a literal `"size/line-height"` value, and each component's prose flags its own. New UI uses the MYDS scale.

## Layout

### Grid and breakpoints

MYDS lays pages out on the **12-8-4 grid**: 12 columns on desktop, 8 on tablet, 4 on mobile. The gutter and page edge are 24px on desktop and tablet and 18px on mobile, and content stops at 1280px.

The preset names the guideline's tiers. They sit at two of Tailwind's own breakpoints, which all stay in effect (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536), so `tablet:` is `md:` and `desktop:` is `lg:`. The library's components use Tailwind's names.

| Tier    | Width      | From here up | This tier and below |
| ------- | ---------- | ------------ | ------------------- |
| Mobile  | ≤ 767px    | none         | `max-tablet:`       |
| Tablet  | 768–1023px | `tablet:`    | `max-desktop:`      |
| Desktop | ≥ 1024px   | `desktop:`   | —                   |

`page-container` centres the page's content at up to 1280px, its edges included, and `page-grid` lays it out in the tier's columns and gaps:

```html
<main class="page-container">
  <div class="page-grid">
    <h1 class="tablet:col-span-8 desktop:col-span-3 col-span-4">…</h1>
    <div class="tablet:col-span-8 desktop:col-span-9 col-span-4">…</div>
  </div>
</main>
```

The guideline's three container widths are classes: `max-w-content` (1280px), `max-w-article` (640px) for long-form text, and `max-w-media` (740px) for an article's images and interactive charts. The breakpoints and widths are defaults, so the same name in an app's own `@theme` replaces one.

### Spacing

`spacing:` uses Tailwind's step names, so `{spacing.4.5}` is the `4.5` in `px-4.5`. The scale is Tailwind's 4px scale. Tailwind multiplies the 4px by the step number, so the two steps MYDS needs beyond the common ones, `4.5` (18px, the mobile gutter) and `10.5` (42px, the alert-dialog icon), need no token.

The guideline's ten steps (4, 8, 12, 16, 20, 24, 32, 40, 48 and 64px) are the layout rhythm. It uses 8px between buttons in a group and between a field and its label, 24px between sub-sections and cards, and 32px between main sections. The half steps (2, 6, 10, 14 and 18px) are for component internals such as button and tag padding.

### Page frame

The page-level components form a fixed frame around every page, in this order: CookieBanner (while it's shown) → SkipLink → Masthead → Navbar … content … Footer. Their responsive behaviour as built:

- **Masthead** switches from a stacked to a two-column explainer at `sm:` (640), and widens its padding from 18px to 24px at `md:`.
- **Navbar** is 56px tall below `md:` and 64px from `md:` up. Its menu collapses into a mobile menu below `xl:` (1280), with a black @ 50% overlay.
- **Footer** stacks SiteInfo and each link group full width below `lg:`, with a group's links in 2 columns, then 4 from `md:`. From `lg:` it is a 12-column grid capped at 1280px: SiteInfo takes columns 1–3 and each group 2 columns, its links in a single column.
- **AnnounceBar** keeps an 18px side margin below `md:` and 24px from `md:` up.
- **CookieBanner** is fixed to the bottom of the window. Below `md:` it stretches across the window, 18px from its left, right and bottom edges, with 18px padding. From `md:` up it is 500px wide in the bottom-left corner, 24px from the left and bottom edges, with 24px padding. The toasts sit in the bottom-right corner: from `lg:` up the two don't overlap, and below `lg:` the toasts stack above the banner while it's shown. Its action row stacks below `sm:`. It is at most the window's height less its bottom gap and 100px (6.25rem) at the top, where the closed Masthead and the Navbar stack in front of it, and its content scrolls inside it beyond that. In a window under about 250px tall, as at high zoom, it can still be 128px (8rem) tall. An expanded Masthead moves the Navbar down, so in a short window the Navbar can cover the top of the banner until the visitor scrolls or closes the Masthead.

## Elevation & Depth

MYDS is mostly flat. Depth comes from borders (`otl-gray-200`) and recessed `bg-washed` surfaces first, and from shadow only for things that sit above the page. There are four levels. "No shadow" is the default, and the other three are classes:

| Level        | Class                 | Value                                                                  | Used by                                                                                                                                            |
| ------------ | --------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| None         | (no class)            | —                                                                      | Cards, callouts, accordion, tables                                                                                                                 |
| Button       | `shadow-button`       | `0px 1px 3px 0px rgba(0,0,0,0.07)`                                     | Outline and fill buttons, select trigger (outline), inputs such as date field, search bar and pill, checkbox, radio, WYSIWYG editor, Panel, Navbar |
| Card         | `shadow-card`         | `0px 2px 6px 0px rgba(0,0,0,0.05), 0px 6px 24px 0px rgba(0,0,0,0.05)`  | Toast, CookieBanner, dialog, alert dialog                                                                                                          |
| Context menu | `shadow-context-menu` | `0px 2px 6px 0px rgba(0,0,0,0.05), 0px 12px 50px 0px rgba(0,0,0,0.10)` | Dropdown, select content, tooltip, popover, Navbar dropdown and mobile menu, search results, SkipLink when focused                                 |

- The shadows are pure black at a fixed alpha and **don't change in the dark theme**.
- The preset **replaces** all four of Tailwind's shadow scales (`--shadow-*`, `--inset-shadow-*`, `--drop-shadow-*` and `--text-shadow-*`), so their steps generate nothing: `shadow-2xs` … `shadow-2xl`, bare `shadow`, `shadow-inner`, `inset-shadow-2xs` … `inset-shadow-sm`, bare `drop-shadow`, `drop-shadow-xs` … `drop-shadow-2xl` and `text-shadow-2xs` … `text-shadow-lg`. `shadow-none`, `drop-shadow-none` and `text-shadow-none` are Tailwind's and remove a shadow.
- Overlays behind modal surfaces are black @ 50% (`#00000080`) in both themes: the dialog overlay and the Navbar's mobile-menu overlay.
- **Layers**, from the bottom (ADR-0021): the page; CookieBanner (`z-30`); the Navbar, and the lists, menus, popovers and tooltips that open over the page (`z-50`); SkipLink (`z-[99]`); a dialog's overlay (`z-[900]`); the dialog, and what opens from inside it (`z-[1000]`), where the last to open is on top; toasts (`z-[1100]`). Keep your own layers under `z-[900]`, or a dialog won't cover them.

## Shapes

`rounded:` is the preset's radius scale. Bare `rounded` is `md` (8px).

| Token  | Value  | Where the guideline uses it      | Where the library uses it                                                                                            |
| ------ | ------ | -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `xs`   | 4px    | Context-menu item                | Small checkbox, dropdown and select items, Navbar dropdown items                                                     |
| `sm`   | 6px    | Small button                     | Small button, a calendar's days, tag (default mode), pill, tooltip, small search bar, Masthead trigger from `xl:` up |
| `md`   | 8px    | Button, CTA, context menu        | Medium and large buttons, inputs, select, dropdown, callout, toast, tabs, skeleton (`block`)                         |
| `lg`   | 12px   | Content card                     | Dialog, CookieBanner, the WYSIWYG editor's link pop-up                                                               |
| `xl`   | 14px   | Context menu with a search field | Combobox panel                                                                                                       |
| `full` | 9999px | —                                | Tag (pill mode), toggle, radio, large search bar, counters, pill tabs, skeleton (`line`, `circle`), progress bar     |

- Checkbox medium and large use an off-scale 5px.
- The large search bar's results panel rounds only its bottom corners, with Tailwind's `rounded-b-2xl` (16px, off-scale). The small and medium panels use `rounded-b-sm` and `rounded-b-md`.

## Motion

Motion in MYDS is short and functional: the guideline says it should guide, not distract, and that every motion needs a purpose.

- **Motion tokens.** The guideline names motion `[type].[duration]`. Each is a class, `motion-[type]-[duration]`, which sets the duration and easing for the `transition-*` or `animate-in` class beside it: `easeoutback.medium` is `motion-easeoutback-medium`. The types are `linear`, `easeout` and `easeoutback`, and the durations `short`, `medium` and `long`, or a number of milliseconds, as in `motion-linear-3000`. `motion-instant` is the guideline's `instant`, no transition. The front matter's `motion:` gives those with a named duration.
- **Durations.** `duration-short` (200ms), `duration-medium` (400ms) and `duration-long` (600ms) are the guideline's durations alone. Tailwind takes any number of milliseconds, and Masthead uses `duration-500`.
- **Easing.** The preset defines the guideline's `ease-easeout`, cubic-bezier(0,0,0.58,1), and `ease-easeoutback`, cubic-bezier(0.4,1.4,0.2,1), which goes a little past its end and settles back; Tailwind's `ease-linear` is the guideline's `linear`. Toast slides with `ease-easeoutback`, and Details' chevron turns with `motion-easeoutback-medium`. The accordion chevron uses Tailwind's `ease-in-out`; the `-slide-` animations below carry the CSS `ease-out` keyword in their own definitions.
- **Named animations**, which you reuse rather than write your own. The front matter's `motion:` gives the duration and easing of those the preset defines, too, each under its class name without `animate-`. A component entry can't reference one:

  | Class                                     | Keyframes                                       | Timing                                                                  |
  | ----------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------- |
  | `animate-slide-up` / `animate-slide-down` | translate Y from ±100% to 0                     | 200ms ease-out                                                          |
  | `animate-accordion-slide-down` / `-up`    | height 0 ↔ `--radix-accordion-content-height`   | 200ms ease-out                                                          |
  | `animate-collapsible-slide-down` / `-up`  | height 0 ↔ `--radix-collapsible-content-height` | 200ms ease-out                                                          |
  | `animate-shimmer`                         | background-position 0% → 200%                   | 1200ms linear, infinite (Skeleton)                                      |
  | `animate-progress`                        | translate X −100% → 250%                        | 1500ms linear, infinite (Progress bar's segment, 40% of the track)      |
  | `animate-expire`                          | width 100% → 0%                                 | 5s linear (toast progress bar; the toast sets the real duration inline) |
  | `animate-caret-blink`                     | opacity 1 → 0 → 1                               | 1.25s ease-out, infinite (Input OTP's caret)                            |

  `animate-caret-blink` comes from `tw-animate-css`. It also defines `animate-accordion-down`/`-up` and `animate-collapsible-down`/`-up`, which the preset removes, so they generate nothing; use the `-slide-` names above.

- **Enter and exit.** `tw-animate-css`, which the preset imports, supplies `animate-in`/`animate-out`, `fade-in-0`/`fade-out-0`, `zoom-in-95`/`zoom-out-95` and `slide-in-from-*`. Dropdown, select content and popover open and close with fade + zoom-95 + an 8px slide from the trigger side. The dialog fades and zooms from 95% while rising 2% of its height into the centre (`slide-in-from-bottom-[2%]`, reversed on close) over 200ms, and its overlay fades. Toast slides up its own height into place, and back down as it closes, both over 400ms with `ease-easeoutback`; one swiped away goes on to the right. Tooltip fades in over 200ms; the preset's `origin-tooltip-origin` sets its transform origin to the one Radix computes.
- **Press.** Buttons move down by half a pixel while pressed (`active:translate-y-[0.5px]`).
- **Reduced motion.** Under `prefers-reduced-motion`, Skeleton, Progress bar, the Masthead panel and Input OTP's caret stop animating (`motion-reduce:animate-none`), Navbar's menu links and dropdown chevron, Details' chevron and Progress bar's fill drop their transitions (`motion-reduce:transition-none`), and in-page links jump instead of scrolling smoothly. Every other animation still runs.
- **Scrolling.** Both entries set `scroll-padding-top: 65px` on `html`, so an in-page link's target, the SkipLink's included, lands just below the 64px sticky Navbar. The padding doesn't change with the breakpoint: below `md:` the Navbar is 56px, so targets land 9px lower than they need to. The page scrolls there smoothly (`scroll-behavior: smooth`) only under `prefers-reduced-motion: no-preference`; under `reduce`, it jumps. An app without the MYDS Navbar, or whose headings carry their own scroll margin, sets `html { scroll-padding-top: 0 }` or, with the Tailwind import, puts `scroll-pt-0` on `<html>`. While CookieBanner is shown, it also sets an inline `scroll-padding-bottom` on `<html>`, so what scrolls into view from below stops above the banner (see [Page-level](#page-level)).

## Iconography

- **Source.** Import `<Name>Icon` components from `@amerfathullah/myds-react/icon` (218 icons). National marks aren't icons, and the entry has none. Only an official service may show one: the Masthead already shows the flag, and an official service that shows the Jata Negara supplies the image itself, through the Navbar or Footer logo slot. The guideline's National marks page gives the rules: who may show one, where it goes, and not to recolour, stretch, crop or animate it, or use it as an icon or decoration.
- **Drawing.** Generic, WYSIWYG and social icons are drawn on a 20×20 viewBox in `currentColor` (a stroke for outline icons, a fill for `-fill` icons, text-formatting glyphs and logos), so you colour them with a `txt-*` token. The legacy marks also take `currentColor`, both the full-size set (32×32) and the 24×24 `Mini…` set. An icon is a glyph, so a text token is on-role. These keep fixed colours: the `*-media` file icons (50×50), Google's four-colour logo, the badges on `PdfIcon`, `WordIcon` and `ExcelIcon`, and the white tick in `CheckCircleFillIcon`, which Select and Combobox draw in `txt-white`. The stroke is 1.5px (`stroke-[1.5px]` on button, dropdown, dialog and tab icons); checkbox ticks are 1.5px small and 2px at medium and large.
- **Ids.** An icon with a clip path, mask or gradient, such as `FacebookIcon`, `SunIcon` or a `…MediaIcon`, gives each copy its own ids for them from React's `useId()`, so hiding one copy, with `invisible`, `hidden` or a closed `<details>`, never changes how another draws. Icons render no other ids, so they never repeat an id on a page or take one of yours, such as `Vector`. Don't rely on the ids' format, or select an icon by id. A page that hydrates several React roots should give each its own `identifierPrefix`.
- **Size comes from the host component.** Button icons are 16/20/24px. Tab icons are 16/20, input icons 18/20/24, date- and time-field icons 16/18/20, and select icons 16/20/20. The spinner is 16/20/24, callout and toast icons are 20px, and the alert-dialog icon is 42px.
- **Sets.** The outline set has a few filled counterparts (`-fill`, and `document-filled`). There are also WYSIWYG glyphs (bold, italic, underline, alignment, lists …), social logos (Facebook, Instagram, X as `TwitterXIcon`, TikTok, YouTube, LinkedIn, Telegram, WhatsApp, GitHub, Figma, Google, RSS), media file icons (`PDFMediaIcon`, `WordMediaIcon`, `ExcelMediaIcon`, `PowerpointMediaIcon`) and 59 legacy icons: 29 full-size agency marks and 30 24px `Mini…` icons. Their files are named `legacy-*`, but the components drop the prefix: `PolicePDRMIcon`, `MiniPolicePDRMIcon`. Every other name follows its file (`chevron-down` is `ChevronDownIcon`), except `PDFMediaIcon` and `RSSIcon`.

## Components

Front-matter keys follow the code: `<component>-<variant>` in the library's own variant names, with `-<state>` for a state that has its own colour token. States use the suffixes `-hover`, `-disabled`, `-checked`, `-active` (selected or current), `-completed` and `-invalid`. A sub-part with different colours from its parent gets `<component>-<part>`. Sizes are a separate axis: a variant entry carries the default size's geometry, and `<component>-size-<small|medium|large>` entries carry only the geometry that changes.

Rules that hold across every component:

- **No `backgroundColor` means no fill.** The element inherits the surface behind it (ghost buttons, links, tab triggers, select ghost).
- **Focus** is a 3px ring in `fr-primary` on the library's focusable controls, danger variants included. A filled control draws a 2px ring outside a 2px `fr-gap` band, which separates the ring from the fill, reaching 4px out: `primary-fill` and `danger-fill` buttons, at rest and hovered, the large search bar's submit button among them; and, while checked or selected, checkboxes (indeterminate too), radios, the radio in a data table's selection column, the Switch's track, and the calendar's selected day, range start and end, and selected month and year. They add `ring-2 ring-offset-2 ring-offset-fr-gap` behind their own focus variant, and behind the state that fills them where a state does, so the band shows only while the control has keyboard focus and is filled (see Focus ring under Colors). Most controls draw it only on keyboard focus (`focus-visible:ring-3 focus-visible:ring-fr-primary`), so a mouse click or a touch tap shows none: Button and the composites built on it, such as Pagination and the calendar, Checkbox, the Select trigger, the tabs' triggers, the Masthead trigger and the CookieBanner close cross among them, and the Switch's track, on its checkbox's keyboard focus (`peer-focus-visible:`). Focus a script moves, such as a dialog's autofocus, shows the ring unless the last focus came from the mouse. When a select's list or a dropdown menu closes, focus returns to its trigger, which shows the ring only after a key closed it, or if it already showed the ring when it opened: a click, a tap or a press-drag-release that closes it leaves none, on a Button used as a `DropdownTrigger` too. A click or a tap outside that closes one does nothing else, whatever is under it, except outside a dropdown with `modal={false}`. The controls you type into draw it on any focus, a click included: Input and Textarea on `focus:` (`focus:ring-3 focus:ring-fr-primary`), the date and time fields on `focus-within:`, and the search bar, the active Input OTP slot, the WYSIWYG editor and a Combobox's search field while the text in them has focus. The SkipLink draws its own on `focus:`, the variant that reveals it, so it shows its ring whenever it shows. A table cell, the toast viewport, the CookieBanner's section (on keyboard focus only), the Masthead trigger and a highlighted dropdown, select or search bar item draw it inset. Some elements draw the ring for their control because they are its visible box: the date and time fields' wrappers, the search bar's input container, the Combobox's search field, the WYSIWYG editor, the active Input OTP slot, the radio wrapper in a data table's selection column, and the Switch's track, for its visually hidden checkbox. An accordion item draws it for its own trigger, because the item's `overflow-hidden` would clip a ring on the trigger. A box that clips its overflow leaves room for the ring of a control at its edge: the calendar's year view keeps 4px clear on each side of its grid (`-mx-1 px-1`) and above and below a year the keyboard scrolls to (`scroll-my-1`), and below `xl:` the Navbar dropdown's items end where the top-level items do, 12px inside the mobile list's scrolling edge. A data table's cells have no left padding, so a column whose cells start with a link, button or other focusable control takes a 4px inset, `meta: { className: { cell: "pl-1", header: "pl-1" } }`, in the first column, in a collapsed widenable column and after a left-pinned column; a right-pinned column's `pl-2` already leaves room. A focused control is lifted above neighbours that could paint over its ring, or its outline under forced colours, where they touch it: an accordion item and the active Input OTP slot, the calendar's days, months and years (`focus:relative focus:z-10`), an InputAddon while anything in it has focus, such as a Button passed through `asChild` (`focus-within:relative focus-within:z-10`), and the Navbar dropdown's trigger in the mobile menu (`focus:relative`, with the dropdown's item positioned only from `xl:` up, where the desktop panel needs it). The Calendar and the Input are `isolate`, so the lift stays inside them and doesn't paint over a page's sticky header or a pinned column. Search bars, the active Input OTP slot, a Combobox's search field, and valid inputs, textareas, date fields, time fields and WYSIWYG editors also switch their border to `otl-primary-300`. An invalid input, textarea, date field, time field, WYSIWYG editor or Input OTP slot keeps its `bg-danger-600` border and shows an `fr-danger` ring instead. Under forced colours, where box-shadows don't render, focus shows a 2px outline instead, which Tailwind's `outline-hidden` draws there; the accordion item, the active Input OTP slot and the Switch's track draw it for their control. Every control draws it only while focused, because its `outline-hidden` sits behind a Tailwind focus variant: `focus:` or `focus-visible:` on the control itself, `peer-focus-visible:` on the Switch's track and `has-[…:focus-visible]:` on the accordion item. The active Input OTP slot's applies only in its active state, which holds only while its input has focus. Other elements that can't take focus have none. Inside an open dropdown or select, the focused item, the one the arrow keys or the pointer move to, shows its highlight, a fill and, except on a `danger` dropdown item, `txt-black-900` text, with a 3px inset ring on it: `fr-primary`, or `fr-danger` on a `danger` dropdown item. The pointer moves focus too, so a hovered item shows the ring. Under forced colours, which remove the fill, it shows the outline instead. A search bar's highlighted result draws the same 3px inset `fr-primary` ring, on its `bg-washed` fill, whether the keys or the pointer moved it there, but DOM focus stays in the search bar's input, so under forced colours, which drop the ring and the fill, it looks like the other results. Headless triggers such as `DropdownTrigger` add no classes, so give the element you pass them the ring. The ring is written directly in 30 of the 52 component files; Pagination, the date pickers and other composites get it from Button. Focus has no entries of its own.
- **Press** moves a button down half a pixel.
- **Disabled** controls use `cursor-not-allowed`. A disabled checkbox fades to 30% opacity. A radio fades only when checked; unchecked, it is `bg-washed` at full opacity.
- **Borders** are 1px (`borderColor`). Where a border is a primitive at an alpha, the entry has an 8-digit hex literal and the prose names the source. A border that turns transparent is `#00000000`.

### Buttons & links

- **Button** (`button-*`). The guideline's eight types map onto the code variants: Primary = `primary-fill`, Secondary = `default-outline`, Secondary Colour = `primary-outline`, Tertiary = `default-ghost`, Tertiary Colour = `primary-ghost`, Danger Primary = `danger-fill`, Danger Secondary = `danger-outline`, Danger Tertiary = `danger-ghost`. `unset` removes all variant styling. The default is `primary-fill`, size `small`, Medium weight, `rounded.sm` at small and `rounded.md` at medium and large. **The fill variants use primitives** (`primary-600`/`700`, `danger-600`/`700`, `white`), so they look the same in both themes; outline and ghost variants use semantic tokens. Fill and outline variants carry `shadow-button`. Focused, `primary-fill` and `danger-fill` draw a 2px ring outside a 2px `fr-gap` band, at rest and hovered; `danger-fill`'s ring is `fr-primary` too. Disabled outline buttons drop their border to transparent (`disabled:border-transparent`) but keep the shadow. Icon-only buttons are square with 8, 10 or 12px padding by size. `ButtonIcon` is 16, 20 or 24px by size. `ButtonCounter` is a round badge, `bg-primary-600` + `txt-white` inside most variants and inverted to white inside fill variants (`button-counter-primary-fill`, `button-counter-danger-fill`).
- **Link** (`link-primary`). `primary` colours it `txt-primary`; otherwise it inherits colour and decoration. `underline` is `always` (default), `hover` or `none`. `newTab` opens a new tab.
- **Backlink** (`backlink`). A Medium `body-sm` `txt-primary` link, underlined on hover, after a 16px arrow hidden from assistive technology. It says "Back" by default; say where it goes instead, such as "Back to all articles", in the page's language. It goes at the top of a page, over the title. Give it the address of a page rather than the browser's Back. `asChild` renders a router's link in its place.
- **Spinner** (`spinner-gray`, `spinner-white`). A conic-gradient ring that fades from transparent to `txt-black-500` or white, rotating once every 600ms. Sizes are 16, 20 and 24px (default small, gray). It has no role or accessible name, so announce the progress yourself: put visible text beside it, as in a loading button, or pass `role="status"` and an `aria-label`. `show={false}` hides it.
- **ThemeSwitch** (`theme-switch`). It needs `ThemeProvider` from `@amerfathullah/myds-react/hooks`, or a `ThemeContext.Provider` fed from another theme library; without either it throws an error. Switching puts the chosen theme's `value` on `<html>` as a class, so `dark` sets `.dark`, and saves it to `localStorage` under the provider's `storageKey` (default `theme`). On load, the provider restores the saved theme, or applies `defaultTheme` (default `light`) when nothing valid is saved: it puts that class on `<html>` and removes the other theme names, leaving other classes alone. It restores only a name in its own `themes` (default `light` and `dark`; `defaultTheme` always counts), so each `value` in a ThemeSwitch's `themes` should also be in the provider's `themes`. Otherwise choosing it still applies it, but it isn't restored on load and logs a warning. The provider applies the theme only when React mounts it, so the browser can show the page in the light theme first. `getThemeScript()` from `@amerfathullah/myds-react/utils` returns a script for `<head>` that applies the same theme before the page renders, which avoids that flash. Pass it the provider's `storageKey`, `defaultTheme` and `themes`, and regenerate a copied script whenever they change. `as="toggle"` (default) is a small icon-only `default-ghost` button with a 16px `txt-black-900` sun or moon icon, named by the current theme's `label`. While the provider's theme isn't one of the switch's `themes`, such as System chosen in another switch, the toggle shows a monitor icon (`DesktopIcon`, styled the same) instead and is named by `toggleLabel` (default "Theme"; announced, not shown). Set it in the page's language, e.g. `toggleLabel="Tema"`. A click then switches to the first of its `themes`, even in a switch that lists only one. `as="select"` is a small `outline` Select, with that trigger's `bg-black-500` border, whose trigger is named by `selectLabel` (default "Theme"; announced, not shown). Set it in the page's language, e.g. `selectLabel="Tema"`. Under a theme it doesn't list, its value shows the monitor icon alone, with no text. In both forms the icon is hidden from assistive technology (`aria-hidden`), one passed in `themes` too, unless it isn't an element, such as an emoji. `themes` replaces the Light/Dark list and its labels, and `onChange` receives the new value.

### Form inputs

- **Input** (`input-*`), from the guideline's Text Input. Sizes are `body-sm`/`md`/`lg` (default small), for its addons' text too. The border (`bg-black-500`, an off-label pairing) sits on the wrapper, 5.28:1 against the page in light and 3.36:1 in dark (see Known Gaps), and prepend and append addons join it with dividers of its colour. Disabled, both are `otl-gray-200`. These addons approximate the guideline's number field with a leading dropdown, field with leading uneditable text, and field with a trailing button. Left and right icons (InputIcon) are 18/20/24px. InputIcon's `position` is `left` or `right`, and defaults to `left`. Input pads the field 40px (`pl-10`/`pr-10`) on the side of each InputIcon among its children, whether passed directly, in a Fragment or from your own component, so the text clears the icon: InputIcon marks the element it renders with its side (`data-input-icon`), and the field takes the padding from a later sibling with that mark. `invalid` sets the input's `aria-invalid`, and the error styling follows `aria-invalid="true"`, so an `aria-invalid` you pass yourself, as form libraries do, overrides `invalid`. An invalid input has a `bg-danger-600` border, which it keeps when focused, and shows a 3px `fr-danger` ring only while focused. In light that border differs from a valid one's by hue alone (1.09:1 between them), so show an error message too, on every field. Only the editable field turns red: at rest its red line covers the wrapper's border, and the dividers beside it are red, and the border around the addons stays `bg-black-500`; addons and icons keep their colours, as the guideline highlights only the field with editable text. So `input-invalid`'s `borderColor` is the editable field's, while `input`'s is the wrapper's. It has no default name, and a placeholder isn't a label. Name it with a Label's `htmlFor` and the matching `id`, which reaches the `<input>`, not the wrapper. Don't wrap it in a Label, which puts Input's `<div>`s inside a `<label>`. Where no visible label names it, use `aria-label` in the page's language, e.g. `aria-label="Alamat e-mel"`, or `aria-labelledby`. Either replaces a Label's text.
- **Textarea** (`TextArea`, `textarea-*`). Minimum heights are 100, 120 and 150px by size (default medium). It has no resize handle. `invalid` works as on Input: it sets the textarea's `aria-invalid`, which the error styling follows, so an `aria-invalid` you pass yourself overrides it. Its border is as Input's: `bg-black-500`, or `otl-gray-200` when disabled. An invalid textarea has a `bg-danger-600` border, which it keeps when focused, and shows a 3px `fr-danger` ring only while focused. Like Input, it has no default name: name it with a Label's `htmlFor` and the matching `id`, or with `aria-label` or `aria-labelledby`.
- **Label** (`label-*`). Sizes `body-sm`/`md`/`lg` (default medium). `disabled` sets the label's `data-disabled`, and the disabled styling (`label-disabled`, with a not-allowed cursor) follows `data-disabled="true"`, so a `data-disabled` you pass yourself overrides `disabled`. It keys on the label itself, so the label dims wherever its field sits: before it, after it or in another wrapper. Label disables nothing, so pass `disabled` to the Label and to the field: `<Label htmlFor="email" disabled>` with `<Input id="email" disabled />`. With `asChild`, the child takes `data-disabled`, never a native `disabled`. A Label also dims after a disabled sibling marked `peer`, or inside a disabled ancestor marked `group`, such as `<fieldset disabled className="group">`.
- **Date field** (`date-field-*`). Sizes small/medium/large (default small) and `disabled`/`invalid` axes. Sizes are `body-sm`/`md`/`lg`. In Chromium, the focused day, month or year segment is primitive `primary-600` with `white` text (`date-field-segment-active`), like the date picker's selected day, so it doesn't re-theme. Firefox shows its own highlight instead: the fill reaches a segment through its `::-webkit-datetime-edit-*-field` pseudo-element, which Firefox doesn't have. An input made narrower than its text hides the segments past its edge. In Chromium, moving keyboard focus to one scrolls it fully into view, but typing that widens the focused segment (an empty AM/PM becoming PM) can leave it cut, so keep the input at least as wide as its text; `style` reaches the `<input>` and `className` the wrapper. `invalid` sets the input's `aria-invalid`, and the error styling follows `aria-invalid="true"`, so an `aria-invalid` you pass yourself, as form libraries do, overrides `invalid`. Its border is as Input's: `bg-black-500`, or `otl-gray-200` when disabled. An invalid field has a `bg-danger-600` border, which it keeps when focused, and shows a 3px `fr-danger` ring only while focused. The disabled styling (`date-field-disabled`, with a not-allowed cursor and a `txt-black-500` icon) follows the input's `:disabled`, so a disabled `<fieldset>` gives the field the disabled look, as the `disabled` prop does. The calendar icon is decorative (`aria-hidden`). It renders no id or label of its own: name it with a Label (`htmlFor`) and pass the matching `id`.
- **Time field** (`time-field-*`). A native time input that matches the date field at every size and state, with a decorative clock icon in place of the calendar. Like the date field's, its disabled styling (`time-field-disabled`) follows the input's `:disabled`, so a disabled `<fieldset>` gives it the disabled look, as the `disabled` prop does. `step` is in seconds and defaults to 60, so it shows hours and minutes. 12/24-hour display follows the user's locale and can't be set. In Chromium, the focused hour, minute, second or AM/PM segment takes the same fill (`time-field-segment-active`); Firefox shows its own highlight. Like the date field, it renders no id or label of its own: name it with a Label and the matching `id`. For booking from fixed availability, offer the times as Select options instead.
- **Date picker / date range picker** (`date-picker-*`). The trigger is a `default-outline` Button in the button's sizes (default small), not a date field, but with a field's `bg-black-500` border (hover `bg-black-700`). DatePicker's trigger shows a calendar icon (`icon` replaces it) and the date as `dd MMM yyy` (`formatStr`), or the placeholder `dd / mm / yyyy`. The icon is hidden from assistive technology (`aria-hidden`), one passed as `icon` too. DateRangePicker shows two triggers without the icon, joined by a dash, the second wrapping under the first where they don't fit side by side, each led by a `From:` / `To:` (`Dari:` / `Hingga:` with `locale="ms"`; `fromLabel` / `toLabel` replace them), `txt-black-500` on an enabled trigger. The From calendar disables days after `to`, and the To calendar days before `from`. A pick in the From calendar sets only `from`, and one in the To calendar only `to`; picking the day an end already holds keeps the value, its time of day included. With `excludeDisabled`, a pick whose range would hold a disabled day keeps the picked day and clears the other end. `true` in `disabled`, alone or in an array such as `[isLocked, { before: today }]`, disables every trigger the picker renders, so none takes focus or opens its calendar, and the triggers take the `default-outline` disabled styles (`button-default-outline-disabled`, with a not-allowed cursor). A disabled trigger's prefix is `txt-black-disabled`: it follows the `:disabled` of the trigger it sits in, so a disabled `<fieldset>`, which disables the triggers as `disabled` does, dims it too. Any other Matcher, even one that matches every day, such as `() => true`, disables only days and leaves the triggers enabled; to lock a field whatever its rule, pass `disabled={isLocked ? true : rule}`. From `lg:` the calendar opens in a 304px popover; below `lg:` it opens in a dialog that ends with a full-width medium `default-outline` button, 12px in from its edges under an `otl-gray-200` top border. The button closes the calendar without a pick, and comes last in the Tab order. It shows "Close", or "Tutup" with `locale="ms"`, and `closeLabel` replaces it. The dialog has no close cross. It is never taller than the screen minus 36px: past that the calendar scrolls and the button stays in view. A pick of an enabled day, by click, Enter or Space, closes the popover or dialog it was made in and returns focus to that calendar's trigger, whose name then holds the new date; a re-pick of the day the value already holds closes it too. Month and year picks, the caption's toggles, previous and next, a press on a disabled day and keys that only move focus leave it open. DateRangePicker's From and To calendars each close on their own pick, and at most one of its calendars is open at a time: a press on the other trigger closes the open one and opens its own. The pickers take no open state. Each calendar opens with focus on its value's day, the From or To date in DateRangePicker's calendars, or today when empty, whether a key or a click opened it; that day is the grid's Tab stop, and the key that opened it doesn't pick it. If the day is disabled, focus goes to the first selected day shown, else today, else the first enabled day, and with no day enabled, to the caption's month toggle. The internal calendar has day, month and year views. Its caption's month and year toggles open those views, and pressed again go back to the day view. Picking a month opens the day view on that month, and picking a year opens that year's month view. Each view is a grid with one Tab stop, worked by the arrow keys, Home and End (Ctrl for the grid's ends), PageUp and PageDown, skipping disabled cells; in the month view PageUp and PageDown change the year, and in the year view they move 12 years. In the month and year views `aria-selected` marks the picker's value, while the `primary-fill` fill marks the month and year shown, and Escape goes back to the day view, focusing the caption toggle that opened the view, before a second Escape closes the popover or dialog. Its caption is a month toggle and a year toggle in Semibold `text-base` (= `body-md`), each `txt-black-700` until its view is open, then `txt-primary` on `bg-primary-50`, split by a `/` in `bg-black-400` (off-label). The days outside `minYear` and `maxYear` (1900 and 2099 by default) are disabled, and with today or the value outside them the calendar opens on the nearest month inside. Previous and next are 32px icon-only `default-outline` buttons. One is disabled at `minYear` or `maxYear`; if it has focus as it gets there, it keeps focus until focus moves on, as `aria-disabled` with the same look, as the pagination's do (ADR-0019). Their chevrons are hidden from assistive technology (`aria-hidden`). The selected day is primitive `primary-600` with white text, so it doesn't re-theme. Focused, the selected day, a range's start and end, and the month and year views' filled month and year, the ones shown (`primary-fill` buttons) draw a 2px ring outside a 2px `fr-gap` band. A range fills `bg-primary-100` and hovers to `bg-primary-200`. Today's number has a 2px underline in its own colour, whether or not it's picked, in a range or disabled, and is `txt-primary` unless it's picked, in a range or disabled. Weekday headings are `body-xs` `txt-black-500`. Days outside the month are at 50% opacity, and disabled days are `txt-black-disabled` with no fill and `cursor-not-allowed`. Under forced colours, which paint fills as Canvas, borders and underlines mark these instead: the selected day, a range's start and end, and the filled month and year are boxed, a range's middle days have a line above and below, and the open view's month or year in the caption has a 2px underline, drawn only there. Today keeps its underline. Every other day, month and year has a Canvas border there, so it shows a box only while hovered. The calendar's accessible names follow `locale`, through react-day-picker's own `ms` and `enGB` locales: the `<nav>` is "Bar navigasi" / "Navigation bar", the day view's previous button "Pergi ke bulan sebelumnya" / "Go to the Previous Month", each weekday heading the full day name ("Ahad" for the "Ahd" it shows), and each day button the full date ("Jumaat, 30 Oktober 2026, dipilih" / "Friday, 30 October 2026, selected"). The day grid is named by its month, the month view's grid "Pilih bulan" / "Choose the Month", and the year view's grid "Pilih tahun" / "Choose the Year". No locale names the month view's year buttons: they are "Go to the Previous Year" / "Go to the Next Year" unless `previousYearLabel` / `nextYearLabel` rename them in every calendar the picker renders, e.g. `previousYearLabel="Pergi ke tahun sebelumnya"` and `nextYearLabel="Pergi ke tahun seterusnya"`. Screen readers announce the popover or dialog a calendar opens in as a dialog, named by text that isn't shown: "Choose date" on DatePicker, and "Choose start date" / "Choose end date" on DateRangePicker's From / To calendar. No locale changes these names either: `calendarLabel`, or `fromCalendarLabel` / `toCalendarLabel`, rename them in the popover and the dialog alike, e.g. `calendarLabel="Pilih tarikh"`, or `fromCalendarLabel="Pilih tarikh mula"` and `toCalendarLabel="Pilih tarikh akhir"`. `fromLabel` / `toLabel` replace only the triggers' prefixes. The pickers take no `id`, so a Label's `htmlFor` can't name them: name one with a Label's `id` and `aria-labelledby`, e.g. `<Label id="dob">Date of birth</Label>` with `<DatePicker aria-labelledby="dob" />`, or with `aria-label` where no visible label names it, e.g. `<DatePicker locale="ms" aria-label="Tarikh lahir" />`, announced as "Tarikh lahir 12 Mac 2024"; `aria-labelledby` wins if both are passed. Clicking the Label doesn't open the picker. These props and `aria-describedby` reach every trigger the picker renders, and none of its calendars or the popovers and dialogs they open in. Each trigger is named by the label, then by what it shows, e.g. "Date of birth 12 Mar 2024" or "Travel dates From: 12 Mar 2024", so the date stays in the name and the prefixes tell DateRangePicker's triggers apart. The triggers have no default name: without these props, a trigger is named only by what it shows, the date or placeholder, after `From:` / `To:` on DateRangePicker.
- **Input OTP** (`input-otp-*`). One 50×68px slot per character, 6px apart, with the digit in Medium `heading-md`. A slot's border is as Input's: `bg-black-500`, or `otl-gray-200` when disabled. The active slot shows an `otl-primary-300` border and a 3px `fr-primary` ring, and invalid turns every slot's border `bg-danger-600` and the ring `fr-danger`. The slots' invalid styling (`input-otp-slot-invalid`) follows the input's `aria-invalid="true"`, which `invalid` sets, and their disabled styling (`input-otp-slot-disabled`) its `:disabled`, so a disabled `<fieldset>` gives them the disabled look, as the `disabled` prop does. No other control gives them either look, whether it sits beside the Input OTP inside an ancestor marked `group` or among its children, with one exception: an Input OTP placed among another's children takes the outer one's look. A slot is active only while the input has focus, so a click shows the ring too. The caret is a 1px `bg-black-900` bar that blinks every 1.25s (`animate-caret-blink`), and stays still under `prefers-reduced-motion`. It has no default name. `id`, `aria-label` and `aria-labelledby` reach its one `<input>`, so name it with a Label's `htmlFor` and the matching `id`. Where no visible label names it, use `aria-label`, e.g. `aria-label="Kata laluan sekali guna"`. Don't wrap it in a Label, which reads the slots' characters into the name.
- **Character count** (`character-count-*`). A Textarea with a `body-sm` count 6px under it, "200 characters remaining". From 10 characters left (`warnAt`) it is `txt-warning` and says "10 characters left"; past the `limit` it is `txt-danger` and says "-5 characters over the limit", and the field is invalid. People can type past the limit, so nothing they wrote is cut off, but the browser doesn't submit the form until they are within it. The count describes the field, and is announced a second after typing stops. It counts as `maxLength` does. `remainingLabel`, `nearLabel` and `overLabel` take the number and give the text, e.g. ``remainingLabel={(count) => `Tinggal ${count} aksara`}``.
- **Password input** (`password-input-*`). An Input of type `password`, at the same three sizes, with a `txt-black-500` eye at its end (hover `txt-black-700`), 18/20/24px in a button as tall as the field and 44px wide. The button shows and hides the password, and is named, and has the tooltip, "Show password" or "Hide password" (`showLabel`, `hideLabel`). The password is hidden again as its form is submitted. While the field is invalid and empty, a `txt-danger` warning icon takes the button's place, as the guideline draws it; once something is typed the button comes back, so people can check what they typed. Set `autoComplete`.
- **File upload** (`file-upload-*`, `file-preview-*`). A box with an `otl-gray-200` border, `rounded.md` and 16px padding holds a title, the types and size it takes, and an Upload button (a small `default-outline` Button), then an error, then the files. The files are FilePreviews, two or three in a row where there's room: a 38px thumbnail, or the icon of the file's type, with the name (the middle shortened, so the extension shows) and the size, and a button that removes it, named "Remove file" with the file's name (`removeLabel`). `loading` shows a Spinner and "Uploading…" in their place, and `disabled` fills it `bg-washed`, turns its text `txt-black-500` and takes the button away. FileUpload checks each file against `accept` and `maxSize` and gives the ones it doesn't take to `onReject` with the reason, which you put in a FileUploadError. With a `name`, a form submits the files as a native file input's. Sizes are in units of 1024. Check the files on the server too.
- **WYSIWYG editor** (`wysiwyg-editor-*`). A field for text with headings, lists and links: a toolbar over the text, which is at least 120px high and has the `rich-text` styles. Its border and its focus and invalid looks are a field's. The toolbar has a style Select (paragraph, headings 1 to 6), bold, italic, underline, strikethrough, numbered and bulleted lists, link, undo and redo; a control that is on is `bg-washed-active`. Below `sm:` the ones after the style Select fold behind a More button. The toolbar is one stop for Tab, and the arrow keys move in it. Tab leaves the text, and Ctrl or ⌘ with ] and [ nests a list item and brings it back. A link opens a pop-up with its address, Edit and Remove. The value is HTML with only those elements, and an empty one is `""`: clean it on the server too, and show it in an element with `rich-text`. Name it with `aria-labelledby` or `aria-label`, as a Label's `htmlFor` doesn't reach it. `labels` gives the controls' text in the page's language.
- **Search bar** (`search-bar-*`). Sizes `small` (6px radius), `medium` (default, 8px) and `large` (full). Small sets its text in `text-sm` (= `body-sm`), and medium and large in `body-md`. The large size adds a round submit button filled with a `primary-400` → `primary-600` gradient (`search-bar-submit` records the `primary-600` end). It is a `primary-fill` Button, so focused it draws a 2px ring outside a 2px `fr-gap` band, which fits inside the bar. The results panel is `bg-white` with `shadow-context-menu`, joined to the input with no top border, and its results list scrolls past 400px. The highlighted result, the one the arrow keys or the pointer move to and Enter chooses, shows a `bg-washed` fill (`search-bar-result-active`) and a 3px inset `fr-primary` ring, which contrasts at least 3:1 with the fill and the panel in both themes; the fill alone is 1.055:1 against the panel in dark and 1.10:1 in light (see Known Gaps). Group headings are `txt-black-500` Medium. The bar's border is `bg-black-500`, as Input's. Hovering the bar turns it `bg-black-700` (`search-bar-hover`), and while its input is disabled it is `otl-gray-200` (hover `otl-gray-300`); focus in its input wins over hover. SearchBarClearButton moves focus to the input after it clears the query. The input is named by the first of these you pass: SearchBarInput's own `aria-labelledby`, then its own `aria-label`, e.g. `aria-label="Cari nama"`, then SearchBar's `label`, which cmdk renders in a visually hidden `<label>`. An empty or blank `aria-labelledby` or `aria-label` counts as not passed. The input has no default name, and its placeholder doesn't name it. An `id` you pass `SearchBarInput` doesn't reach the input, because cmdk owns the input's `id`, so a Label's `htmlFor` can't name it: give the Label an `id` and point `aria-labelledby` at it, as for the date pickers, e.g. `<Label id="search-by-name">Search by name</Label>` with `<SearchBarInput aria-labelledby="search-by-name" />`. Clicking the Label doesn't focus the input. `SearchBarSearchButton` and `SearchBarClearButton` are icon-only, named "Search" (in every size) and "Clear"; an `aria-label` replaces either name, e.g. `aria-label="Cari"`. The icons inside both buttons are hidden from assistive technology (`aria-hidden`). The results list (`SearchBarResultsList`) is a listbox named "Suggestions"; an `aria-label` replaces the name, e.g. `aria-label="Cadangan"`. Each SearchBar generates its own id for its results panel (`SearchBarResults`), so several can share a page; an `id` you pass the panel wins. The input's `aria-controls` names the listbox while a `SearchBarResultsList` is mounted, even in a closed panel, else the panel, else nothing, so it never names a missing id; it follows an `id` you pass the panel only while no list is mounted. Its `aria-expanded` is `"true"` only while a list is displayed, and a list is displayed unless the `SearchBarResults` around it is closed: an open panel showing only a message, such as "No results found", leaves the input collapsed. Both follow the panel and the list as they mount, unmount, open and close, before the browser paints. Both support one composition: at most one `SearchBarResultsList` and one `SearchBarResults` per SearchBar, the list inside that panel or on its own, not portalled out of it, and not cmdk's own `Command.List`. Two lists, or two panels with no `id`, share one id, and the keys reach only one of the lists; with cmdk's list, or one portalled out of a closed panel, the input reports collapsed and the keys don't reach the results, though they show. The library doesn't close `SearchBarResults` on Escape, because `open` is yours: close it on Escape while it's open, keep the query, and put focus in the input. Keep it open while focus is anywhere in the bar, not only in the input, or a click on a result or on the clear button can be lost. `shortcut="/"` on SearchBarInput makes "/" focus the input from anywhere on the page, as the guideline's States show, and sets its `aria-keyshortcuts`. It does nothing while the person types in a field or holds Ctrl, Alt or Meta, or while the input is hidden, disabled or behind an open dialog. It is off by default, because WCAG 2.1.4 requires a way to turn a single-key shortcut off: give people one, and pass `undefined` once they have used it. The develop docs' SearchBar page has the code. `SearchBarHint` is only text beside the input, such as "Press / to search": hide it while the shortcut is off, while the input has focus and once it has text. A message shown in place of results, such as "No results found", isn't announced on its own: put it in a polite status region (`role="status"`) that's rendered before the message, outside `SearchBarResults`, which is hidden while closed. An `aria-controls` you pass `SearchBarInput` wins, and so does an `aria-expanded`; pass an `aria-controls` with it, since an expanded combobox must name its popup. Server-rendered HTML has the input collapsed, with no generated `aria-controls`, until the page hydrates; an `aria-controls` or `aria-expanded` you pass still renders. A SearchBar doesn't count the `SearchBarResults` or `SearchBarResultsList` of an older copy of the library, so with only those, its input reports collapsed. Keys: cmdk's keys act on the results only while a list is displayed, and only when pressed in the input. They are ArrowDown and ArrowUp, which move the highlight, and Alt+ArrowDown and Alt+ArrowUp, which move it by group; Enter, which chooses the highlighted result; and Ctrl+N, Ctrl+J, Ctrl+P and Ctrl+K with `vimBindings`, which is on by default. While no list is displayed, and on the clear and search buttons, the browser acts on them as in a plain text field: Enter submits a surrounding form or presses the button. Home and End, with or without modifiers, and Meta+ArrowUp and Meta+ArrowDown edit the text in every state, as in a plain text field: they move the caret, or with Shift select to the start or end, and never move through the results or change the highlight. Nothing is highlighted until the person moves into the results, and again after each query change. ArrowDown and ArrowUp, Alt+ArrowDown and Alt+ArrowUp, and Ctrl+N, Ctrl+J, Ctrl+P and Ctrl+K move only through the shown results, so once a result is highlighted, no key takes the highlight back to nothing: ArrowUp from the first result stays on it, and with `loop`, these keys wrap from one end of the results to the other. ArrowDown from rest reaches the first result, and with `loop`, ArrowUp from rest reaches the last. An `onKeyDown` you pass SearchBar runs first, once per key, and its `preventDefault` stops both cmdk and the browser. The input's and the listbox's `aria-activedescendant` name the highlighted result, and nothing while no result is highlighted or no list is displayed, so they never name a hidden or missing option. A SearchBar doesn't count an older copy's `SearchBarResultsList`, so its results don't take cmdk's keys.
- **Pill** (`pill-*`), the guideline's tags field. `bg-dialog`, `otl-gray-300` border, Medium weight, `rounded.sm`, `shadow-button`. Sizes use `body-xs`/`sm`/`md` (default medium). The remove button renders only when `onDismiss` is set and the pill isn't `disabled`, and is `type="button"`, so it doesn't submit a form around the pill. It is a ghost icon button with a 16px `txt-black-500` cross, named "Close"; `closeLabel` renames it. Pills often sit side by side, so give each its own name, e.g. ``closeLabel={`Buang ${name}`}``. The name is on the button, and the cross is hidden from assistive technology (`aria-hidden`). When `onDismiss` removes the pill, focus moves from its button to the next control, else the last one before it (ADR-0019).

### Selection controls

- **Checkbox** (`checkbox-*`). 16px with `rounded.xs` at small (default); 20px with an off-scale 5px radius at medium and large. Unchecked, it is `bg-white` with a 1px `bg-black-500` border (hover `bg-black-700`; an off-label pairing), 5.28:1 against the page in light and 3.36:1 in dark (see Known Gaps). Disabled, the whole box is at 30%, and unchecked it is `bg-washed` with an `otl-gray-200` border. Checked and indeterminate fill with primitive `primary-600` (hover `primary-700`) and a white tick, so they don't re-theme. The tick, and the dash of indeterminate, are hidden from assistive technology (`aria-hidden`): the checkbox gives its own state. Focus ring is 3px, on keyboard focus only, or, checked or indeterminate, 2px outside a 2px `fr-gap` band. It renders only its box and drops any children, so it has no name of its own. Wrap it and its text in a Label, or name it with a Label's `htmlFor` and the matching `id`, e.g. `<Label htmlFor="autodelete">Auto-delete notifications</Label>` with `<Checkbox id="autodelete" />`. Where no visible label names it, use `aria-label`, e.g. `aria-label="Padamkan notifikasi secara automatik"`, or `aria-labelledby`. Either replaces a Label's text.
- **Radio** (`radio-*`). 16px at small and 20px at medium (default) and large. Unchecked, it is only a 1px border, coloured as an unchecked checkbox's: `bg-black-500` (hover `bg-black-700`), or `otl-gray-200` around a `bg-washed` fill when disabled. Checked fills primitive `primary-600` around a `bg-white` dot two-fifths the size. Under forced colours, which paint backgrounds as Canvas, the fill and the dot don't show, so a checked radio also has a transparent 1px border, and a transparent border fills its dot. Only forced colours paint them: a ring and a dot in the text colour, or in GrayText, faded to 30%, when disabled. A data table's radio column draws its radios the same way. The label is Medium `txt-black-700` at `body-sm`/`md`/`lg`. The hint is `txt-black-500`, a size smaller: `body-xs`/`sm`/`md`. Items stack 12px apart. Focus ring is 3px, on keyboard focus only, or, checked, 2px outside a 2px `fr-gap` band. The group, a `<div role="radiogroup">`, has no default name. Name it after the question its options answer, shown in a Label above them, with the Label's `id` and `aria-labelledby`: `<Label id="contact-method">Select your preferred method of contact</Label>` with `<Radio aria-labelledby="contact-method">`. Where no visible label names it, pass `aria-label`, e.g. `<Radio aria-label="Kaedah hubungan">`. A Label's `htmlFor` can't name a `<div>`, and a `<legend>` in a `<fieldset>` around the Radio names the fieldset, not the group. RadioButton has no default name. RadioLabel sits beside the button, not around it, so it names the button only through `htmlFor` and the button's `id`: `<RadioButton value="apple" id="apple" />` with `<RadioLabel htmlFor="apple">Apple</RadioLabel>`. Where no visible label names it, pass `aria-label` or `aria-labelledby` to RadioButton. The hint (`RadioHintText`, a `<div>`) is the radio's description, not part of its name: screen readers read it after the name, and clicking it doesn't select the radio, as clicking the RadioLabel does. The library wires the hint itself: each RadioButton points `aria-describedby` at the hints in its RadioItem, in order, before any ids you pass, so give the hint no `htmlFor`. That differs from Switch's ToggleThumb and the date pickers, which take only the `aria-describedby` you pass. A disabled `<fieldset>` disables the Radio as the `disabled` prop does, and takes the group out of the Tab order too, as long as every option in it is disabled. The label (`txt-black-disabled`) and hint (`otl-gray-300`) dim with their own radio button, whatever disables it: `disabled` on Radio, RadioItem or RadioButton, or a disabled `<fieldset>`. `disabled={false}` on a RadioButton doesn't enable an option that its RadioItem or Radio disables. A colour class on them doesn't stop that. They follow it only when placed directly in RadioItem or inside one wrapper there. When props disable the radio, its hint is marked `aria-disabled`, as part of the inactive option, so checkers such as axe exempt its dimmed colour from contrast, as they do its label. In a disabled `<fieldset>` it isn't marked, since checkers exempt everything inside one.
- **Switch** (`Toggle` + `ToggleThumb`, `toggle-*`). A 24×16, 30×20 (default) or 36×24px track with a white thumb 3px from the edge. The track is `otl-gray-200` (hover `otl-gray-300`), and checked it is primitive `primary-600`, which doesn't re-theme, as on a checkbox and radio: the thumb is 5.17:1 on it in both themes, and it is 5.17:1 against the page in light and 3.43:1 in dark. Hovered, the checked track is primitive `primary-700`, as on a checkbox: the thumb is 6.70:1 on it, and it is 6.70:1 against the page in light and 2.64:1 in dark, where the thumb still shows that the switch is on. A disabled switch doesn't change on hover. Off, the track is as faint as `otl-gray-200` is on the page, so it also has a 1px border, coloured as an unchecked checkbox's: `bg-black-500` (hover `bg-black-700`). On or disabled, that border is transparent. The thumb slides and the track's colours fade over 200ms; the focus ring shows at once. Under forced colours, which paint backgrounds as Canvas, the borders draw the switch: off, an outlined track with a filled thumb; on, a filled track with a Canvas thumb. A disabled switch draws them in GrayText. The native checkbox that `ToggleThumb` renders, visually hidden, is the switch (`role="switch"`) and its one tab stop. The track is `aria-hidden` and follows the checkbox's state and keyboard focus (`peer-focus-visible:`), so a click or tap on it or its Label shows no ring. Checked, the track's ring is 2px, outside a 2px `fr-gap` band. The switch has no default name. Name it with a Label's `htmlFor` and the Toggle's `id`: `<Label htmlFor="notify">Email notifications</Label>` with `<Toggle id="notify"><ToggleThumb /></Toggle>`. Don't wrap it in a Label, which puts ToggleThumb's own `<label>` inside the Label's. Where no Label names it, pass `aria-label` or `aria-labelledby` to ToggleThumb, e.g. `<ToggleThumb aria-label="Pemberitahuan e-mel" />`; either replaces a Label's name. `aria-describedby` on ToggleThumb adds a description. Space and Enter toggle it, and Enter doesn't submit a form. A disabled `<fieldset>` disables it as the `disabled` prop does.

### Feedback

- **Callout** (`callout-*`). The guideline's Success, Warning, Information and Error map to `success`, `warning`, `info` (default) and `danger`. It has a `bg-{status}-50` fill, a 20px status icon and a Semibold `body-sm` title in `txt-{status}`. The description is `body-sm` `txt-black-900`, and a dismiss cross is `txt-black-700`. 12px padding, `rounded.md`, no border. The `dismissible` cross is named "Close", and `closeLabel` renames it, e.g. `closeLabel="Tutup"`. Callout renders `role="note"`, which isn't a live region, so screen readers read it in reading order and don't announce it when it appears. Pass `role="alert"` to a callout that appears after the user acts and must be heard at once, e.g. an error after a failed submit. The status icon and the cross inside the close button are hidden from assistive technology (`aria-hidden`); the title carries the callout's meaning, so it names the variant, e.g. `Ralat: Borang tidak dihantar`. The cross and a `CalloutClose` call `onDismiss`, then remove the callout. An `onClick` on `CalloutClose` or its child runs first, and calling `preventDefault()` in it keeps the callout. Focus then moves, without scrolling, to the first control after the callout's place, else the last one before it, counting only an enclosing dialog's or popover's controls, else to that dialog or popover (ADR-0019). An `onDismiss` that moves focus keeps it.
- **Toast** (`ToastRoot` or `AutoToast`, `toast-*`). Variants `message` (default), `success`, `info`, `warning` and `error`. The card is `bg-dialog-active` with a `bg-washed-active` border (an off-label pairing) and `shadow-card`. A Semibold `body-sm` title takes the variant colour (`txt-black-700` for `message`), and the description is `body-sm` `txt-black-700`. Below `md:` it spans the window, 18px from its edges. From `md:` up it sits 24px from the bottom-right corner, 300 to 600px wide by what it says, and toasts shown together are as wide as the widest. `ToastIcon` draws a 20px status icon in the variant colour; it draws none for `message`. `ToastClose` is a 20px `txt-black-500` cross, top-right, named "Close"; an `aria-label` replaces the name, e.g. `aria-label="Tutup"`. The cross inside it is hidden from assistive technology (`aria-hidden`). AutoToast names each toast's close button "Close"; its `closeLabel` renames them, e.g. `closeLabel="Tutup"`. AutoToast's viewport is a region named "Notifications (F8)", and screen readers announce each toast with "Notification" before its text. `viewportLabel` (default `Notifications ({hotkey})`, where `{hotkey}` becomes F8) and `announceLabel` rename them, e.g. `viewportLabel="Pemberitahuan ({hotkey})"` and `announceLabel="Pemberitahuan"`. In a toast composed by hand, the `label` on ToastViewport and on ToastProvider does the same. An `error` toast interrupts the screen reader (`type="foreground"`, an assertive live region), and every other variant is announced at the next pause (`type="background"`, polite). A `type` in `toast()` or on `ToastRoot` sets how urgently one toast is announced, and on AutoToast all its toasts; a toast's own `type` wins. A toaster composed by hand passes each event's `type` to its `ToastRoot`. `type` isn't the guideline's Type, which is `variant`. `ToastProgress` is a 4px countdown bar along the bottom that shrinks with `animate-expire` over `ToastRoot`'s `duration` (default `ToastProvider`'s, or 5000ms), then stays empty. It pauses when the toast's timer does: while the pointer or the focus is on any of the toasts, and while the window isn't focused. Every variant closes by default, `error` too (ADR-0020). A `duration` in `toast()` sets one toast's, and wins over AutoToast's. A toast with `duration={Infinity}` stays until the user closes it and has no bar. An error shown nowhere else needs one. It is filled with `bg-txt-{status}` (off-label), or `bg-washed` for `message`. Both parts take the variant, and the bar its duration, from the enclosing `ToastRoot`. AutoToast renders `ToastIcon` and `ToastProgress` in every toast; a toast composed from `ToastRoot` shows them only when the author includes them. Both are hidden from assistive technology (`aria-hidden`); the title carries the toast's meaning, so for every variant but `message` it names the variant, e.g. `Ralat: Borang tidak dihantar`, or its wording says it. The viewport stacks toasts in the bottom-right, 18px from the edge below `md:` and 24px from `md:` up, and up to 384px wide from `md:`. Below `lg:`, while a CookieBanner is shown, it sits above the banner, so a toast never covers the banner's buttons. When the toasts don't all fit, the newest stays whole and the oldest are cut off. Toasts sit above an open dialog, and a press on one doesn't close the dialog. Each card is a tab stop, and the card and `ToastClose` show the focus ring on keyboard focus. F8 focuses the viewport, whose ring is inset, inside its padding, but not from inside an open dialog, which keeps focus. There Escape closes the newest toast first, then the dialog.
- **Tag** (`tag-*`), also used by AnnounceBar for the guideline's Phase Banner. The guideline's Gray, Brand, Success, Danger and Warning map to `default`, `primary`, `success`, `danger` and `warning`. It has a `bg-{status}-50` fill (`bg-washed` for default) and `txt-{status}` text. The 1px border is the primitive @ 20%, which doesn't re-theme: `gray-600`, `primary-600`, `success-700`, `danger-600` and `warning-700` (`#52525B33`, `#2563EB33`, `#15803D33`, `#DC262633`, `#A1620733`). Sizes are 22, 28 and 32px high, and the component defaults to `medium`. `mode` is `default` (6px radius, the component default) or `pill` (full). An optional dot of 6, 8 or 10px takes the text colour.
- **Skeleton** (`skeleton-*`). A loading placeholder. `shape` is `line` (default: full width, at least 12px high, full radius), `circle` (full radius) or `block` (`rounded.md`); the author sets the size with `className`. It shimmers with a `bg-black-100` → `bg-black-300` → `bg-black-100` gradient on `animate-shimmer`, and under `prefers-reduced-motion` it stops and shows a flat `bg-black-100` fill. It is always `aria-hidden`, so the loading region carries `aria-busy="true"` and visually hidden "Loading…" text. Use it when the loading content's layout is known; use Spinner for a short action or an unknown layout, and Progress bar for a longer task.
- **Progress bar** (`progress-bar-*`). How far along a task is, such as an upload. A `bg-washed-active` track with a full radius, 8px high (`medium`, default) or 4px (`small`) and as wide as its container, holds a fill `value` ÷ `max` of its width (`max` is 100 by default). Variants are `primary` (default, `bg-primary-600`), `success`, `warning` and `danger` (step 700, because in light `bg-warning-600` is only 2.67:1 on the track, and `bg-success-600` just under 3:1). Each fill is 4.48:1 or more on the track, in both themes; the track itself is under 3:1 against the page, so write the amount beside the bar where people need it exactly. The fill moves to a new value with `motion-easeout-medium`. With no `value`, or `null`, a segment 40% of the track's width slides along it on `animate-progress`. Under `prefers-reduced-motion` the fill jumps, and the segment stays still in the middle of the track, where it doesn't look like an amount. Under forced colours the fill is the system's `Highlight` and an outline shows the track. It is a `role="progressbar"`, with `aria-valuenow`, `aria-valuemin` and `aria-valuemax` only while the amount is known. It draws no text and has no default name: name it with `aria-labelledby` pointing at a visible label, or `aria-label`. Say in text what a status colour means. For a short action use Spinner, and for content whose layout is known, Skeleton.
- **Panel** (`panel-*`). A filled box for the one thing a page is there to say, such as that an application was received. Variants `info` (default), `success`, `warning` and `danger` are the guideline's blue, green, yellow and red: `primary-700`, `success-700`, `warning-700` and `danger-700`, primitives with `white` text at 4.9:1 or more, the same in both themes. The content is centred, 16px apart: a 40px icon hidden from assistive technology, a Semibold `body-3xl` title, and a `body-md` label over a Semibold detail, `body-xl` or, at `large`, `body-5xl` for a reference number. PanelTitle is an `<h2>`; pass an `<h1>` with `asChild` when it is the page's heading. Use one, at the top of the page. For a message inside a page, use a Callout.
- **Tooltip** (`tooltip`). `bg-black-900` with `txt-white`, `body-xs`, 8×12px padding, `rounded.sm`, `shadow-context-menu`, 50–250px wide, with an arrow in the same fill. It fades in over 200ms. A `TooltipTrigger` you compose is only as large as what it holds. The button TooltipTrigger renders is `type="button"`, so inside a form it doesn't submit it, and it is never the form's default button; this covers TableTooltip's trigger and the one DataTable puts in a header with `meta.tooltip`. A `type` you pass still wins. With `asChild` it sets no `type`, and the child keeps its own. TableTooltip's trigger has a hit area of at least 24×24 around its 16px icon (see Table).

### Navigation

- **Breadcrumb** (`breadcrumb-*`). Medium `body-sm`. Links are `txt-black-500`, underlined and `txt-black-900` on hover. The current page is `txt-black-900` plain text marked `aria-current="page"`, not a link (ADR-0024). Each item is capped at 200px, and separators are 24px chevrons in `bg-black-400`, an off-label pairing. `fill` (the guideline's "with wrapper") puts the trail on `bg-washed` with 4×12px padding. Its `<nav>` landmark is named "breadcrumb"; an `aria-label` on Breadcrumb replaces the name, e.g. `aria-label="Laluan halaman"`.
- **Pagination** (`pagination-*`). Page numbers are 40px `default-ghost` buttons, previous and next are `default-outline` buttons, and the current page fills `bg-washed-active` with a `txt-black-900` number. That fill is under 3:1, so the current page also has a 1px `bg-black-700` border (an off-label pairing), in the place of the transparent one every page button has: 10.44:1 against the page in light and 11.99:1 in dark (see Known Gaps). Hovered, the current page takes the same `bg-white-hover` fill as any other, and keeps its border and number colour, which set it apart. Under forced colours, which paint that fill as Canvas, the border alone marks the current page: every other page number has a Canvas border there, so it shows a box only while hovered. The ellipsis is a 16px `txt-black-700` icon. Previous is disabled on the first page and next on the last, or when there are no pages; disabled, they lose their shadow. One that has focus as it reaches its end keeps focus: until focus moves on, it's `aria-disabled` instead of `disabled`, with the same look, and does nothing (ADR-0019). An `onClick` on `PaginationPrevious`, `PaginationNext` or `PaginationNumber` runs before the page change, and calling `preventDefault()` in it keeps the page. A `className` on a part merges with its own classes, and replaces only those it conflicts with: on `PaginationNumber`, `rounded-full` keeps the 40px box and the current page's border and fill, but any `bg-*` replaces the fill, a border colour the border's, and a text colour the number's. `type` is `default` (the default), `simple` or `full`, the guideline's Types 1–3. A list that doesn't fit on one row, as page numbers don't on a phone, wraps onto the next, each row centred; `simple` and `full` wrap below `sm:` only. `flex-nowrap` on `PaginationContent` keeps a list built from the parts on one row. `PaginationLabel` is `txt-black-700` text. It shows "Page {page} of {totalPages}" only when `type` is `full`, and nothing for `default` or `simple`; `content` replaces it whatever the `type`, e.g. `content="Halaman 2 daripada 20"`. The `<nav>` landmark is named "pagination". Icon-only previous and next buttons are named "previous page" and "next page", and page buttons "page 3" and so on. The chevrons are hidden from assistive technology (`aria-hidden`). The current page's button, in AutoPagination's `default` type too, carries `aria-current="page"`, so screen readers announce it as current, which the border, the fill and the number's colour show only by sight; the other page buttons carry no `aria-current`. An `aria-current` on `PaginationNumber` replaces it, and `aria-current={undefined}` removes it, but the border, the fill and the number's colour still follow the current page. An `aria-label` on `Pagination`, `PaginationPrevious`, `PaginationNext` or `PaginationNumber` replaces its name, e.g. `aria-label="Penomboran"`. Children name `PaginationPrevious` and `PaginationNext` instead, so children with no text need an `aria-label`. With `asChild` they keep the page change and the disabled state on the first and last page: native `disabled` on a `<button>` child, or a MYDS `Button` that isn't itself `asChild`, and `aria-disabled="true"` with the click prevented on any other child, such as a link. The child's own `onClick` runs first. They add no name or classes: name and style your own element. The ellipsis announces visually hidden "More pages", and its children replace it; only its icon is `aria-hidden`. AutoPagination's `previousLabel`, `nextLabel`, `pageLabel` and `ellipsisLabel` rename the controls it renders, e.g. ``pageLabel={(n) => `Halaman ${n}`}``. With `type="simple"` or `type="full"`, previous and next show "Previous" and "Next", which name them; `previousLabel` and `nextLabel` replace that text, e.g. `previousLabel="Sebelumnya"`.
- **Tabs** (`tabs-*`). Variants `line` (default), `pill` and `enclosed`; sizes `small` (default) and `medium`; the list is `full` or `fit` width. Triggers are Medium `txt-black-500`, turning `txt-black-900` on hover and when active. `line` marks the active tab with a 2px primitive `primary-600` bar over a 1px `otl-gray-200` baseline. `pill` fills the active tab `bg-washed-active` with a full radius. `enclosed` sits in a `bg-washed` list, and the active tab is `bg-dialog-active` with an `otl-gray-200` border. Those fills are under 3:1, so `pill` and `enclosed` also draw a 2px `txt-primary` line under the active tab's label, inside the tab and as wide as its content (`tabs-pill-indicator`, `tabs-enclosed-indicator`; an off-label pairing): 4.70:1 on the `pill` fill and 5.17:1 on the `enclosed` one in light, and 5.11:1 on both in dark (see Known Gaps). Under forced colours, which paint backgrounds as Canvas, the bar and the fills don't show, but that line does, in the text colour. `line` draws it too, as a transparent bottom border, which only forced colours paint. The baseline is a bottom border, which they keep. The triggers' focus ring is 3px, on keyboard focus only. A press focuses a trigger without `:focus-visible`, so it shows no ring, and neither does a key that leaves focus there, such as Space; the arrow keys ring the trigger they move to. A select's or dropdown's trigger works the same way after a click or tap closes its list: a key that leaves focus there, such as Shift or a letter that picks a select's option, shows no ring, though Shift does after a click on any other Button. Tab away and back shows it. The panel (`TabsContent`) is a tab stop and shows the 3px ring on keyboard focus. The list (`TabsList`) has no default name: name it after what its tabs switch between, with `aria-label` or `aria-labelledby`, e.g. `aria-label="Bentuk penulisan"`. Tab enters the list on the selected tab; the other tabs aren't tab stops. The Left and Right arrow keys move between tabs and select them, wrapping at both ends, and Home and End go to the first and last tab. With `activationMode="manual"` on Tabs, these keys only move focus, and Enter or Space selects. While every trigger is disabled, by props or by a disabled `<fieldset>`, Tab skips the list and still stops on the panel. Tab icons are 16/20px.
- **Multistep** (`multistep-*`). The steps of a form or flow, in an `<ol>`, and how far through them the person is: `current` is the step they're on, from 1. It only shows progress, so the app keeps the step, shows its fields and has the buttons that go on (ADR-0029). For parts people can do in any order, use a Task list. From `md:` up, the steps are equal columns, 8px apart: a 32px circle with the step's number, a 2px line to the next step, then a Medium `body-sm` title and an optional `body-sm` `txt-black-500` description. A completed step's circle is filled primitive `primary-600` with a white tick, and its line is `primary-600`. The current one has a 2px `primary-600` border, and `aria-current="step"`. Below `md:`, only the current step's text shows, its title in `body-md`, under "Step 2 of 4" in `body-sm` and over a 4px bar for each step, 4px apart, `primary-600` up to the current one. `invalid` on MultistepItem marks a step that needs correcting, with a warning icon for its number and a `txt-danger` title. From `md:` up, a completed step's circle is filled `danger-600` with a white icon, any other's has a 2px `danger-600` border and a `txt-danger` icon, and the lines don't change. Below `md:`, a `txt-danger` icon sits before the step's bar, which is `danger-600` up to the current step and stays `otl-gray-200` after it. A title with an `href`, or a link or button through `asChild`, goes back to its step once the person is past it, and is plain text until then. It takes a press anywhere on the step, which below `md:` is the 24px around its bar. Going back turns it into text, so focus moves to the next control (ADR-0019). A screen reader has every title at every width, and hears "Completed" or "Error" after it. Name the list with `aria-label`, and set `progressLabel`, `completedLabel` and `invalidLabel` in the site's language, e.g. `progressLabel="Langkah 2 daripada 4"`.

### Data display

- **Details** (`details-*`). One short explanation that people open: the browser's own `<details>`. The trigger is Medium `body-md` `txt-primary`, underlined on hover, with a chevron before it that turns 90° with `motion-easeoutback-medium` (400ms; at once under `prefers-reduced-motion`). The content is Medium `body-md` `txt-black-700` beside a 4px `otl-gray-300` bar. For a list of sections, use an Accordion.
- **Inset text** (`inset-text`). Medium `body-md` `txt-black-700` text beside the same 4px bar, for something people should notice as they read, such as how long an answer takes. It has no role: for a warning, an error or a success, use a Callout. **BlockQuote** is the same as a `<blockquote>`, with an `author` under it after a dash, in `body-sm` `txt-black-500` (`block-quote-author`).
- **Task list** (`task-list-*`). The tasks people have to complete, in a `<ul>`. Each row has 12px above and below and an `otl-gray-200` line under it: a Medium `body-md` `txt-black-900` title, a `body-sm` hint, and a status at the end. `completed` is plain `body-sm` text, and `incomplete` (default) a `warning` Tag. A title with an `href` is a link that covers the row, which fills `bg-washed` on hover, and the hint and the status describe it. Without one it is plain text, for a task that can't be started; say why in its hint. "Completed" and "Incomplete" are the default texts: give your own as children.
- **Accordion** (`accordion-*`). Items are `bg-white` with an `otl-gray-200` bottom border. Triggers are Medium `body-md` `txt-black-700` with 16px vertical padding. They turn `txt-black-900` on hover and when open, and underline on hover and on keyboard focus. A disabled trigger has `txt-black-disabled` text and chevron (`accordion-trigger-disabled`), open or closed, a not-allowed cursor and no hover underline. It follows the trigger's own `:disabled`, so it looks disabled whether `disabled` on Accordion, AccordionItem or AccordionTrigger, or a disabled `<fieldset>`, disables it, and no `group` around the Accordion dims its chevron. `disabled={false}` on AccordionTrigger doesn't enable a trigger that its AccordionItem or Accordion disables. While a trigger has keyboard focus, its item draws the focus ring above the next item, because the item's `overflow-hidden` would clip a ring on the trigger. A focused control inside the open content doesn't ring the item. A `txt-black-500` chevron rotates 180° over 200ms. Content is `body-sm` `txt-black-700` with 16px bottom and 36px right padding, and opens with `animate-accordion-slide-down`.
- **Summary list** (`summary-list-*`). Table markup at `text-sm` Medium: `SummaryListBody` is a `<table>`, each `SummaryListRow` a `<tr>` with an `otl-gray-200` bottom border, and each `SummaryListTerm` a row header (`<th scope="row">`). `SummaryListHeader` renders an `<h2>` by default. With `asChild` it renders your own heading of the level the page needs, e.g. `<SummaryListHeader asChild><h3>…</h3></SummaryListHeader>` under an `<h2>` section. Either way it is Semibold `body-xl`, 24px above the table. The `<table>` has no accessible name of its own, so give `SummaryListHeader` an `id` (with `asChild`, on your heading; from `useId()` where the list renders more than once) and pass it to `SummaryListBody`'s `aria-labelledby`, or pass an `aria-label` when there's no visible title, e.g. `aria-label="Ringkasan permohonan"`. Terms are `txt-black-500`, at least 190px wide, each line starting at the start edge when one wraps, and details are `txt-black-900`. An optional actions column (`SummaryListAction`) is right-aligned, and `SummaryListAddition` adds a `txt-black-900` column at least 144px wide.
- **Table** (`table-*`). Headers are Medium `body-xs` `txt-black-500` over a 2px `otl-gray-200` rule. The header row is sticky inside the table's scroll wrapper, with no fill, and stays above the body as rows scroll under it (`z-20`): a data table's pinned cells, and positioned content in a cell that sets no z-index of its own, such as a radio or an Input, pass under it too, so the controls in its cells stay on top and take their own clicks. The scroll wrapper is `isolate`, so the table's stacking stays inside it: an app's own sticky bar at any positive z-index stays above the whole table, header and pinned cells included, when the page scrolls the table under it. A `position: fixed` element you render inside a table without a portal is held inside it too; the library's overlays portal to `<body>`. The scroll wrapper is padded by the sticky header's height and, in a data table, by the pinned columns' widths on their sides, each plus 4px, and 4px at the bottom (`scroll-padding`, measured as they render and resize). So keyboard focus, `focus()` and `scrollIntoView()` stop a control or cell clear of the header and the pinned columns, its focus ring included, rather than under them (WCAG 2.2 SC 2.4.11). It changes nothing at rest or under the wheel, but PageDown and Space scroll about a header's height less per step, Tab onto a pinned control can slide the unpinned columns sideways, and a control that straddles a pinned column's edge can stay partly covered, because the browser doesn't scroll sideways for a control that is partly in view. `scroll-p-0` in Table's `className` turns the padding off, and `scroll-pt-0` and the like turn off one side. Cells are `txt-black-900` at `text-sm` with `leading-[33.11px]` (14/33.11, **off-scale**) and `otl-gray-200` row borders; footer cells have 2px rules above and below. Cells are `tabIndex={-1}`, so Tab skips them and only script focuses one. A focused cell shows an inset 3px `fr-primary` ring, because the scroll wrapper, the sticky header and, in a data table, the neighbouring cells' fills would hide an outer one. Cells have no left padding, so the ring's left edge runs under the first glyph. It shows only when the focus is `:focus-visible`: a clicked cell shows none. Loading rows show `TableSkeleton` (`table-skeleton`), a Skeleton with the `line` shape. `TableEmpty` centres `txt-black-500` text ("No data available" unless you pass your own) with 32px vertical padding. `TableTooltip`'s trigger is a 16px `txt-black-500` question-mark icon in a button whose hit area is an absolutely positioned `::after` reaching 4px past each side of the button: 24×24 around a 16px-high button, and 24×26 where a data table's sort or widen button stretches it to 18px high. The icon is hidden from assistive technology (`aria-hidden`). It leaves the icon, the header's layout and the `fr-primary` ring around the button's own box as they would be without it. The pointer shows the `help` cursor over the whole area, and hovering anywhere in it opens the tooltip. The trigger is `relative` with no `z-index`, so a pinned data-table column scrolled over it still covers it. It's named "Tooltip"; an `aria-label` replaces the name, e.g. `aria-label="Maklumat"`, and an `undefined` one keeps "Tooltip". `open`, `defaultOpen`, `onOpenChange`, `delayDuration` and `disableHoverableContent` go to the tooltip root; every other prop (`className`, `id`, `style`, `type`, handlers, `data-*`, `aria-*`) and the ref go to the trigger button. A header cell's name takes in the trigger's ("Umur Maklumat") unless the `TableHead` is named from its text alone: `aria-labelledby` pointing at the text's element, with an id from `useId`, or an `aria-label`. `className` on `Table` styles its `overflow-auto` scroll wrapper, not the `<table>`.
- **Data table** (`data-table-*`). Builds on Table, and every cell is `bg-white`. Its `<table>` has no name by default. Name it with `aria-labelledby` pointing at a visible heading above the table, e.g. `<h2 id="pemohon">Senarai pemohon</h2>` with `aria-labelledby="pemohon"`, made with `useId()` where the table renders more than once, or with `aria-label` where the page shows no title for it, e.g. `aria-label="Senarai pemohon"`; `aria-labelledby` wins if both are passed. Both go to the `<table>` only, and `className` styles the scroll wrapper, as on Table. DataTable takes no `caption` or children, so it can't render a `TableCaption`. Column `meta` turns on sorting (`sortable`), column widening (`expandable`) and a header tooltip (`tooltip`). `pin={{ left, right }}` pins columns, `selection={{ mode, id_by }}` adds a checkbox or radio column, and `nest={{ id_by }}` (the field holding sub-rows) with `Cell.Expand` nests rows. Sort and widen controls are small `primary-outline` buttons with 16px `txt-primary` icons (`data-table-sort-active`). They show in the header at every width, at rest, and are `type="button"`, so they don't submit a form around the table. A sort button shows only in a column TanStack can sort, one with an accessor. Its first press sorts a text column ascending and a number column descending, the next reverses that, and a third clears the sort. A sortable or widenable header's border turns `otl-primary-300` on hover, and stays so while the column is sorted (`data-table-header-sorted`) or widened (`data-table-header-expanded`). A leaf column with `meta.expandable` is widenable, however it's defined: with an `id`, with `accessorKey` alone, inside a grouped header, or added after mount. It truncates its text, at every width, until it's widened: one line, with an ellipsis where its content is text. A group column's `meta.expandable` gives it no widen button. While collapsed, a widenable column is at least 230px wide, or as wide as its text if that's shorter, and takes its share of spare width, since the 230px caps its text, not the column. Other columns wrap, at every width, so their text shows in full. A widened column stays on one line from `md:` up and wraps below `md:`. In a pinned table, a long column that can't be widened can be squeezed to its longest word, so give it a `size`. A nested row's toggle is a small `default-ghost` button whose chevron rotates 90°, and each level indents 16px. The toggle is `type="button"` too, so it doesn't submit a form around the table. Selection controls are checkboxes and 16px radios filled with primitive `primary-600`, and unchecked they have the general controls' `bg-black-500` border. Focused and checked, they draw a 2px ring outside a 2px `fr-gap` band, which fits the selection column's cells. Pinned cells stick only to their side, never to the top, and stay above the unpinned cells that scroll sideways under them. Each pinned column sticks at the widths the pinned columns before it on its side render, which Table measures in its header's last row as they render and resize, so pinned columns on one side neither overlap nor leave a gap. When the table scrolls sideways and its pinned columns leave the others less than 100px, the right ones scroll with the table, and then, if that isn't enough, the left ones, until there's room again (ADR-0022). A column's `size` is a preferred width: the table is as wide as the columns' sizes add up to, but it still lays its columns out by their content, so a column can render wider or narrower than its `size`. Until the table is measured, on the server and before hydration, pinned columns stick at their summed sizes. The last pinned column casts an inset `shadow-[inset_±3px_0_8px_-8px]` along its inner edge. In a grouped header, the header's and footer's group rows are built per pinned region, so a group whose columns are pinned and unpinned, or pinned to both sides, splits at each pinned edge: each part heads only its own columns, sticks with them at its first column's offset on the left or its last's on the right, and repeats the group's label. The part over a side's last pinned column casts its shadow too. A group's own controls, such as its `meta.tooltip` trigger, render once, in its first pinned part, or its first part if none is pinned. Each row's checkbox or radio is named "Select row N", where N numbers the rows shown from 1, top to bottom in the current sort, counting expanded sub-rows; `selection.rowLabel` renames them, as a function of the row, e.g. `` rowLabel: (row) => `Pilih ${row.original.name}` ``, or as a string, which gives every row the same name again. In `selection`, `selectAllLabel` renames the select-all checkbox ("Select all rows", e.g. `selectAllLabel: "Pilih semua baris"`), `clearLabel` the radio column's reset button ("Clear selection", e.g. `clearLabel: "Kosongkan pilihan"`), and `columnLabel` the selection column's visually hidden header ("Select", e.g. `columnLabel: "Pilihan"`). The nested-row toggle is named "expand row", which `nest.expandLabel` (a string or a function of the row) renames, e.g. `expandLabel: "Kembangkan baris"`, and its `aria-expanded` says whether the row is expanded. The icons of the reset button and the nested-row toggle are hidden from assistive technology too. A header tooltip's trigger is TableTooltip's, with its hit area of at least 24×24 (24×26 beside a sort or widen button, whose row stretches the trigger to 18px high), which meets the sort or widen button before it edge to edge without covering it. It's named "Tooltip", which the column's `meta.tooltipLabel` renames, e.g. `tooltipLabel: "Maklumat"`. The sort button is named "Sort by {header}" and the widen button "Widen {header}", where `{header}` is the text the column's header renders, whether `header` is a string, a function or left out ("Sort column" and "Widen column" when it renders no text). The column's `meta.sortLabel` and `meta.widenLabel` replace the whole name, e.g. `sortLabel: "Isih mengikut Jawatan"` and `widenLabel: "Lebarkan Nama"`; their icons are hidden from assistive technology. The primary sort column's header, the first in the sort, has `aria-sort` (`ascending` or `descending`), and the others in a Shift+click multi-sort have none. The widen button has `aria-pressed`. Each column header is named by its own text alone, not by the buttons and tooltip trigger inside it, and the selection column's by its `columnLabel`. In `radio` mode, a table's row radios share one `name`, so they're one radio group and the table is one Tab stop: the selected row, or the first row that can be selected while none is selected or the selected row can no longer be selected. The arrow keys move between the rows that can be selected, selecting each and wrapping from the last to the first, and stay within the table. The name is generated per table with `useId()`, and `selection.name` replaces it, e.g. `name: "pegawai"`; it must be unique within its form, because tables that share a name share one group. Inside a `<form>`, the table submits its selected row as `<name>=<row id>`, and nothing while no row is selected or once the selected row can no longer be selected, because a disabled radio isn't submitted. The reset button shows only while a row is selected, is a Tab stop of its own before the rows, and is `type="button"`, so it doesn't submit a form. The radios' disabled looks follow the general radio rule: a selected row that can no longer be selected keeps `primary-600` at 30% with its dot, and a row that can't be selected is `bg-washed` at full opacity inside its `otl-gray-200` border, with no dot. The `selection`, `nest` and column `meta` options never reach the DOM, except `selection.name`, which becomes the row radios' `name`. Its header and body cells render no ids, so tables never repeat an id on a page, even with the same column ids, or take one of yours, such as `name`. Don't select a cell by id; select it by its position, role or text. A page that hydrates several React roots should give each its own `identifierPrefix`, because each table's other ids, such as its header labels', come from `useId()`.

### Overlays

- **Dialog / Alert dialog** (`dialog-*`). A centred `bg-white` panel with an `otl-gray-200` border and `rounded.lg`, at least 300px wide. It spans the screen minus 36px (18px each side) and stops at 512px from `sm:`, at 800px with `size="large"` on DialogBody, which the guideline gives a dialog that holds a form, and at 400px for an alert dialog. A `max-w-*` in `className` changes that, behind `sm:`. It is at least 72px tall when it has the close control, and never taller than the screen minus 36px. When its content is, the dialog scrolls, and opens at its top. A Dialog's header, footer and close control stay in view as it does, when the header and footer are DialogBody's own children, not inside a wrapper such as a `<form>`. A stuck one takes the dialog's fill, and one without its border shows a 1px `otl-gray-200` line while content passes under it. When they leave the content less than 100px, as at 400% zoom, the footer scrolls with it, and then the header and the close control. `className="static"` on DialogHeader or DialogFooter lets it scroll always; the close control goes with the header. An alert dialog scrolls as a whole, and with no status icon above it, its text wraps clear of the close control. When the control that would take focus is out of view at the top, or behind the footer, the dialog itself takes it, with a 3px inset `fr-primary` ring. Behind it is a black @ 50% overlay. It has `shadow-card`. The close control is a small icon-only `default-outline` button, top-right, named "Close"; `closeLabel` on DialogBody or AlertDialogContent renames it, e.g. `closeLabel="Tutup"`. The cross inside it is hidden from assistive technology (`aria-hidden`). `hideClose` removes it. The header (24px padding) has an optional `otl-gray-200` bottom border. The title is Semibold `body-lg` `txt-black-900`, and the description is `body-sm` `txt-black-700`. Alert dialogs take an optional `variant`: `default` (no icon), `info`, `success`, `warning` or `danger`. It defaults to `default`. The last four lead with a 42px status icon in that colour, 16px above the text (`dialog-icon-*`; `info` uses `dialog-icon-primary`). The status icon is hidden from assistive technology (`aria-hidden`), so the title or the description says what kind of message it is. For something that has happened, or is about to, the title starts with the variant's name (Information, Success, Warning, or Error for `danger`), e.g. `Ralat: Borang tidak dihantar`, or its wording says it. Before an action that can't be undone, also `danger`, the title asks and the description says that it can't be undone, e.g. `Padam draf ini?` with `Tindakan ini tidak boleh dibatalkan.` Footer actions align `start`, `full` or `end` (the guideline's Left, Full, Right, default end), stack full-width below `sm:`, and can take an `otl-gray-200` top border. `start` draws its children in reverse, so the action written last, usually the primary, comes first, and an `action` comes after them. It renders them in that order too, in the DOM and on screen, not with a `-reverse` direction, so Tab, screen readers and focus at open follow the screen. A component of your own that renders several actions is one child, so its actions keep their own order. **Roles.** An alert dialog is `role="alertdialog"` for every Variant, and a dialog is `role="dialog"`; a `role` the author passes replaces either (ADR-0017). **Names.** Screen readers announce a dialog or an alert dialog by its title (DialogTitle or AlertDialogTitle, an `<h2>`), and read its DialogDescription or AlertDialogDescription as its description. It has no default name, so always give it a title with text. Where the design shows no title, hide it with `className="sr-only"`, e.g. `<DialogTitle className="sr-only">` straight inside DialogBody. An `aria-label` on DialogBody or AlertDialogContent names it only when it has no title; an `aria-labelledby` replaces the title's name. **Focus.** Closing either returns focus, without scrolling, to what opened it: the trigger pressed, whichever of several it was, or the control that set `open`; for a menu's item, the button that opened the menu; for a control in another dialog or popover that has gone, as when one step opens the next, what opened that one. If that has gone, as when the dialog deletes its row, focus moves to the next control, else the last one before it (ADR-0019). An `onCloseAutoFocus` that moves focus, or calls `preventDefault()`, decides instead. A press on the overlay that leaves the dialog open leaves focus where it was. **Which to use.** Confirmations, errors and other messages the user must respond to are alert dialogs, with an AlertDialogDescription holding the message as their `aria-describedby`. Forms and other interactive content go in Dialog.
- **Dropdown** (`dropdown-*`), the guideline's dropdown menu or context menu. A `bg-dialog` panel with an `otl-gray-200` border, 5px padding, `rounded.md`, `shadow-context-menu`, at least 160px wide. Items are Medium `text-sm` (= `body-sm`) `txt-black-700` with 16px icons and `rounded.xs`. The focused item, the one the arrow keys or the pointer move to, highlights `bg-washed-active` + `txt-black-900` with a 3px inset `fr-primary` ring, or `bg-danger-50` with a 3px inset `fr-danger` ring for the `danger` variant, whose text stays `txt-danger`. `disabled` on DropdownTrigger keeps the menu shut, and a disabled `<fieldset>` disables it as that prop does. With `asChild`, a `disabled` on the child, even `false` or `undefined`, overrides DropdownTrigger's, so set it on DropdownTrigger, and leave it off the child or give it the same value.
- **Select** (`select-*`). Trigger variants are `outline` (default) and `ghost`, the guideline's Default and Tertiary, with the same three sizes and padding as the button (default small). An `outline` trigger has a field's `bg-black-500` border (hover `bg-black-700`), and a transparent one when disabled. An optional `SelectLabel` prefix is `txt-black-500` (`txt-black-900` for multi-select), and a count badge is a primitive `primary-600` circle, 18/20/24px by size, with its count in `body-sm`, or `body-md` at large. It widens for a longer count and leaves the trigger's height as it is. A disabled trigger's prefix is `txt-black-disabled`: it follows the `:disabled` of the trigger it sits in, so it dims whether `disabled` or a disabled `<fieldset>` disables the trigger, and no `group` around the Select dims it. A non-empty string SelectValue `label` (`label="Fruit"`) is that prefix and also names the trigger and its open list, so the trigger is announced as "Fruit" with the selection, or the count in a multi-select, as its value. Without one, name the trigger with a Label (`htmlFor` and the matching `id` on SelectTrigger) or `aria-label`, in the page's language. A name you pass replaces the label's, so include the label's words in it; the label is then read as part of the value and doesn't name the list. A `className` or `style` on SelectValue styles only the value or placeholder, not the prefix, the count badge or the chevron, and does nothing on a multi-select that shows its count. The content panel is `bg-dialog` with an `otl-gray-200` border, `rounded.md`, `shadow-context-menu`, and a maximum height of 256/288/320px by size. Items are Medium `txt-black-700`, one step smaller than the trigger (`body-xs`/`sm`/`md`). The highlighted item, the one the arrow keys or the pointer move to, selected or not, takes `bg-washed-active` + `txt-black-900` with a 3px inset `fr-primary` ring, as Dropdown items do, and a selected item in a single Select shows a tick: a `txt-black-900` circle with a `txt-white` mark. Group labels are Semibold `body-xs` in `txt-black-500` (see Known Gaps). A SelectSeparator is a 1px `otl-gray-200` top border, the colour of the panel's border and SelectFooter's top line, so it shows in both themes and under forced colours. SelectHeader and SelectFooter hold only a short line of text that isn't needed to choose: the keyboard can't reach a control in them, and typing in a field there moves focus to a matching option. So put a Clear button for a multi-select beside the trigger, not in the footer, as the develop docs' Select page does: it sets `value` to `[]`, shows only while something is selected, and moves focus to the trigger as it's pressed, because it hides itself. Select has no search field, but typing while the list is open moves to the option that starts with what was typed. A disabled `<fieldset>` disables it as the `disabled` prop does.
- **Combobox** (`combobox-*`), the guideline's Select menu with controls in it. Its trigger is Select's, with the same variants, sizes, label and count badge, and so are its items, with the same tick. The panel is `bg-dialog` with an `otl-gray-200` border, `rounded.xl` and `shadow-context-menu`, 320px wide or as wide as the trigger, and holds a search field at the `top` (default) or `bottom` (`searchPosition`), the options, and with `multiple`, a Clear button under them while something is picked. `tags` shows the picked options as Pills in the search field, each with a button that removes it. Focus goes to the search field as it opens; the arrow keys move the highlight from there, Enter picks, Backspace in an empty field removes the last tag, Tab reaches the tags and the Clear button, and Escape closes. The search ignores case and accents. "No results" (`noResultsLabel`) is announced. Name it as a Select, and its panel and list take that name; set `searchLabel`, `clearLabel` and `removeLabel` in the page's language. Use it for a list that is too long to read through, or a `multiple` one that people need to clear; for a short list, use Select, whose list can't hold controls, because the keyboard can't reach them there.
- **Popover** is internal and hosts the date pickers, the Combobox and the WYSIWYG editor's link pop-up: a `bg-dialog` panel with an `otl-gray-200` border, `rounded.md` and `shadow-context-menu`. The date pickers make it 304px wide with no padding, the Combobox gives it `rounded.xl`, and the link pop-up `rounded.lg`.

### Page-level

These frame the page; their responsive behaviour is under [Layout → Page frame](#page-frame).

- **SkipLink** (`Skiplink`, `skiplink`). A small `primary-outline` button (the entry mirrors `button-primary-outline`) that stays visually hidden until focused. It is fixed to the window (`fixed`), so when it has focus it appears 16px from the window's left edge and 44px from its top, however far the page is scrolled, at `z-[99]`, above the Navbar (`z-50`) and the page, with `shadow-context-menu`. Only an open dialog and toasts sit higher. It appears at once and hides at once when it loses focus: only its colours transition (`transition-colors`), on hover. It shows on any focus, from Tab or from script, such as CookieBanner moving focus to it as it closes, and whenever it shows, it shows its 3px `fr-primary` ring: it draws its own on `focus:` (`focus:ring-3 focus:ring-fr-primary`), since Button's shows on keyboard focus only. It hides when printed. Following it moves focus to its target, the page's `<main tabindex="-1">`, which shows no ring or outline: the page has already moved there, and a `<main>` isn't a control. The stylesheet hides the browser's outline on a focused `<main tabindex="-1">` only, so on any other target, such as an `<article>`, hide it with `outline-none`; an outline utility on the `<main>` wins. A wrapper with `contain: layout` (`contain-layout`) or a transform holds it inside the wrapper instead of the window.
- **Masthead** (`masthead-*`). The official-site banner: a `bg-washed` strip with the Malaysia flag, `body-sm` `txt-black-700` text, and a `txt-primary` "Here's how you know" trigger (`tracking-[-0.01em]`). Below `sm:` the trigger shows only its 16px chevron, on a `bg-otl-gray-200` fill (an off-label pairing). From `sm:` it shows its label with no fill, and from `xl:` its radius drops from `rounded.md` to `rounded.sm`. The flag and the chevron are hidden from assistive technology (`aria-hidden`): the title beside the flag already says whose site it is. The trigger expands a two-column explainer with 24px `txt-black-500` icons and `txt-black-900` Medium headings. It hides when printed. The trigger's text names it at every width: below `sm:` the text is visually hidden (`max-sm:sr-only`) but stays in the accessibility tree. Only a trigger with no children is named "Toggle masthead", which an `aria-label` replaces, e.g. `<MastheadTrigger aria-label="Kenal pasti begini" />`. Children with no text, such as an icon alone, need an `aria-label`. It is a page region named by its title: it renders `<div id="masthead" role="region">` with `aria-labelledby` pointing at its MastheadTitle's id, so always include a title. Screen readers announce a region named by the title's own text, in the page's language, e.g. "Portal Rasmi Kerajaan Malaysia". An `aria-label` or `aria-labelledby` on Masthead renames it, and `role="none"` opts out. The title names it once the page has hydrated: until then, or with no title at all, a Masthead the author hasn't named is a plain `<div>` with no role, outside every landmark. To have the region in server-rendered HTML too, pass `<Masthead role="region" aria-labelledby="masthead-title">` with `<MastheadTitle id="masthead-title">`, an id used once on the page. Don't pass `role="region"` without a name: it passes axe's `region` rule, but browsers don't expose it as a landmark.
- **Navbar** (`navbar-*`). The page's `<header>` landmark, with a `<nav>` inside: a sticky `bg-white` bar with an `otl-gray-200` bottom border and `shadow-button`, 64px tall (56px below `md:`), with 24px side padding (18px below `md:`), capped at 1280px. It hides when printed. The agency logo slot sits on the left, with the agency name in Semibold `body-lg` **Poppins** (`font-heading`) `txt-black-900`, at most 200px. A long name drops to `body-xs` with `leading-[14px]` (12/14, **off-scale**) across two lines. Menu items are Medium `body-sm` `txt-black-700` and highlight `bg-washed-active`, and an open dropdown trigger stays `bg-washed-active`; their text doesn't change. In light that fill is only 1.10:1 against the bar, so an open trigger's turned chevron and its panel are what show it, and nothing else marks a hovered item. Dropdown items are Regular `text-sm` (= `body-sm`) with `rounded.xs`. From `xl:` up, dropdowns open 8px below their trigger as `bg-white` panels at least 220px wide, with 6px padding and `shadow-context-menu`. Below `xl:`, a `bg-dialog` mobile menu with an `otl-gray-200` border opens over a black @ 50% overlay, with dropdown items indented 12px and ending where the top-level items end. From `xl:` up, a mouse resting on a dropdown trigger opens its dropdown and moving away closes it; in the mobile menu only a press or the keyboard opens, switches or closes one, because each change moves the items below it. The mobile menu's list starts at the header's bottom. It's never taller than 80% of the window's height, and wherever there is room below the header it ends above the window's bottom, even when a Masthead above the header pushes it down; longer menus scroll inside it. An item that Tab scrolls to stops 12px inside the list's edge, so its whole focus ring shows. NavbarMenu's `<nav>` is named "Main"; an `aria-label` on NavbarMenu renames it, e.g. `aria-label="Utama"`, or `aria-labelledby` names it from a heading. Below `xl:`, the mobile menu opens inside the `<nav>`, so its links are in that landmark too, and the `<nav>` is hidden while the menu is closed (`max-xl:invisible`), as it has no links to show then. The mobile menu's toggle in NavbarAction is named "Menu", open or closed, and says whether the menu is open with `aria-expanded`; while the menu is open, its `aria-controls` names the menu. Its icon is hidden from assistive technology (`aria-hidden`). Screen readers announce the menu's panel as a dialog named after the toggle: its `aria-labelledby` points at the toggle, so it is "Menu" too. An `aria-label` on NavbarAction renames both the toggle and the panel, e.g. `aria-label="Navigasi"`, and the toggle still says whether the menu is open; an `aria-labelledby` on NavbarAction names both from the elements it points at. Opening the menu from the toggle moves focus to the menu's first item, whatever kind of control it is; the menu's panel never takes focus. While the menu is open, Tab and Shift+Tab cycle through its items in DOM order, an open dropdown's links included, and the toggle; the header's other controls and the page stay out of the cycle. Escape, a press on the overlay and the toggle close it and return focus to the toggle; with a dropdown open, the first Escape closes only the dropdown. A press elsewhere on the page closes it and leaves focus where it was pressed.
- **Footer** (`footer-*`). `bg-gray-50` with an `otl-gray-200` top border and `body-sm` text. It sets no text colour; its links are `txt-black-700` (`footer-link`). It hides when printed. Its parts are `FooterSection` (the grid, with an `otl-gray-200` bottom border), `SiteInfo` (a plain first column), `FooterLogo` (the agency `logo` slot and the agency name, `logoTitle`, in Semibold `body-md` **Poppins** (`font-heading`) `txt-black-900`), `SiteLinkGroup` (a `<nav>` landmark over up to 8 links; `linkCount` changes the cap) and `SiteLink` (links that underline and turn `txt-black-900` on hover). In a group, each link is one line and only as wide as its text, up to its column, so its focus ring and click area are too; a longer title fills the column and is cut with an ellipsis. `className="w-full"` on a `SiteLink` makes it fill its column instead. A string `groupTitle` renders as Semibold `txt-black-900` text, not a heading (`footer-group-title`), and names its `<nav>` unless you pass an `aria-label`. Give each group a distinct title. An element `groupTitle` renders as given and names nothing: for a heading, pass e.g. `<h2 id="services-title">` and set `aria-labelledby="services-title"` on the group.
- **AnnounceBar** (`announce-bar`), the guideline's Phase Banner. A Tag followed by `text-sm` (= `body-sm`) `txt-black-700` text, with 8px vertical padding and an optional `otl-gray-200` bottom border. The Tag's size is left to the author.
- **CookieBanner** (`cookie-banner-*`). A `bg-white` card with an `otl-gray-200` border, `rounded.lg` and `shadow-card`, fixed to the bottom of the window: across it with 18px margins below `md:`, and 500px wide in the bottom-left corner with 24px margins from `md:` up (see [Page frame](#page-frame)). It leaves its bottom margin and at least 100px at the window's top, clear of the Navbar; longer content scrolls inside it. It has a Semibold `body-md` title, a `body-sm` description, and a `medium` `primary-outline` action row that stacks below `sm:`. A preferences view adds checkboxes. The close button is a 16px cross 16px from the top-right corner, named "Close"; `closeLabel` renames it, e.g. `closeLabel="Tutup"`. The cross is hidden from assistive technology (`aria-hidden`). It slides up from the bottom over 400ms. It is a page region, not a dialog: a `<section>` named by its CookieBannerTitle (an `<h2>`, or with `asChild` your own heading, which keeps its own `id`), so always give it a title; an `aria-label` or `aria-labelledby` you pass takes precedence. It renders in place, with no portal, and only in the browser, never on the server. Render it first in `<body>`, before SkipLink. It doesn't block the page, and only its own close controls close it: a CookieBannerClose (Accept, Reject or Save) and the cross. Escape, a press outside it and focus leaving it don't. Opening it moves focus to the banner only right after a visitor action, such as a press on a "Cookie settings" control; opening it on page load leaves focus where it is. Opened from the keyboard, the banner draws a 3px inset `fr-primary` focus ring while it holds focus; opened with a click, it draws none. Tab moves into and out of it in DOM order. It always opens in the default view, and switching views moves focus into the view it shows. Closing it with focus inside moves focus back to what had focus when a visitor action opened it, if that's still in the page, else to the first focusable element after the banner (SkipLink, in the page frame), else to `<body>`. None of these focus moves scrolls the page. While it's shown, it sets an inline `scroll-padding-bottom` on `<html>` and `padding-bottom` on `<body>` to its height plus its bottom offset, so a focused control scrolls into view above it. It keeps both up to date as it resizes. When it closes or unmounts, it puts back the inline values that were there before, your own included. `modal` is deprecated and does nothing.

## Do's and Don'ts

### Do

- Use the `@amerfathullah/myds-react` component before hand-building one.
- Build new UI with semantic tokens. The colour guideline says primitives "do not have a corresponding dark mode variant".
- Choose a token by what the pixel _is_, whatever the utility: a surface takes `bg`, a glyph or icon takes `txt`, a line, edge or ring takes `otl`, and focus takes `fr`.
- Use the `text-body-*` and `text-heading-*` classes in new UI.
- Set `text-heading-*` on `<h1>` to `<h6>`, which are in Poppins already, or add `font-heading` to it elsewhere. Use Inter (`font-body`) for body and rich text.
- Open every page with SkipLink first after CookieBanner, outside any `<header>` and never inside a `<nav>`, then the Masthead with its MastheadTitle, which makes it a region named by that title (see [Page-level → Masthead](#page-level)), and the Navbar.
- Put agency identity only in the Navbar and Footer logo slots.
- Show keyboard focus on every focusable control with the 3px `fr-primary` ring (`focus-visible:ring-3 focus-visible:ring-fr-primary`), and hide the browser's outline with `outline-hidden` behind the ring's own Tailwind variant: `focus-visible:outline-hidden`, or `focus:outline-hidden` where the ring is on `focus:`, as on a control you type into. Leave it off elements that can't take focus, unless one draws the ring for a control, as the Switch's track does; then gate it on that control's focus, as with `peer-focus-visible:outline-hidden`. A bare `outline-hidden` shows its forced-colours outline at rest too. The exception is an invalid input, textarea, date field, time field, WYSIWYG editor or Input OTP, whose focus ring is `fr-danger`.
- On a filled control, draw a 2px ring outside a 2px `fr-gap` band, behind the ring's own variant, and behind the state that fills the control where a state does, e.g. `data-[state=checked]:focus-visible:ring-2 data-[state=checked]:focus-visible:ring-offset-2 data-[state=checked]:focus-visible:ring-offset-fr-gap`. Never leave a `ring-offset-*` width bare, or without `ring-offset-fr-gap`: `shadow-button` draws an offset at rest, and Tailwind colours an uncoloured one white, a white band in dark.
- Restyle a library control's focus behind the variant it rings on: `focus-visible:`, or `peer-focus-visible:` in ToggleThumb's `className`, which styles the Switch's track; `focus:` only on the controls you type into and the SkipLink. A `focus:` ring or band class on any other control doesn't apply on keyboard focus: the library merges class names with tailwind-merge, which doesn't merge it with the control's own `focus-visible:` class, and the stylesheet puts `focus-visible:` rules after `focus:` ones, so the control's own wins. For example, `<Button className="focus-visible:ring-0">` removes the ring, and `focus:ring-0` doesn't.
- Use primary for the one primary action on a view.
- Keep motion simple and functional; every motion needs a purpose.

### Don't

- Don't recolour primary to match an agency.
- Don't rebuild or restyle the Masthead, or remove its flag.
- Don't use Poppins in body text or rich text.
- Don't borrow a token from another role for its colour, such as `bg-txt-*` to fill a surface.
- Don't style new UI with primitives or inline hex.
- Don't use Tailwind's default text sizes (`text-xs`, `text-sm`, `text-lg`, …) in place of the body and heading scale.
- Don't use the steps of Tailwind's own shadow scales, such as `shadow-lg`, bare `shadow`, `inset-shadow-sm`, bare `drop-shadow` or `text-shadow-md`: the preset clears all four scales, so their steps generate nothing; see Elevation & Depth. Use `shadow-button`, `shadow-card` or `shadow-context-menu`, or no class for no shadow.
- Don't use weights above Semibold 600.
- Don't use status colours decoratively.

## Iteration Guide

1. Work on one component at a time and reference its `{components.*}` key.
2. Reach for the React component first; hand-style only what the library lacks.
3. Use `{token.refs}` and semantic token classes, never inline hex.
4. Check every change in both themes by toggling `.dark` on the root.
5. Give a state (hover, disabled, checked, invalid) its own styling only where a distinct token exists. Show focus on every focusable control with the 3px `fr-primary` ring, or `fr-danger` on an invalid input, textarea, date field, time field, WYSIWYG editor or Input OTP. On a filled control, draw the ring 2px outside a 2px `fr-gap` band.
6. When unsure about emphasis, step up the type scale before reaching for colour.

## Known Gaps

Each entry opens with its kind. A **Divergence** is something the guideline and the library both define with different values; this file prints the library's. One marked **deliberate** is kept on purpose, and its entry says why; don't "fix" it. Any other is to be closed, normally by changing the library to match the guideline (ADR-0026). A **Gap** is something only one of them defines. A **Defect** is a place where the library contradicts itself, described by what it actually renders.

### Colour

- **Divergence (deliberate):** the guideline's gray image gives `gray-500` as #71717A, which is also Tailwind 3's; the library's is #6B6B74. In light, `txt-black-500` text in the image's gray is 4.40:1 on `bg-washed`, under the 4.5:1 that WCAG AA asks of text, and in the library's it is 4.80:1. The guideline's Colour values table gives the library's.
- **Divergence (deliberate):** in dark, `txt-white-disabled` is `gray-900` @ 40%; the guideline's dark text image gives `white (40%)`. `txt-white` is `gray-900` in dark because the surface under it turns white, and white disabled text wouldn't show there. No component uses the token.
- **Divergence (deliberate):** the guideline tells designers to style with semantic tokens so that everything re-themes, but some components use primitives, which stay the same colour in dark. These are button fills and their counters, checkbox, radio, the date-picker selected day, the date- and time-field focused segments, the `line` tabs' bar, the search-bar submit button, the counter of Select and Combobox, a Panel's fills, a Multistep's circles and lines, data-table selection, the switch's checked track and its thumb (`white`), the white spinner, and tag borders. The preset's base layer also colours a bare border and an unstyled placeholder with primitives (see Theming). The components keep their primitives for two reasons ([#631](https://github.com/amerfathullah/myds-design-md/issues/631)). The guideline's own dark images draw these colours: they match for the filled buttons, checkbox, radio, the date-picker selected day, the `line` tabs' bar, the search-bar submit button, Select's counter, Panel, tag borders, and the switch's checked track and thumb. Multistep has no image, but its guideline page says that its colours are primitives. And white labels on the button fills pass the 4.5:1 that WCAG AA asks of text, 5.17:1 on `primary-600` and 4.83:1 on `danger-600`, where on the dark theme's `bg-primary-600` and `bg-danger-600` they would be 2.91:1 and 2.77:1. The filled buttons' counters, Combobox's counter, the data table's selected radio and the white spinner weren't checked against an image. They stay in step with the parts they go with: the filled buttons, Select's counter and Radio. The Date field's focused segment has its own entry below, as its images draw another blue, and the Time field's is the `primary-600` that its guideline page gives.
- **Divergence (deliberate):** in light, `txt-danger` is `danger-700`; the guideline's text images give `danger-600`, which is 4.83:1 on the page but 4.39:1 on `bg-washed` and 4.41:1 on `bg-danger-50`, under the 4.5:1 that WCAG AA asks of text. `danger-700` is at least 5.89:1 on all three. `txt-danger-disabled` keeps the guideline's `danger-600` @ 40%. In dark both use `danger-400`, as the guideline does.
- **Divergence (deliberate):** in light, `txt-black-disabled` is `gray-600` @ 40%; the guideline's text image labels it `gray-600 (20%)`. The image draws its sample text at about 40%, though, and labels the dark one `gray-400 (40%)`, as built, so the label is what's wrong.
- **Divergence (deliberate):** the guideline gives a highlighted menu item only a fill. Its "Menu list state" images draw a Select's or Dropdown's highlighted item `bg-washed-active` with `txt-black-900` text and no ring, and its SearchBar page gives the highlighted result ("Search result hover state") only `bg-washed`, which its dark search image draws the same colour as its panel. No fill reaches 3:1: a Select item's or `default` Dropdown item's `bg-washed-active` is 1.13:1 against the `bg-dialog` panel in dark and 1.10:1 in light, a `danger` Dropdown item's `bg-danger-50` 1.04:1 and 1.09:1, with its `txt-danger` text unchanged, and a SearchBar result's `bg-washed` 1.055:1 against the `bg-white` panel in dark and 1.10:1 in light, where DOM focus stays in the input. So the library keeps each fill and adds a 3px inset ring, `fr-primary`, or `fr-danger` on a `danger` Dropdown item, which contrasts at least 5.9:1 with the fill and the panel in both themes ([#269](https://github.com/amerfathullah/myds-design-md/issues/269), [#270](https://github.com/amerfathullah/myds-design-md/issues/270)). Radix and cmdk move the highlight with the pointer as well, so a hovered item shows the ring too.
- **Divergence (deliberate):** the guideline's Tabs images mark a selected `pill` or `enclosed` tab with only a fill, `txt-black-900` text and, on `enclosed`, a faint edge. As built, none of the fills or the `enclosed` border reaches 3:1: `pill`'s `bg-washed-active` is 1.10:1 against the page in light and 1.19:1 in dark, and `enclosed`'s `bg-dialog-active` 1.10:1 and 1.13:1 against its `bg-washed` list, where its `otl-gray-200` border is 1.15:1 and 1.13:1. The text colours of a selected and an unselected tab are 3.36:1 apart in light but 2.56:1 in dark, and a hovered tab's text is the selected tab's colour. So the library keeps all of these and adds a 2px `txt-primary` line under the selected tab's label, at least 4.7:1 with its fill in both themes ([#503](https://github.com/amerfathullah/myds-design-md/issues/503)). It isn't the `line` variant's `primary-600`, which is 2.88:1 on the dark fills.
- **Divergence (deliberate):** the guideline's "pagination-numbers" images mark the current page with only a `bg-washed-active` fill and a `txt-black-900` number, which is `txt-black-700`, like the others, while focused. The fill is 1.10:1 against the page in light and 1.19:1 in dark, and the number 1.70:1 and 1.48:1 against the others. In dark, a hovered page's fill is the same as the current one's. So the library keeps both, the number `txt-black-900` while focused too, and adds a 1px `bg-black-700` border, at least 9.5:1 with the page and the fill in both themes ([#580](https://github.com/amerfathullah/myds-design-md/issues/580)). It isn't the `bg-black-500` of an unchecked checkbox, which is 2.82:1 on the dark fill.
- **Divergence (deliberate):** the guideline's Checkbox, Radio and Switch images draw an unchecked checkbox or radio with only a faint outline, slightly darker while hovered, and a switch that's off with only a faint track. In the library's tokens those are `otl-gray-200` and `otl-gray-300`, 1.27:1 and 1.48:1 against the page in light and 1.19:1 and 1.70:1 in dark, and an empty box or circle has nothing else to show that it's there. So the library gives all three, and a data table's row radios, a 1px `bg-black-500` border, 5.28:1 in light and 3.36:1 in dark, and `bg-black-700` while hovered, 10.44:1 and 11.99:1 ([#520](https://github.com/amerfathullah/myds-design-md/issues/520)). The switch keeps its track's fills: a `gray-500` track would be 1.02:1 against the checked one. Its white thumb is still 1.27:1 on the off track in light, where the pale or solid track shows the state. Disabled controls stay as faint as the guideline draws them.
- **Divergence (deliberate):** the guideline's Text Input, Password input, Search bar, Date field and Select images draw a field with only a faint outline, slightly darker while a search bar or Select is hovered, and pale red when it's invalid. In the library's tokens those are `otl-gray-200`, `otl-gray-300` and `otl-danger-300`: 1.27:1, 1.48:1 and 1.90:1 against the page in light, and 1.19:1, 1.70:1 and 2.74:1 in dark. An empty field with no placeholder or icon has nothing else to show that it's there. So the library gives Input, Password input, Textarea, the WYSIWYG editor, the Combobox's trigger and search field, Date field, Time field, Input OTP's slots, Search bar, the `outline` Select trigger and the date pickers' triggers a 1px `bg-black-500` border, 5.28:1 in light and 3.36:1 in dark, and `bg-black-700` while hovered on those with a hover border, 10.44:1 and 11.99:1. An invalid one's is `bg-danger-600`, 4.83:1 and 6.40:1, as `otl-danger-300` would be fainter than a valid field's ([#582](https://github.com/amerfathullah/myds-design-md/issues/582)). Disabled fields stay as faint as the guideline draws them.
- **Divergence (deliberate):** the guideline's "Grouped menu items" image draws a group title in `gray-400`, which is 2.56:1 on the menu's `bg-dialog` in light, under the 4.5:1 that WCAG AA asks of text. In Select and Combobox it is `txt-black-500`, 5.28:1 in light. In dark that is `gray-400` too, 6.56:1 ([#631](https://github.com/amerfathullah/myds-design-md/issues/631)).
- **Divergence (deliberate):** the guideline's Date field images fill the segment being typed with `primary-500` (#3A75F6) in both themes, where its `white` text is 4.15:1, under the 4.5:1 that WCAG AA asks of text. DateField fills it with `primary-600`, 5.17:1, as TimeField does and the guideline's Time field page says.

### Typography

- **Divergence (deliberate):** two line heights are off the guideline's scale. A Navbar agency name that wraps is 12/14 where `body-xs` is 12/18, so its two lines fit the 56px header on a phone. A table cell is 14/33.11 where `body-sm` is 14/20, which is what gives a row its height.

### Layout

- **Divergence (deliberate):** the Footer switches to 4 columns at tablet (`md:grid-cols-4`); the guideline's tablet grid has 8. Each of the 4 is as wide as two of the 8, with the same 24px gap, so they line up.
- **Divergence (deliberate):** the Navbar collapses to its mobile menu below `xl` (1280); the guideline's desktop tier starts at 1024. Between the two, the mobile menu keeps a long menu from being squeezed beside the logo and the actions.

### Motion

- **Divergence (deliberate):** Toast closes after 5000ms by default, with the linear `animate-expire` bar; the guideline gives 3 seconds, and `linear.3000` for the bar. 3 seconds would leave less time to read it (see ADR-0020).

### Components

- **Divergence (deliberate):** the guideline's Search bar States focus the field when "/" is pressed. SearchBarInput does that only when you pass `shortcut="/"`, because WCAG 2.1.4 requires a way to turn a single-key shortcut off, and that control belongs to the site.
- **Divergence (deliberate):** the guideline's Password input images put a warning icon in the eye's place while the field is invalid. PasswordInput does so only while it is also empty, because the button that shows the password is most useful to someone correcting one.
- **Divergence (deliberate):** the guideline's File preview images draw a disabled preview's name and size at about 40%. FilePreview draws them `txt-black-500`, 4.80:1 on its `bg-washed` fill in light, because it's a list of files to read, not a disabled control, so WCAG AA asks 4.5:1 of it.

## Linting

`npx @google/design.md@0.5.0 lint DESIGN.md` reports zero errors. It warns on:

- orphaned tokens, because the front matter records every token the preset exposes, not only those its component entries name;
- `missing-primary`, because MYDS has no `primary` key (see Colors);
- the unknown sub-tokens `borderColor` and `fontWeight`, which the DESIGN.md format doesn't define but MYDS needs;
- the contrast pairs below, which fall short of the 4.5:1 that WCAG AA asks of text. The ratios are the linter's: it drops alpha rather than compositing it, so a pair with an alpha colour renders lower still. WCAG exempts disabled controls.

| Component                        | Pair                                         | Ratio  | Why it's expected                                                                             |
| -------------------------------- | -------------------------------------------- | ------ | --------------------------------------------------------------------------------------------- |
| `button-primary-fill-disabled`   | `white-disabled` on `bg-primary-disabled`    | 1.47:1 | Disabled                                                                                      |
| `button-danger-fill-disabled`    | `white-disabled` on `bg-danger-disabled`     | 1.45:1 | Disabled                                                                                      |
| `button-danger-outline-disabled` | `txt-danger-disabled` on `bg-white-disabled` | 4.39:1 | Disabled                                                                                      |
| `button-danger-ghost-disabled`   | `txt-danger-disabled` on `bg-white-disabled` | 4.39:1 | Disabled                                                                                      |
| `masthead-trigger`               | `txt-primary` on `otl-gray-200`              | 4.07:1 | The fill shows only below `sm:`, where the trigger is just its chevron, and an icon needs 3:1 |

The linter reads `motion:` from 0.5.0; 0.4.0 warns that it doesn't know the key. Versions before 0.2.0 fail on this file: they stop at the numeric `fontWeight` values and reject 8-digit hex colours.
