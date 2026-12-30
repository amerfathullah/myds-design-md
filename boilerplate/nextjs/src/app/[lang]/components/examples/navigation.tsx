"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amerfathullah/myds-react/breadcrumb";
import { HomeIcon } from "@amerfathullah/myds-react/icon";
import {
  Multistep,
  MultistepDescription,
  MultistepItem,
  MultistepTitle,
} from "@amerfathullah/myds-react/multistep";
import { AutoPagination } from "@amerfathullah/myds-react/pagination";
import {
  Tabs,
  TabsContent,
  TabsCounter,
  TabsIcon,
  TabsList,
  TabsTrigger,
} from "@amerfathullah/myds-react/tabs";
import NextLink from "next/link";
import { useState } from "react";
import { getDictionary } from "@/dictionaries";
import { ComponentExamples, Example, type ExamplesProps } from "./example";

const en = {
  default: "Default",
  fill: "Filled",
  numbers: "With a button for each page",
  words: "With words",
  previous: "Previous",
  next: "Next",
  pagesNumbers: "Pages, by number",
  pagesWords: "Pages, one at a time",
  page: "Page {page}",
  more: "More pages",
  current: "This page",
  pill: "Pill",
  line: "Line",
  enclosed: "Enclosed",
  additions: "With an icon or a count",
  first: "First",
  second: "Second",
  third: "Third",
  shown: "What this tab shows",
  middle: "Part of the way through",
  invalid: "With a step to put right",
  steps: "Steps",
  progress: "Step 2 of 3",
  completed: "Completed",
  error: "Error",
  optional: "Optional",
};
const ms: typeof en = {
  default: "Lalai",
  fill: "Berisi",
  numbers: "Dengan butang untuk setiap halaman",
  words: "Dengan perkataan",
  previous: "Sebelumnya",
  next: "Seterusnya",
  pagesNumbers: "Halaman, mengikut nombor",
  pagesWords: "Halaman, satu demi satu",
  page: "Halaman {page}",
  more: "Halaman lain",
  current: "Halaman ini",
  pill: "Pil",
  line: "Garisan",
  enclosed: "Berbingkai",
  additions: "Dengan ikon atau bilangan",
  first: "Pertama",
  second: "Kedua",
  third: "Ketiga",
  shown: "Kandungan tab ini",
  middle: "Separuh jalan",
  invalid: "Dengan langkah yang perlu dibetulkan",
  steps: "Langkah",
  progress: "Langkah 2 daripada 3",
  completed: "Selesai",
  error: "Ralat",
  optional: "Pilihan",
};

export function NavigationExamples(props: ExamplesProps) {
  const { lang } = props;
  const text = { en, ms }[lang];
  const { navbar } = getDictionary(lang);
  return (
    <>
      <ComponentExamples component="breadcrumb" {...props}>
        {(["default", "fill"] as const).map((variant) => (
          <Example key={variant} title={text[variant]}>
            <Breadcrumb variant={variant} aria-label={text[variant]}>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <NextLink href={`/${lang}`}>{navbar.home}</NextLink>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{text.current}</BreadcrumbPage>
              </BreadcrumbItem>
            </Breadcrumb>
          </Example>
        ))}
      </ComponentExamples>

      <ComponentExamples component="pagination" {...props}>
        <PaginationExamples text={text} />
      </ComponentExamples>

      <ComponentExamples component="tabs" {...props}>
        {(["pill", "line", "enclosed"] as const).map((variant) => (
          <Example key={variant} title={text[variant]}>
            <Tabs variant={variant} defaultValue="first">
              <TabsList aria-label={text[variant]}>
                {(["first", "second", "third"] as const).map((tab) => (
                  <TabsTrigger key={tab} value={tab}>
                    {text[tab]}
                  </TabsTrigger>
                ))}
              </TabsList>
              {(["first", "second", "third"] as const).map((tab) => (
                <TabsContent key={tab} value={tab} className="py-3">
                  {text.shown}: {text[tab]}
                </TabsContent>
              ))}
            </Tabs>
          </Example>
        ))}
        <Example title={text.additions}>
          <Tabs defaultValue="first">
            <TabsList aria-label={text.additions}>
              <TabsTrigger value="first">
                <TabsIcon>
                  <HomeIcon />
                </TabsIcon>
                {text.first}
              </TabsTrigger>
              <TabsTrigger value="second">
                {text.second}
                <TabsCounter>5</TabsCounter>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="first" className="py-3">
              {text.shown}: {text.first}
            </TabsContent>
            <TabsContent value="second" className="py-3">
              {text.shown}: {text.second}
            </TabsContent>
          </Tabs>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="multistep" {...props}>
        {(["middle", "invalid"] as const).map((state) => (
          <Example key={state} title={text[state]}>
            <Multistep
              current={2}
              aria-label={`${text.steps}: ${text[state]}`}
              progressLabel={text.progress}
              completedLabel={text.completed}
              invalidLabel={text.error}
            >
              <MultistepItem invalid={state === "invalid"}>
                <MultistepTitle href="#multistep">{text.first}</MultistepTitle>
              </MultistepItem>
              <MultistepItem>
                <MultistepTitle>{text.second}</MultistepTitle>
                <MultistepDescription>{text.optional}</MultistepDescription>
              </MultistepItem>
              <MultistepItem>
                <MultistepTitle>{text.third}</MultistepTitle>
              </MultistepItem>
            </Multistep>
          </Example>
        ))}
      </ComponentExamples>
    </>
  );
}

function PaginationExamples({ text }: { text: typeof en }) {
  const [page, setPage] = useState(3);
  const pages = 8;
  return (
    <>
      <Example title={text.numbers}>
        <AutoPagination
          aria-label={text.pagesNumbers}
          page={page}
          limit={1}
          count={pages}
          onPageChange={setPage}
          previousLabel={text.previous}
          nextLabel={text.next}
          pageLabel={(each) => text.page.replace("{page}", String(each))}
          ellipsisLabel={text.more}
        />
      </Example>
      <Example title={text.words}>
        <AutoPagination
          type="full"
          aria-label={text.pagesWords}
          page={page}
          limit={1}
          count={pages}
          onPageChange={setPage}
          previousLabel={text.previous}
          nextLabel={text.next}
          fullText={text.page.replace("{page}", `${page} / ${pages}`)}
        />
      </Example>
    </>
  );
}
