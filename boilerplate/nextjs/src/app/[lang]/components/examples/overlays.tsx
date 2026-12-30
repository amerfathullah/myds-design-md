"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@amerfathullah/myds-react/alert-dialog";
import { Button } from "@amerfathullah/myds-react/button";
import { Combobox } from "@amerfathullah/myds-react/combobox";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@amerfathullah/myds-react/dialog";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownItemIcon,
  DropdownTrigger,
} from "@amerfathullah/myds-react/dropdown";
import {
  DownloadIcon,
  EditIcon,
  TrashIcon,
} from "@amerfathullah/myds-react/icon";
import { Label } from "@amerfathullah/myds-react/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amerfathullah/myds-react/select";
import { places } from "@/application-form";
import { ComponentExamples, Example, type ExamplesProps } from "./example";

const en = {
  basic: "Basic",
  variants: "Variants",
  sizes: "Sizes",
  icons: "With icons, and one that deletes",
  one: "Choosing one",
  many: "Choosing several",
  disabled: "Disabled",
  default: "Default",
  info: "Information",
  success: "Success",
  warning: "Warning",
  danger: "Danger",
  small: "Small",
  medium: "Medium",
  large: "Large",
  open: "Open the dialog",
  title: "Share this application",
  about: "People with the link can see the application's status.",
  alertTitle: "Ask one question here",
  alertText: "Say what happens if they go on.",
  close: "Close",
  cancel: "Cancel",
  confirm: "Go on",
  menu: "Actions",
  edit: "Edit",
  download: "Download",
  delete: "Delete",
  language: "Language",
  choose: "Choose",
  state: "State",
  states: "States",
  search: "Search",
  noResults: "No results",
  clear: "Clear",
  remove: "Remove {name}",
};
const ms: typeof en = {
  basic: "Asas",
  variants: "Varian",
  sizes: "Saiz",
  icons: "Dengan ikon, dan yang memadam",
  one: "Memilih satu",
  many: "Memilih beberapa",
  disabled: "Dilumpuhkan",
  default: "Lalai",
  info: "Maklumat",
  success: "Berjaya",
  warning: "Amaran",
  danger: "Bahaya",
  small: "Kecil",
  medium: "Sederhana",
  large: "Besar",
  open: "Buka dialog",
  title: "Kongsi permohonan ini",
  about: "Orang yang mempunyai pautan boleh melihat status permohonan ini.",
  alertTitle: "Tanya satu soalan di sini",
  alertText: "Nyatakan apa yang berlaku jika diteruskan.",
  close: "Tutup",
  cancel: "Batal",
  confirm: "Teruskan",
  menu: "Tindakan",
  edit: "Ubah",
  download: "Muat turun",
  delete: "Padam",
  language: "Bahasa",
  choose: "Pilih",
  state: "Negeri",
  states: "Negeri-negeri",
  search: "Cari",
  noResults: "Tiada hasil",
  clear: "Kosongkan",
  remove: "Buang {name}",
};

const sizes = ["small", "medium", "large"] as const;
const languages = ["Bahasa Melayu", "English"];
const options = places.map((place) => ({ value: place, label: place }));

export function OverlayExamples(props: ExamplesProps) {
  const text = { en, ms }[props.lang];
  return (
    <>
      <ComponentExamples component="dialog" {...props}>
        <Example title={text.basic} isRow>
          <Dialog>
            <DialogTrigger>
              <Button variant="default-outline" size="medium">
                {text.open}
              </Button>
            </DialogTrigger>
            <DialogBody closeLabel={text.close}>
              <DialogHeader>
                <DialogTitle>{text.title}</DialogTitle>
              </DialogHeader>
              <DialogContent>
                <DialogDescription>{text.about}</DialogDescription>
              </DialogContent>
              <DialogFooter>
                <DialogClose>
                  <Button variant="default-outline" size="medium">
                    {text.cancel}
                  </Button>
                </DialogClose>
                <DialogClose>
                  <Button size="medium">{text.confirm}</Button>
                </DialogClose>
              </DialogFooter>
            </DialogBody>
          </Dialog>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="alert-dialog" {...props}>
        <Example title={text.variants} isRow>
          {(["default", "info", "success", "warning", "danger"] as const).map(
            (variant) => (
              <AlertDialog key={variant} variant={variant}>
                <AlertDialogTrigger>
                  <Button variant="default-outline" size="medium">
                    {text[variant]}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent closeLabel={text.close}>
                  <AlertDialogTitle>{text.alertTitle}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {text.alertText}
                  </AlertDialogDescription>
                  <AlertDialogAction>
                    <AlertDialogClose>
                      <Button variant="default-outline" size="medium">
                        {text.cancel}
                      </Button>
                    </AlertDialogClose>
                    <AlertDialogClose>
                      <Button
                        variant={
                          variant === "danger" ? "danger-fill" : "primary-fill"
                        }
                        size="medium"
                      >
                        {text.confirm}
                      </Button>
                    </AlertDialogClose>
                  </AlertDialogAction>
                </AlertDialogContent>
              </AlertDialog>
            ),
          )}
        </Example>
      </ComponentExamples>

      <ComponentExamples component="dropdown" {...props}>
        <Example title={text.icons} isRow>
          <Dropdown>
            <DropdownTrigger asChild>
              <Button variant="default-outline" size="medium">
                {text.menu}
              </Button>
            </DropdownTrigger>
            <DropdownContent align="start">
              <DropdownItem>
                <DropdownItemIcon>
                  <EditIcon />
                </DropdownItemIcon>
                {text.edit}
              </DropdownItem>
              <DropdownItem disabled>
                <DropdownItemIcon>
                  <DownloadIcon />
                </DropdownItemIcon>
                {text.download}
              </DropdownItem>
              <DropdownItem variant="danger">
                <DropdownItemIcon>
                  <TrashIcon />
                </DropdownItemIcon>
                {text.delete}
              </DropdownItem>
            </DropdownContent>
          </Dropdown>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="select" {...props}>
        <Example title={text.sizes} isRow>
          {sizes.map((size) => (
            <Select key={size} size={size} defaultValue={languages[0]}>
              <SelectTrigger aria-label={`${text.language}: ${text[size]}`}>
                <SelectValue label={text.language} placeholder={text.choose} />
              </SelectTrigger>
              <SelectContent>
                {languages.map((language) => (
                  <SelectItem key={language} value={language}>
                    {language}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
        </Example>
        <Example title={text.disabled} isRow>
          <Select size="medium" disabled>
            <SelectTrigger aria-label={text.language}>
              <SelectValue placeholder={text.choose} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">{text.choose}</SelectItem>
            </SelectContent>
          </Select>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="combobox" {...props}>
        <Example title={text.one}>
          <Label id="combobox-one-label" htmlFor="combobox-one">
            {text.state}
          </Label>
          <Combobox
            id="combobox-one"
            aria-labelledby="combobox-one-label"
            size="medium"
            options={options}
            placeholder={text.choose}
            searchLabel={text.search}
            noResultsLabel={text.noResults}
          />
        </Example>
        <Example title={text.many}>
          <Label id="combobox-many-label" htmlFor="combobox-many">
            {text.states}
          </Label>
          <Combobox
            id="combobox-many"
            aria-labelledby="combobox-many-label"
            size="medium"
            multiple
            tags
            defaultValue={["Johor", "Sabah"]}
            options={options}
            placeholder={text.choose}
            searchLabel={text.search}
            noResultsLabel={text.noResults}
            clearLabel={text.clear}
            removeLabel={(name) => text.remove.replace("{name}", name)}
          />
        </Example>
      </ComponentExamples>
    </>
  );
}
