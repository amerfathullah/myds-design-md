"use client";

import { Backlink } from "@amerfathullah/myds-react/backlink";
import {
  Button,
  ButtonCounter,
  ButtonIcon,
} from "@amerfathullah/myds-react/button";
import { PlusIcon, TrashIcon } from "@amerfathullah/myds-react/icon";
import { Link } from "@amerfathullah/myds-react/link";
import { Spinner } from "@amerfathullah/myds-react/spinner";
import NextLink from "next/link";
import { SiteThemeSwitch } from "@/components/site-theme-switch";
import { getDictionary } from "@/dictionaries";
import { ComponentExamples, Example, type ExamplesProps } from "./example";

const en = {
  variants: "Variants",
  sizes: "Sizes",
  icons: "With an icon or a count",
  states: "Loading and disabled",
  underlines: "Underlines",
  colours: "Colours",
  newTab: "In a new tab",
  router: "With Next.js's link",
  themeNote: "The same switch as in the Navbar",
  save: "Save",
  add: "Add",
  remove: "Remove",
  messages: "Messages",
  loading: "Saving…",
  small: "Small",
  medium: "Medium",
  large: "Large",
  always: "Always",
  hover: "On hover",
  none: "Never",
  terms: "Terms of use",
  terms2: "Terms of use (opens in a new tab)",
  back: "Back to all components",
};
const ms: typeof en = {
  variants: "Varian",
  sizes: "Saiz",
  icons: "Dengan ikon atau bilangan",
  states: "Sedang memuat dan dilumpuhkan",
  underlines: "Garis bawah",
  colours: "Warna",
  newTab: "Dalam tab baharu",
  router: "Dengan pautan Next.js",
  themeNote: "Suis yang sama seperti dalam Navbar",
  save: "Simpan",
  add: "Tambah",
  remove: "Buang",
  messages: "Mesej",
  loading: "Sedang menyimpan…",
  small: "Kecil",
  medium: "Sederhana",
  large: "Besar",
  always: "Sentiasa",
  hover: "Apabila dituding",
  none: "Tiada",
  terms: "Terma penggunaan",
  terms2: "Terma penggunaan (dibuka dalam tab baharu)",
  back: "Kembali ke semua komponen",
};

const variants = [
  "primary-fill",
  "primary-outline",
  "primary-ghost",
  "default-outline",
  "default-ghost",
  "danger-fill",
  "danger-outline",
  "danger-ghost",
] as const;
const sizes = ["small", "medium", "large"] as const;

export function ButtonExamples(props: ExamplesProps) {
  const { lang } = props;
  const text = { en, ms }[lang];
  return (
    <>
      <ComponentExamples component="button" {...props}>
        <Example title={text.variants} isRow>
          {variants.map((variant) => (
            <Button key={variant} variant={variant} size="medium">
              {variant}
            </Button>
          ))}
        </Example>
        <Example title={text.sizes} isRow>
          {sizes.map((size) => (
            <Button key={size} size={size}>
              {text[size]}
            </Button>
          ))}
        </Example>
        <Example title={text.icons} isRow>
          <Button variant="default-outline" size="medium">
            <ButtonIcon>
              <PlusIcon />
            </ButtonIcon>
            {text.add}
          </Button>
          <Button
            variant="danger-outline"
            size="medium"
            iconOnly
            aria-label={text.remove}
          >
            <ButtonIcon>
              <TrashIcon />
            </ButtonIcon>
          </Button>
          <Button variant="default-outline" size="medium">
            {text.messages}
            <ButtonCounter>3</ButtonCounter>
          </Button>
        </Example>
        <Example title={text.states} isRow>
          <Button size="medium" aria-disabled>
            <Spinner color="white" />
            {text.loading}
          </Button>
          <Button size="medium" disabled>
            {text.save}
          </Button>
          <Button variant="default-outline" size="medium" disabled>
            {text.save}
          </Button>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="link" {...props}>
        <Example title={text.underlines} isRow>
          {(["always", "hover", "none"] as const).map((underline) => (
            <Link key={underline} href="#link" primary underline={underline}>
              {text[underline]}
            </Link>
          ))}
        </Example>
        <Example title={text.newTab} isRow>
          <Link href={`/${lang}/terms`} newTab primary>
            {text.terms2}
          </Link>
        </Example>
        <Example title={text.router} isRow>
          <Link asChild>
            <NextLink href={`/${lang}/terms`}>{text.terms}</NextLink>
          </Link>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="backlink" {...props}>
        <Example title={text.router} isRow>
          <Backlink asChild>
            <NextLink href={`/${lang}/components`}>{text.back}</NextLink>
          </Backlink>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="spinner" {...props}>
        <Example title={text.sizes} isRow>
          {sizes.map((size) => (
            <span key={size} className="flex items-center gap-2">
              <Spinner size={size} />
              {text[size]}
            </span>
          ))}
        </Example>
        <Example title={text.colours} isRow>
          <span className="bg-primary-600 flex items-center gap-2 rounded-md p-3 text-white">
            <Spinner color="white" />
            {text.loading}
          </span>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="theme-switch" {...props}>
        <Example title={text.themeNote} isRow>
          <SiteThemeSwitch names={getDictionary(lang).theme} />
        </Example>
      </ComponentExamples>
    </>
  );
}
