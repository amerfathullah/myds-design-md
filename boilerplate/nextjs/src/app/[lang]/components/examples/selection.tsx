"use client";

import { Checkbox } from "@amerfathullah/myds-react/checkbox";
import { Label } from "@amerfathullah/myds-react/label";
import {
  Radio,
  RadioButton,
  RadioHintText,
  RadioItem,
  RadioLabel,
} from "@amerfathullah/myds-react/radio";
import { Toggle, ToggleThumb } from "@amerfathullah/myds-react/toggle";
import { ComponentExamples, Example, type ExamplesProps } from "./example";

const en = {
  states: "States",
  sizes: "Sizes",
  hints: "With hints",
  small: "Small",
  medium: "Medium",
  large: "Large",
  unticked: "Not ticked",
  ticked: "Ticked",
  some: "Some of the options under it are ticked",
  disabled: "Can't be changed",
  contact: "How should we contact you?",
  email: "Email",
  emailHint: "We reply within three working days",
  post: "Post",
  postHint: "Not available yet",
  off: "Off",
  on: "On",
};
const ms: typeof en = {
  states: "Keadaan",
  sizes: "Saiz",
  hints: "Dengan petunjuk",
  small: "Kecil",
  medium: "Sederhana",
  large: "Besar",
  unticked: "Tidak ditanda",
  ticked: "Ditanda",
  some: "Sebahagian pilihan di bawahnya ditanda",
  disabled: "Tidak boleh diubah",
  contact: "Bagaimanakah kami patut menghubungi anda?",
  email: "E-mel",
  emailHint: "Kami membalas dalam tempoh tiga hari bekerja",
  post: "Pos",
  postHint: "Belum tersedia",
  off: "Mati",
  on: "Hidup",
};

const sizes = ["small", "medium", "large"] as const;

export function SelectionExamples(props: ExamplesProps) {
  const text = { en, ms }[props.lang];
  const checkboxes = [
    { id: "unticked", checked: false },
    { id: "ticked", checked: true },
    { id: "some", checked: "indeterminate" },
  ] as const;
  return (
    <>
      <ComponentExamples component="checkbox" {...props}>
        <Example title={text.states}>
          {checkboxes.map(({ id, checked }) => (
            <div key={id} className="flex items-center gap-2">
              <Checkbox id={`checkbox-${id}`} defaultChecked={checked} />
              <Label htmlFor={`checkbox-${id}`}>{text[id]}</Label>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <Checkbox id="checkbox-disabled" defaultChecked disabled />
            <Label htmlFor="checkbox-disabled">{text.disabled}</Label>
          </div>
        </Example>
        <Example title={text.sizes} isRow>
          {(["small", "medium"] as const).map((size) => (
            <div key={size} className="flex items-center gap-2">
              <Checkbox id={`checkbox-${size}`} size={size} defaultChecked />
              <Label htmlFor={`checkbox-${size}`} size={size}>
                {text[size]}
              </Label>
            </div>
          ))}
        </Example>
      </ComponentExamples>

      <ComponentExamples component="radio" {...props}>
        <Example title={text.hints}>
          <p id="radio-contact" className="text-body-md">
            {text.contact}
          </p>
          <Radio aria-labelledby="radio-contact" defaultValue="email">
            <RadioItem>
              <RadioButton id="radio-email" value="email" />
              <div className="grid">
                <RadioLabel htmlFor="radio-email">{text.email}</RadioLabel>
                <RadioHintText>{text.emailHint}</RadioHintText>
              </div>
            </RadioItem>
            <RadioItem disabled>
              <RadioButton id="radio-post" value="post" />
              <div className="grid">
                <RadioLabel htmlFor="radio-post">{text.post}</RadioLabel>
                <RadioHintText>{text.postHint}</RadioHintText>
              </div>
            </RadioItem>
          </Radio>
        </Example>
        <Example title={text.sizes} isRow>
          {sizes.map((size) => (
            <Radio
              key={size}
              size={size}
              aria-label={text[size]}
              defaultValue={size}
            >
              <RadioItem>
                <RadioButton id={`radio-${size}`} value={size} />
                <RadioLabel htmlFor={`radio-${size}`}>{text[size]}</RadioLabel>
              </RadioItem>
            </Radio>
          ))}
        </Example>
      </ComponentExamples>

      <ComponentExamples component="toggle" {...props}>
        <Example title={text.states} isRow>
          {[
            { id: "off" as const },
            { id: "on" as const, defaultChecked: true },
            { id: "disabled" as const, disabled: true },
          ].map(({ id, ...state }) => (
            <span key={id} className="flex items-center gap-2">
              <Label htmlFor={`toggle-${id}`}>{text[id]}</Label>
              <Toggle id={`toggle-${id}`} {...state}>
                <ToggleThumb />
              </Toggle>
            </span>
          ))}
        </Example>
        <Example title={text.sizes} isRow>
          {sizes.map((size) => (
            <span key={size} className="flex items-center gap-2">
              <Label htmlFor={`toggle-${size}`}>{text[size]}</Label>
              <Toggle id={`toggle-${size}`} size={size} defaultChecked>
                <ToggleThumb />
              </Toggle>
            </span>
          ))}
        </Example>
      </ComponentExamples>
    </>
  );
}
