"use client";

// The Select pages' Clear button example (#547). A control inside the list
// can't be reached by keyboard, so the button is beside the Select.
import { useRef, useState } from "react";
import { Button, ButtonIcon } from "@amerfathullah/myds-react/button";
import { CrossIcon } from "@amerfathullah/myds-react/icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amerfathullah/myds-react/select";

// The example's words, in the page's language
const text = {
  eng: {
    fruit: "Fruit",
    clear: "Clear",
    clearFruit: "Clear fruit",
    apple: "Apple",
    banana: "Banana",
    grapes: "Grapes",
  },
  bm: {
    fruit: "Buah",
    clear: "Kosongkan",
    clearFruit: "Kosongkan buah",
    apple: "Epal",
    banana: "Pisang",
    grapes: "Anggur",
  },
};

export function SelectClearExample({
  lang = "eng",
}: {
  lang?: keyof typeof text;
}) {
  const words = text[lang];
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [fruit, setFruit] = useState(["apple", "banana"]);

  return (
    <div className="flex items-center gap-2">
      <Select multiple value={fruit} onValueChange={setFruit}>
        <SelectTrigger ref={triggerRef}>
          <SelectValue label={words.fruit} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">{words.apple}</SelectItem>
          <SelectItem value="banana">{words.banana}</SelectItem>
          <SelectItem value="grapes">{words.grapes}</SelectItem>
        </SelectContent>
      </Select>
      {fruit.length > 0 && (
        <Button
          variant="default-ghost"
          aria-label={words.clearFruit}
          onClick={() => {
            setFruit([]);
            triggerRef.current?.focus();
          }}
        >
          <ButtonIcon>
            <CrossIcon />
          </ButtonIcon>
          {words.clear}
        </Button>
      )}
    </div>
  );
}
