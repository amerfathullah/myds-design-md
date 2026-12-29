import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WysiwygEditor } from "@amerfathullah/myds-react/wysiwyg-editor";
import { Label } from "@amerfathullah/myds-react/label";
import { createRender } from "../utils";

/**
 * ### Overview
 * A field for text with headings, lists and links.
 *
 * ### Usage
 * ```tsx
 * import { WysiwygEditor } from "@amerfathullah/myds-react/wysiwyg-editor";
 * import { Label } from "@amerfathullah/myds-react/label";
 *
 * <div className="flex flex-col gap-1.5">
 *   <Label asChild>
 *     <span id="announcement">Announcement</span>
 *   </Label>
 *   <WysiwygEditor
 *     aria-labelledby="announcement"
 *     name="announcement"
 *     placeholder="Write your announcement"
 *   />
 * </div>
 * ```
 */
const meta = {
  title: "@amerfathullah/myds-react/WysiwygEditor",
  component: WysiwygEditor,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof WysiwygEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample = () => (
  <div className="flex flex-col gap-1.5">
    <Label asChild>
      <span id="announcement">Announcement</span>
    </Label>
    <WysiwygEditor
      aria-labelledby="announcement"
      name="announcement"
      placeholder="Write your announcement"
    />
  </div>
);

const WithAValueExample = () => (
  <WysiwygEditor
    aria-label="Letter"
    defaultValue={`<h2>Office hours</h2><p>We are open from <strong>8 AM</strong>. <a href="https://www.malaysia.gov.my">Find an office</a>.</p>`}
  />
);

const InvalidAndDisabledExample = () => (
  <div className="flex flex-col gap-6">
    <div className="flex flex-col gap-1.5">
      <WysiwygEditor
        aria-label="Invalid letter"
        aria-describedby="letter-error"
        invalid
      />
      <p id="letter-error" className="text-body-sm text-txt-danger">
        Write your letter
      </p>
    </div>
    <WysiwygEditor
      aria-label="Disabled letter"
      defaultValue="<p>This letter has been sent.</p>"
      disabled
    />
  </div>
);

const InYourSitesLanguageExample = () => (
  <WysiwygEditor
    aria-label="Pengumuman"
    labels={{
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
      editLink: "Edit pautan",
      removeLink: "Buang pautan",
    }}
  />
);

// The story in the dark theme
const inDark = (Example: () => ReactNode) => () => (
  <div className="dark bg-bg-white p-6">
    <Example />
  </div>
);

export const Light: Story = createRender(DefaultExample);

export const WithAValue: Story = createRender(WithAValueExample);

export const InvalidAndDisabled: Story = createRender(
  InvalidAndDisabledExample,
);

export const InYourSitesLanguage: Story = createRender(
  InYourSitesLanguageExample,
);

export const Dark: Story = createRender(inDark(DefaultExample), "dark");

export const WithAValueDark: Story = createRender(
  inDark(WithAValueExample),
  "dark",
);

export const InvalidAndDisabledDark: Story = createRender(
  inDark(InvalidAndDisabledExample),
  "dark",
);

export const InYourSitesLanguageDark: Story = createRender(
  inDark(InYourSitesLanguageExample),
  "dark",
);
