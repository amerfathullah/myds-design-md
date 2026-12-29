"use client";

import { WysiwygEditor } from "@amerfathullah/myds-react/wysiwyg-editor";

export const WysiwygEditorMalayExample = () => (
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
