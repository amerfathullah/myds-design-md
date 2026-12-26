"use client";

import {
  Label,
  Radio,
  RadioButton,
  RadioHintText,
  RadioItem,
  RadioLabel,
} from "@/components/myds";
import { ComponentProps, useId } from "react";

type Lang = "eng" | "bm";
type Text = Record<Lang, string>;
type Option = { value: string; label: Text; hint?: Text; disabled?: boolean };

const question: Text = {
  eng: "Select your preferred method of contact",
  bm: "Pilih cara untuk kami menghubungi anda",
};

const options: Option[] = [
  {
    value: "email",
    label: { eng: "Email", bm: "E-mel" },
    hint: {
      eng: "We will send notifications to your registered email address.",
      bm: "Kami akan menghantar pemberitahuan ke alamat e-mel anda yang berdaftar.",
    },
  },
  {
    value: "phone_call",
    label: { eng: "Phone Call", bm: "Panggilan telefon" },
    hint: {
      eng: "Our representative will call you on your provided phone number.",
      bm: "Wakil kami akan menghubungi anda di nombor telefon yang anda berikan.",
    },
  },
  {
    value: "text_message",
    label: { eng: "Text Message", bm: "Mesej teks" },
    hint: {
      eng: "You will receive SMS updates on your mobile phone.",
      bm: "Anda akan menerima kemas kini SMS pada telefon bimbit anda.",
    },
  },
  {
    value: "postal_mail",
    label: { eng: "Postal Mail", bm: "Surat pos" },
    hint: {
      eng: "Not available at the moment.",
      bm: "Tidak tersedia buat sementara waktu.",
    },
    disabled: true,
  },
  {
    value: "disable_notifications",
    label: { eng: "Disable Notifications", bm: "Nyahaktifkan pemberitahuan" },
  },
];

// `lang` picks the text. It isn't Radio's HTML attribute, so it stays here.
type ExampleProps = Omit<ComponentProps<typeof Radio>, "lang"> & {
  lang?: Lang;
};

// Each preview prefixes its ids with one of its own, so the several previews
// on a page never share an id, and each label points at its own radio
function Example({
  lang = "eng",
  shown,
  ...props
}: ExampleProps & { shown: Option[] }) {
  const id = useId();
  return (
    <div className="grid gap-3">
      <Label id={id} size={props.size} disabled={props.disabled}>
        {question[lang]}
      </Label>
      <Radio aria-labelledby={id} {...props}>
        {shown.map(({ value, label, hint, disabled }) => (
          <RadioItem key={value} disabled={disabled}>
            <RadioButton value={value} id={`${id}-${value}`} />
            <div className="grid">
              <RadioLabel htmlFor={`${id}-${value}`}>{label[lang]}</RadioLabel>
              {hint && <RadioHintText>{hint[lang]}</RadioHintText>}
            </div>
          </RadioItem>
        ))}
      </Radio>
    </div>
  );
}

export function RadioExample(props: ExampleProps) {
  return <Example {...props} shown={options} />;
}

export function RadioSimpleExample(props: ExampleProps) {
  return <Example {...props} shown={options.slice(0, 2)} />;
}
