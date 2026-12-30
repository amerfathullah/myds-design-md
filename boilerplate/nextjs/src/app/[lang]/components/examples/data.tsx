"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@amerfathullah/myds-react/accordion";
import { Button } from "@amerfathullah/myds-react/button";
import {
  type ColumnDef,
  DataTable,
} from "@amerfathullah/myds-react/data-table";
import {
  Details,
  DetailsContent,
  DetailsTrigger,
} from "@amerfathullah/myds-react/details";
import { BlockQuote, InsetText } from "@amerfathullah/myds-react/inset-text";
import {
  SummaryList,
  SummaryListAction,
  SummaryListBody,
  SummaryListDetail,
  SummaryListHeader,
  SummaryListRow,
  SummaryListTerm,
} from "@amerfathullah/myds-react/summary-list";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@amerfathullah/myds-react/table";
import { ComponentExamples, Example, type ExamplesProps } from "./example";
import {
  TaskList,
  TaskListHint,
  TaskListItem,
  TaskListStatus,
  TaskListTitle,
} from "@amerfathullah/myds-react/task-list";

const en = {
  basic: "Basic",
  quote: "A quotation",
  one: "One open at a time",
  many: "Several open at once",
  actions: "With actions",
  total: "With a total",
  loading: "While it loads",
  empty: "With nothing to show",
  sorting: "Sorting and choosing rows",
  question: "Who can apply?",
  answer: "Anyone aged 18 or older.",
  question2: "What does it cost?",
  answer2: "It's free.",
  note: "You can't change an application once you have sent it.",
  words: "A quotation from someone, in their own words.",
  author: "Name of the person",
  taskDone: "Create an account",
  task: "Add your documents",
  taskHint: "A plan, as a PDF",
  taskLater: "Send your application",
  taskLaterHint: "Complete the other tasks first",
  completed: "Completed",
  incomplete: "Incomplete",
  notYet: "Cannot start yet",
  details: "Your details",
  name: "Name",
  email: "Email address",
  change: "Change",
  fees: "Fees",
  item: "Item",
  fee: "Fee (RM)",
  permit: "Permit",
  copy: "Printed copy",
  sum: "Total",
  nothing: "Nothing to show",
  state: "State",
  capital: "Capital",
  sort: "Sort by state",
  choose: "Choose {name}",
  chooseAll: "Choose all",
  choice: "Choose",
};
const ms: typeof en = {
  basic: "Asas",
  quote: "Petikan",
  one: "Satu dibuka pada satu masa",
  many: "Beberapa dibuka serentak",
  actions: "Dengan tindakan",
  total: "Dengan jumlah",
  loading: "Semasa dimuatkan",
  empty: "Tanpa apa-apa untuk dipaparkan",
  sorting: "Mengisih dan memilih baris",
  question: "Siapa yang boleh memohon?",
  answer: "Sesiapa yang berumur 18 tahun ke atas.",
  question2: "Berapakah kosnya?",
  answer2: "Percuma.",
  note: "Anda tidak boleh mengubah permohonan selepas menghantarnya.",
  words: "Petikan daripada seseorang, dalam kata-katanya sendiri.",
  author: "Nama orang itu",
  taskDone: "Daftar akaun",
  task: "Tambah dokumen anda",
  taskHint: "Pelan, dalam bentuk PDF",
  taskLater: "Hantar permohonan anda",
  taskLaterHint: "Selesaikan tugasan lain dahulu",
  completed: "Selesai",
  incomplete: "Belum selesai",
  notYet: "Belum boleh dimulakan",
  details: "Butiran anda",
  name: "Nama",
  email: "Alamat e-mel",
  change: "Ubah",
  fees: "Bayaran",
  item: "Perkara",
  fee: "Bayaran (RM)",
  permit: "Permit",
  copy: "Salinan bercetak",
  sum: "Jumlah",
  nothing: "Tiada apa-apa untuk dipaparkan",
  state: "Negeri",
  capital: "Ibu negeri",
  sort: "Isih mengikut negeri",
  choose: "Pilih {name}",
  chooseAll: "Pilih semua",
  choice: "Pilih",
};

const states = [
  { state: "Johor", capital: "Johor Bahru" },
  { state: "Perak", capital: "Ipoh" },
  { state: "Sabah", capital: "Kota Kinabalu" },
];

export function DataExamples(props: ExamplesProps) {
  const text = { en, ms }[props.lang];
  const columns: ColumnDef<(typeof states)[number]>[] = [
    {
      accessorKey: "state",
      header: text.state,
      meta: { sortable: true, sortLabel: text.sort },
    },
    { accessorKey: "capital", header: text.capital },
  ];
  const facts = [
    { term: text.name, detail: "Aminah Contoh" },
    { term: text.email, detail: "aminah@example.com" },
  ];
  return (
    <>
      <ComponentExamples component="details" {...props}>
        <Example title={text.basic}>
          <Details>
            <DetailsTrigger>{text.question}</DetailsTrigger>
            <DetailsContent>{text.answer}</DetailsContent>
          </Details>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="inset-text" {...props}>
        <Example title={text.basic}>
          <InsetText>{text.note}</InsetText>
        </Example>
        <Example title={text.quote}>
          <BlockQuote author={text.author}>{text.words}</BlockQuote>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="task-list" {...props}>
        <Example title={text.basic}>
          <TaskList>
            <TaskListItem>
              <TaskListTitle href="#task-list">{text.taskDone}</TaskListTitle>
              <TaskListStatus variant="completed">
                {text.completed}
              </TaskListStatus>
            </TaskListItem>
            <TaskListItem>
              <TaskListTitle href="#task-list">{text.task}</TaskListTitle>
              <TaskListHint>{text.taskHint}</TaskListHint>
              <TaskListStatus>{text.incomplete}</TaskListStatus>
            </TaskListItem>
            <TaskListItem>
              <TaskListTitle>{text.taskLater}</TaskListTitle>
              <TaskListHint>{text.taskLaterHint}</TaskListHint>
              <TaskListStatus>{text.notYet}</TaskListStatus>
            </TaskListItem>
          </TaskList>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="accordion" {...props}>
        <Example title={text.one}>
          <Accordion type="single" collapsible defaultValue="who">
            <Questions text={text} />
          </Accordion>
        </Example>
        <Example title={text.many}>
          <Accordion type="multiple">
            <Questions text={text} />
          </Accordion>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="summary-list" {...props}>
        <Example title={text.actions}>
          <SummaryList>
            <SummaryListHeader asChild>
              <h4 id="summary-list-title">{text.details}</h4>
            </SummaryListHeader>
            <SummaryListBody aria-labelledby="summary-list-title">
              {facts.map(({ term, detail }, index) => (
                <SummaryListRow key={term}>
                  <SummaryListTerm
                    id={`summary-list-${index}`}
                    className="text-start max-sm:min-w-20"
                  >
                    {term}
                  </SummaryListTerm>
                  <SummaryListDetail className="wrap-anywhere">
                    {detail}
                  </SummaryListDetail>
                  <SummaryListAction>
                    <Button
                      variant="primary-ghost"
                      aria-describedby={`summary-list-${index}`}
                    >
                      {text.change}
                    </Button>
                  </SummaryListAction>
                </SummaryListRow>
              ))}
            </SummaryListBody>
          </SummaryList>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="table" {...props}>
        <Example title={text.total}>
          <Table>
            <TableCaption>{text.fees}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>{text.item}</TableHead>
                <TableHead className="text-end">{text.fee}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>{text.permit}</TableCell>
                <TableCell className="text-end">0.00</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>{text.copy}</TableCell>
                <TableCell className="text-end">5.00</TableCell>
              </TableRow>
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell>{text.sum}</TableCell>
                <TableCell className="text-end">5.00</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </Example>
        <Example title={text.loading}>
          <Table aria-label={text.loading} aria-busy>
            <TableHeader>
              <TableRow>
                <TableHead>{text.item}</TableHead>
                <TableHead>{text.fee}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>
                  <TableSkeleton />
                </TableCell>
                <TableCell>
                  <TableSkeleton />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="data-table" {...props}>
        <Example title={text.sorting}>
          <DataTable
            aria-label={text.sorting}
            columns={columns}
            data={states}
            selection={{
              mode: "checkbox",
              id_by: "state",
              rowLabel: (row) =>
                text.choose.replace("{name}", row.original.state),
              selectAllLabel: text.chooseAll,
              columnLabel: text.choice,
            }}
          />
        </Example>
        <Example title={text.empty}>
          <DataTable
            aria-label={text.empty}
            columns={columns}
            data={[]}
            emptyState={text.nothing}
          />
        </Example>
      </ComponentExamples>
    </>
  );
}

function Questions({ text }: { text: typeof en }) {
  return (
    <>
      <AccordionItem value="who">
        <AccordionTrigger>{text.question}</AccordionTrigger>
        <AccordionContent>{text.answer}</AccordionContent>
      </AccordionItem>
      <AccordionItem value="cost">
        <AccordionTrigger>{text.question2}</AccordionTrigger>
        <AccordionContent>{text.answer2}</AccordionContent>
      </AccordionItem>
    </>
  );
}
