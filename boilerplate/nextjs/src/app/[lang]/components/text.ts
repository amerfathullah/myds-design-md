import { notFound } from "next/navigation";
import { isLanguage, type Language } from "@/dictionaries";
import type { Group } from "./groups";

// The components pages' text. It's here and not in the site's dictionaries, so
// that it goes when you delete this folder.

const en = {
  title: "Components",
  description:
    "Every component in the MYDS library, with its main variants and states.",
  notice: {
    title: "For your team, not for the public",
    text: "Use these pages while you build. Delete them before you launch, as the README says.",
  },
  /** Names the link to a component's guide. `{component}` is its name. */
  guide: "{component} guide",
  groups: {
    buttons: {
      title: "Buttons and links",
      description: "What people press to act, or to go somewhere.",
    },
    inputs: {
      title: "Form inputs",
      description: "Where people type, pick a date or add a file.",
    },
    selection: {
      title: "Selection controls",
      description: "How people choose, or turn something on.",
    },
    feedback: {
      title: "Feedback",
      description: "How the page tells people what happened or is happening.",
    },
    navigation: {
      title: "Navigation",
      description: "How people see where they are, and move on.",
    },
    data: {
      title: "Data display",
      description: "How the page shows information, and lists of it.",
    },
    overlays: {
      title: "Overlays",
      description: "What opens over the page.",
    },
    page: {
      title: "Page-level",
      description: "What goes around the content of every page.",
    },
  } satisfies Record<Group, { title: string; description: string }>,
};

export const componentsText: Record<Language, typeof en> = {
  en,
  ms: {
    title: "Komponen",
    description:
      "Setiap komponen dalam pustaka MYDS, dengan varian dan keadaan utamanya.",
    notice: {
      title: "Untuk pasukan anda, bukan orang awam",
      text: "Gunakan halaman ini semasa membina. Padamkannya sebelum pelancaran, seperti yang diterangkan dalam README.",
    },
    guide: "Panduan {component}",
    groups: {
      buttons: {
        title: "Butang dan pautan",
        description:
          "Perkara yang ditekan untuk bertindak atau ke tempat lain.",
      },
      inputs: {
        title: "Input borang",
        description: "Tempat untuk menaip, memilih tarikh atau menambah fail.",
      },
      selection: {
        title: "Kawalan pilihan",
        description: "Cara untuk memilih, atau menghidupkan sesuatu.",
      },
      feedback: {
        title: "Maklum balas",
        description:
          "Cara halaman memberitahu perkara yang telah atau sedang berlaku.",
      },
      navigation: {
        title: "Navigasi",
        description: "Cara untuk mengetahui kedudukan semasa, dan bergerak.",
      },
      data: {
        title: "Paparan data",
        description: "Cara halaman memaparkan maklumat, dan senarainya.",
      },
      overlays: {
        title: "Lapisan atas",
        description: "Perkara yang dibuka di atas halaman.",
      },
      page: {
        title: "Peringkat halaman",
        description: "Perkara di sekeliling kandungan setiap halaman.",
      },
    },
  },
};

/** The components pages' text, in the language of the address. */
export function getComponentsText(lang: string) {
  if (!isLanguage(lang)) notFound();
  return componentsText[lang];
}
