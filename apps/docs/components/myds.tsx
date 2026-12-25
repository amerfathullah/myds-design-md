"use client";

import React, {
  useId,
  useState,
  ComponentProps,
  FunctionComponent,
  forwardRef,
} from "react";
import { Button } from "@amerfathullah/myds-react/button";
export * from "@amerfathullah/myds-react/toggle";
export * from "@amerfathullah/myds-react/button";
export * from "@amerfathullah/myds-react/link";
export * from "@amerfathullah/myds-react/skiplink";
export * from "@amerfathullah/myds-react/accordion";
export * from "@amerfathullah/myds-react/alert-dialog";
export * from "@amerfathullah/myds-react/announce-bar";
export * from "@amerfathullah/myds-react/toast";
export * from "@amerfathullah/myds-react/callout";
export * from "@amerfathullah/myds-react/breadcrumb";
export * from "@amerfathullah/myds-react/checkbox";
export * from "@amerfathullah/myds-react/label";
export * from "@amerfathullah/myds-react/date-field";
export * from "@amerfathullah/myds-react/date-picker";
export * from "@amerfathullah/myds-react/daterange-picker";
export * from "@amerfathullah/myds-react/dialog";
export * from "@amerfathullah/myds-react/dropdown";
export * from "@amerfathullah/myds-react/pill";
export * from "@amerfathullah/myds-react/select";
export * from "@amerfathullah/myds-react/input";
export * from "@amerfathullah/myds-react/table";
export * from "@amerfathullah/myds-react/data-table";
export * from "@amerfathullah/myds-react/search-bar";
export * from "@amerfathullah/myds-react/masthead";
export * from "@amerfathullah/myds-react/navbar";
export * from "@amerfathullah/myds-react/radio";
export * from "@amerfathullah/myds-react/input-otp";
export * from "@amerfathullah/myds-react/tabs";
export * from "@amerfathullah/myds-react/navbar";
export * from "@amerfathullah/myds-react/summary-list";
export * from "@amerfathullah/myds-react/theme-switch";
export { ThemeProvider } from "@amerfathullah/myds-react/hooks";

import {
  Callout,
  CalloutTitle,
  CalloutContent,
  CalloutAction,
  CalloutClose,
} from "@amerfathullah/myds-react/callout";
import { useToast, usePagination } from "@amerfathullah/myds-react/hooks";
import { DatePicker } from "@amerfathullah/myds-react/date-picker";
import { DateRangePicker } from "@amerfathullah/myds-react/daterange-picker";
import { Pill } from "@amerfathullah/myds-react/pill";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@amerfathullah/myds-react/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertDialogAction,
  AlertDialogClose,
} from "@amerfathullah/myds-react/alert-dialog";
import {
  Select,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@amerfathullah/myds-react/select";
import { Tag } from "@amerfathullah/myds-react/tag";
import { Cell, ColumnDef } from "@amerfathullah/myds-react/data-table";
import { Toggle, ToggleThumb } from "@amerfathullah/myds-react/toggle";
import { Label } from "@amerfathullah/myds-react/label";
import {
  FacebookIcon,
  InstagramIcon,
  TwitterXIcon,
  YoutubeIcon,
  SwapIcon,
} from "@amerfathullah/myds-react/icon";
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
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationNumber,
  PaginationPrevious,
} from "@amerfathullah/myds-react/pagination";
import {
  Footer,
  FooterLogo,
  FooterSection,
  SiteInfo,
  SiteLink,
  SiteLinkGroup,
} from "@amerfathullah/myds-react/footer";
import { Link } from "@amerfathullah/myds-react/link";

interface PreviewButtonProps extends ComponentProps<typeof Button> {
  pantun: string;
}
interface ToastTriggerButtonProps extends ComponentProps<typeof Button> {
  toastVariant: "message" | "success" | "info" | "warning" | "error";
  text?: string;
  /** The toast's title, in the page's language. It says the toast's Variant. */
  toastTitle?: string;
  /** The toast's description, in the page's language */
  toastDescription?: string;
}

export const PreviewButton: FunctionComponent<PreviewButtonProps> = (props) => {
  return <Button {...props} onClick={() => alert(props.pantun)} />;
};

export const ToastTriggerButton: FunctionComponent<ToastTriggerButtonProps> = ({
  toastVariant,
  text,
  toastTitle = "Hello, world!",
  toastDescription = "this is a description",
  ...props
}) => {
  const { toast } = useToast();
  return (
    <Button
      {...props}
      onClick={() => {
        toast({
          variant: toastVariant,
          title: toastTitle,
          description: toastDescription,
        });
      }}
    >
      {text}
    </Button>
  );
};

interface DismissibleCalloutExampleProps {
  /**
   * Which Dismissible sample the preview shows. In `basic`, the action button
   * is a plain button and only the cross dismisses. In `action`, the action
   * button is wrapped in CalloutClose, so it dismisses too, and `onDismiss`
   * alerts first.
   */
  type: "basic" | "action";
  title?: string;
  description?: string;
  /** The action button's text, in the page's language */
  actionText?: string;
  /** The text of the button that brings the callout back, in the page's language */
  showText?: string;
  /**
   * The close cross's accessible name, passed on as Callout's `closeLabel`, in
   * the page's language. Left out, it is Callout's default, "Close".
   */
  closeLabel?: string;
  /** The text `onDismiss` alerts in the `action` preview, in the page's language */
  alertText?: string;
  /** The message `onDismiss` logs to the console, in the page's language */
  logText?: string;
}

export const DismissibleCalloutExample: FunctionComponent<
  DismissibleCalloutExampleProps
> = ({
  type,
  title,
  description,
  actionText = "Call to Action",
  showText = `Show Callout: ${type}`,
  closeLabel,
  alertText = "Action taken before callout gets dismissed",
  logText = "MYDS: Dismissed event captured!",
}) => {
  const [show, setShow] = useState(true);
  const actionButton = <Button variant="default-outline">{actionText}</Button>;

  return show ? (
    <Callout
      dismissible
      closeLabel={closeLabel}
      onDismiss={() => {
        if (type === "action") alert(alertText);
        setShow(false);
        console.log(logText);
      }}
    >
      <CalloutTitle>{title}</CalloutTitle>
      <CalloutContent>{description}</CalloutContent>
      <CalloutAction>
        {type === "action" ? (
          <CalloutClose>{actionButton}</CalloutClose>
        ) : (
          actionButton
        )}
      </CalloutAction>
    </Callout>
  ) : (
    <Button variant="default-outline" onClick={() => setShow(true)}>
      {showText}
    </Button>
  );
};

type PreviewToggleProps = Omit<
  ComponentProps<typeof Toggle>,
  "checked" | "onCheckedChange" | "children"
>;

interface ControlledToggleProps extends PreviewToggleProps {
  /** The switch's id, which the Label's htmlFor points at */
  id: string;
  /** The Label's text, which names the switch */
  label: React.ReactNode;
  /** The words of the line that shows the state, in the page's language */
  stateText?: string;
  onText?: string;
  offText?: string;
}

export const ControlledToggle: FunctionComponent<ControlledToggleProps> = ({
  id,
  label,
  stateText = "State",
  onText = "On",
  offText = "Off",
  ...props
}) => {
  const [isChecked, setIsChecked] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center">
      <p>
        {stateText}: {isChecked ? onText : offText}
      </p>
      <div className="not-prose flex items-center gap-3">
        <Label htmlFor={id}>{label}</Label>
        <Toggle
          id={id}
          checked={isChecked}
          onCheckedChange={(checked) => setIsChecked(checked)}
          {...props}
        >
          <ToggleThumb />
        </Toggle>
      </div>
    </div>
  );
};

const [NOW, YESTERDAY, TOMORROW] = [new Date(), new Date(), new Date()];
YESTERDAY.setDate(NOW.getDate() - 1);
TOMORROW.setDate(NOW.getDate() + 1);

export const CustomDisableDatePicker: FunctionComponent = () => {
  return (
    <DatePicker
      defaultValue={new Date()}
      disabled={(date) => date.getDate() === 13}
    />
  );
};

export const CustomDisableDateRangePicker: FunctionComponent = () => {
  return (
    <DateRangePicker
      defaultValue={{ from: YESTERDAY, to: TOMORROW }}
      disabled={(date) => date.getDate() === 13}
    />
  );
};

export { NOW, YESTERDAY, TOMORROW };

export const PillWithTrailingXButton: FunctionComponent<
  ComponentProps<typeof Pill>
> = (props) => {
  return <Pill onDismiss={() => alert("Dismissing pill...")} {...props} />;
};

export const DismissibleDialog: FunctionComponent = () => {
  return (
    <Dialog>
      <DialogTrigger>
        <Button variant="primary-fill">Dismissible + onDismiss Dialog</Button>
      </DialogTrigger>
      <DialogBody
        dismissible={true}
        onDismiss={() => alert("Dialog dismissed...")}
      >
        <DialogHeader>
          <DialogTitle>Dialog Title</DialogTitle>
        </DialogHeader>
        <DialogContent>
          <DialogDescription>Dialog content goes here.</DialogDescription>
        </DialogContent>
        <DialogFooter>
          <DialogClose>
            <Button variant="default-outline">Secondary Action</Button>
          </DialogClose>
          <DialogClose>
            <Button variant="primary-fill">Primary Action</Button>
          </DialogClose>
        </DialogFooter>
      </DialogBody>
    </Dialog>
  );
};

interface DismissibleAlertDialogProps {
  /** The title and the description, in the page's language */
  title: string;
  description: string;
  /** The buttons' text, in the page's language */
  triggerText?: string;
  secondaryText?: string;
  primaryText?: string;
  /** The text `onDismiss` alerts, in the page's language */
  alertText?: string;
}

export const DismissibleAlertDialog: FunctionComponent<
  DismissibleAlertDialogProps
> = ({
  title,
  description,
  triggerText = "Dismissible + onDismiss AlertDialog",
  secondaryText = "Secondary Action",
  primaryText = "Primary Action",
  alertText = "AlertDialog dismissed...",
}) => {
  return (
    <AlertDialog variant="warning">
      <AlertDialogTrigger>
        <Button variant="primary-fill">{triggerText}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent dismissible={true} onDismiss={() => alert(alertText)}>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>

        <AlertDialogAction>
          <AlertDialogClose>
            <Button variant="default-outline">{secondaryText}</Button>
          </AlertDialogClose>
          <AlertDialogClose>
            <Button variant="primary-fill">{primaryText}</Button>
          </AlertDialogClose>
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const CustomValueSelect: FunctionComponent = () => {
  return (
    <Select multiple size="small" variant="outline">
      <SelectTrigger>
        <SelectValue label="Fruit">
          {(value) => (
            <div className="flex gap-1">
              {Array.isArray(value)
                ? value.map((v, i) => <Pill key={i}>{v}</Pill>)
                : value}
            </div>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="blueberry">Blueberry</SelectItem>
        <SelectItem value="grapes">Grapes</SelectItem>
        <SelectItem value="pineapple">Pineapple</SelectItem>
      </SelectContent>
    </Select>
  );
};

export const DataTableData = [
  {
    age: 25,
    id: 1,
    name: "John Doe",
    position: "Software Engineer",
  },
  {
    age: 30,
    id: 2,
    name: "Jane Doe",
    position: "Product Manager",
  },
  {
    age: 22,
    id: 3,
    name: "Alice",
    position: "Designer",
  },
  {
    age: 35,
    id: 4,
    name: "Bob 'With A Very Long Middle Name' Smith",
    position: "Software Engineer",
  },
  {
    age: 28,
    id: 5,
    name: "Charlie",
    position: "Data Scientist",
  },
];

export const DataTableNestedData = [
  {
    id: 1,
    name: "John Doe",
    age: 25,
    position: "Software Engineer",
    children: [
      {
        id: 11,
        name: "John Doe Jr.",
        age: 5,
        position: "Software Engineer",
        children: [
          {
            id: 111,
            name: "John Doe-raemon",
            age: 5,
            position: "Software Engineer",
          },
          {
            id: 112,
            name: "John 'Penat' Doe",
            age: 5,
            position: "Software Engineer",
          },
        ],
      },
      {
        id: 12,
        name: "John Doe Jr.",
        age: 5,
        position: "Software Engineer",
      },
    ],
  },
  {
    id: 2,
    name: "Jane Doe",
    age: 30,
    position: "Product Manager",
    children: [
      {
        id: 21,
        name: "Jane Doe Jr. 1",
        age: 5,
        position: "Software Engineer",
      },
      {
        id: 22,
        name: "Jane Doe Jr. 2",
        age: 5,
        position: "Software Engineer",
      },
    ],
  },
  {
    id: 3,
    name: "Alice",
    age: 22,
    position: "Designer",
    children: [
      {
        id: 31,
        name: "Alice Jr. 1",
        age: 5,
        position: "Software Engineer",
      },
      {
        id: 32,
        name: "Alice Jr. 2",
        age: 5,
        position: "Software Engineer",
      },
    ],
  },
  {
    id: 4,
    name: "Bob",
    age: 35,
    position: "Software Engineer",
    children: [
      {
        id: 41,
        name: "Bob Jr. 1",
        age: 5,
        position: "Software Engineer",
      },
      {
        id: 42,
        name: "Bob Jr. 2",
        age: 5,
        position: "Software Engineer",
      },
    ],
  },
  {
    id: 5,
    name: "Charlie",
    age: 28,
    position: "Data Scientist",
    children: [
      {
        id: 51,
        name: "Charlie Jr. 1",
        age: 5,
        position: "Software Engineer",
      },
      {
        id: 52,
        name: "Charlie Jr. 2",
        age: 5,
        position: "Software Engineer",
      },
    ],
  },
];

export const DataTableColumns = [
  {
    accessorKey: "name",
    header: "Name",
    id: "name",
    meta: {
      expandable: true,
    },
  },
  {
    accessorKey: "age",
    header: "Age",
    id: "age",
    meta: {
      expandable: false,
      tooltip: "Age of the employee",
    },
  },
  {
    accessorKey: "position",
    header: "Position",
    id: "position",
    meta: {
      expandable: true,
      sortable: true,
      tooltip: "Position of the employee",
    },
  },
  {
    cell: () => {
      return (
        <Tag variant="success" size={"small"} mode="pill">
          Success
        </Tag>
      );
    },
    header: "Status",
    id: "status",
  },
  {
    cell: () => {
      return <Button variant="default-outline">Edit</Button>;
    },
    header: "Action",
    id: "action",
  },
];

type Employee = {
  name: string;
  age: number;
  position: string;
};

export const DataTableFooterColumns: ColumnDef<Employee>[] = [
  {
    accessorKey: "name",
    header: "Name",
    id: "name",
    meta: {
      expandable: true,
    },
    footer: ({ table }) => `No. of Employees: ${table.getRowCount()}`,
  },
  {
    accessorKey: "age",
    header: "Age",
    id: "age",
    meta: {
      expandable: false,
      tooltip: "Age of the employee",
    },
  },
  {
    accessorKey: "position",
    header: "Position",
    id: "position",
    meta: {
      expandable: true,
      sortable: true,
      tooltip: "Position of the employee",
    },
  },
  {
    cell: () => {
      return (
        <Tag variant="success" size={"small"} mode="pill">
          Success
        </Tag>
      );
    },
    header: "Status",
    id: "status",
  },
  {
    cell: () => {
      return <Button variant="default-outline">Edit</Button>;
    },
    header: "Action",
    id: "action",
  },
];
export const DataTableNestedColumns = [
  {
    id: "name",
    header: "Name",
    accessorKey: "name",
    size: 180,
    meta: {
      expandable: true,
    },
    cell: Cell.Expand,
  },
  {
    id: "age",
    header: "Age",
    accessorKey: "age",
    meta: {
      expandable: false,
    },
  },
  {
    id: "position",
    header: "Position",
    accessorKey: "position",
    meta: {
      expandable: true,
    },
  },
  {
    id: "status",
    header: "Status",
    cell: () => {
      return (
        <Tag variant="success" size={"small"} mode="pill">
          Success
        </Tag>
      );
    },
  },
  {
    id: "action",
    header: "Action",
    cell: () => {
      return <Button variant="default-outline">Edit</Button>;
    },
  },
];
export const DataTableGroupedColumns = [
  {
    id: "employee",
    header: "Employee",
    columns: [
      {
        id: "name",
        header: "Name",
        accessorKey: "name",
        size: 180,
        meta: {
          expandable: true,
        },
      },
      {
        id: "age",
        header: "Age",
        accessorKey: "age",

        meta: {
          expandable: false,
        },
      },
      {
        id: "position",
        header: "Position",
        accessorKey: "position",
        meta: {
          expandable: true,
        },
      },
    ],
  },
  {
    id: "application",
    header: "Application",
    columns: [
      {
        id: "status",
        header: "Status",
        cell: () => {
          return (
            <Tag variant="success" size={"small"} mode="pill">
              Success
            </Tag>
          );
        },
      },
      {
        id: "action",
        header: "Action",
        cell: () => {
          return <Button variant="default-outline">Edit</Button>;
        },
      },
    ],
  },
];

export const DataTableCheckbox = {
  mode: "checkbox",
  onSelectionChange: (id: string) => {
    console.log("Selected Rows: ", id);
  },
  rowId: "id",
};
export const DataTableRadio = {
  mode: "radio",
  onSelectionChange: (id: string) => {
    console.log("Selected Rows: ", id);
  },
  rowId: "id",
};

type PreviewSummaryList = ComponentProps<typeof SummaryList>;

export const PreviewSummaryList: FunctionComponent<PreviewSummaryList> = () => {
  // The header names the table through `aria-labelledby`. `useId()` gives it
  // an id of its own, so the page repeats no id wherever this renders.
  const titleId = useId();
  return (
    <SummaryList>
      {/* `not-prose` keeps the docs' prose `h2` margins off the title */}
      <SummaryListHeader id={titleId} className="not-prose">
        Government Subsidy Application
      </SummaryListHeader>

      <SummaryListBody aria-labelledby={titleId}>
        <SummaryListRow>
          <SummaryListTerm>Application ID</SummaryListTerm>
          <SummaryListDetail>SUB12345</SummaryListDetail>
          <SummaryListAction></SummaryListAction>
        </SummaryListRow>

        <SummaryListRow>
          <SummaryListTerm>Applicant Name</SummaryListTerm>
          <SummaryListDetail>Lee Ming Wei</SummaryListDetail>
          <SummaryListAction></SummaryListAction>
        </SummaryListRow>

        <SummaryListRow>
          <SummaryListTerm>Submission Date</SummaryListTerm>
          <SummaryListDetail>15/10/2024 17:35:00</SummaryListDetail>
          <SummaryListAction></SummaryListAction>
        </SummaryListRow>

        <SummaryListRow>
          <SummaryListTerm>Subsidy Type</SummaryListTerm>
          <SummaryListDetail>Petrol Subsidy</SummaryListDetail>
          <SummaryListAction></SummaryListAction>
        </SummaryListRow>

        <SummaryListRow>
          <SummaryListTerm>Status</SummaryListTerm>
          <SummaryListDetail className="py-2">
            <Tag
              variant="warning"
              size={"medium"}
              className="h-fit"
              mode={"default"}
            >
              Pending
            </Tag>
          </SummaryListDetail>
          <SummaryListAction>
            <Button variant="primary-ghost" className="h-8">
              <SwapIcon /> Refresh
            </Button>
          </SummaryListAction>
        </SummaryListRow>

        <SummaryListRow>
          <SummaryListTerm>Document Submitted</SummaryListTerm>
          <SummaryListDetail>
            <div>Proof Of Income</div>
            <div>ID Copy</div>
          </SummaryListDetail>
          <SummaryListAction>
            <Button variant="primary-ghost" className="h-8">
              Add More
            </Button>
          </SummaryListAction>
        </SummaryListRow>

        <SummaryListRow>
          <SummaryListTerm>Expected Response Date</SummaryListTerm>
          <SummaryListDetail>23/03/2023 17:35:00</SummaryListDetail>
          <SummaryListAction></SummaryListAction>
        </SummaryListRow>
      </SummaryListBody>
    </SummaryList>
  );
};

export const PreviewSummaryListAction: FunctionComponent<
  PreviewSummaryList
> = () => {
  return (
    <div className="not-prose w-[660px]">
      <Button variant="primary-ghost" className="h-8">
        <SwapIcon /> Refresh
      </Button>
    </div>
  );
};

import {
  AutoPagination,
  AutoPaginationProps,
} from "@amerfathullah/myds-react/pagination";
import Image from "next/image";

export const SimplePagination = forwardRef<HTMLElement, AutoPaginationProps>(
  (props, ref) => {
    return (
      <AutoPagination
        {...props}
        ref={ref}
        onPageChange={(page) => console.log(page)}
      />
    );
  },
);
SimplePagination.displayName = "SimplePagination";

export const SelfPagination = ({ count = 200, limit = 10, page = 1 }) => {
  const { visiblePages } = usePagination({ count, limit, page });
  const pageFn = (page: number) => console.log(page);

  return (
    <Pagination
      count={count}
      limit={limit}
      page={page}
      onPageChange={pageFn}
      type="default"
    >
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>

        {visiblePages.map((pageNum, index) => (
          <PaginationItem key={index}>
            {pageNum === "..." ? (
              <PaginationEllipsis />
            ) : (
              <PaginationNumber number={pageNum as number} />
            )}
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export const SiteInfoComponent = () => {
  return (
    <SiteInfo className="not-prose">
      <div className="text-txt-black-900 flex items-center gap-x-2.5">
        <FooterLogo
          logoTitle={
            <p className="font-poppins text-body-md whitespace-nowrap font-semibold">
              Kementerian Digital
            </p>
          }
          logo={
            <Image
              src="/common/jata-negara.png"
              width={36}
              height={30}
              alt="Malaysia Coat of Arms"
              className="select-none"
            />
          }
        />
      </div>
      <p className="text-txt-black-700 text-body-sm">
        Aras 13, 14 & 15, Blok Menara, Menara Usahawan, No. 18, Persiaran
        Perdana, Presint 2, Pusat Pentadbiran Kerajaan Persekutuan, 62000
        Putrajaya, Malaysia
      </p>
      <p className="text-txt-black-900 text-body-sm font-semibold">Follow us</p>
      <div className="flex gap-3">
        <Link
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
          underline="none"
          className="hover:text-txt-black-900"
        >
          <FacebookIcon className="text-txt-black-700" />
        </Link>
        <Link
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="X"
          underline="none"
          className="hover:text-txt-black-900"
        >
          <TwitterXIcon className="text-txt-black-700" />
        </Link>
        <Link
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          underline="none"
          className="hover:text-txt-black-900"
        >
          <InstagramIcon className="text-txt-black-700" />
        </Link>
        <Link
          href="#"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="YouTube"
          underline="none"
          className="hover:text-txt-black-900"
        >
          <YoutubeIcon className="text-txt-black-700" />
        </Link>
      </div>
    </SiteInfo>
  );
};

export const FooterComponent = () => {
  return (
    <Footer>
      <FooterSection>
        <SiteInfo className="not-prose">
          <div className="text-txt-black-900 flex items-center gap-x-2.5">
            <FooterLogo
              logo={
                <Image
                  src="/common/jata-negara.png"
                  width={36}
                  height={30}
                  alt="Malaysia Coat of Arms"
                  className="select-none"
                />
              }
            />
          </div>
          <p className="text-txt-black-700 text-body-sm">
            Aras 13, 14 & 15, Blok Menara, Menara Usahawan, No. 18, Persiaran
            Perdana, Presint 2, Pusat Pentadbiran Kerajaan Persekutuan, 62000
            Putrajaya, Malaysia
          </p>
          <p className="text-txt-black-900 text-body-sm font-semibold">
            Follow us
          </p>
          <div className="flex gap-3">
            <Link
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              underline="none"
              className="hover:text-txt-black-900"
            >
              <FacebookIcon className="text-txt-black-700" />
            </Link>
            <Link
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              underline="none"
              className="hover:text-txt-black-900"
            >
              <TwitterXIcon className="text-txt-black-700" />
            </Link>
            <Link
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              underline="none"
              className="hover:text-txt-black-900"
            >
              <InstagramIcon className="text-txt-black-700" />
            </Link>
            <Link
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              underline="none"
              className="hover:text-txt-black-900"
            >
              <YoutubeIcon className="text-txt-black-700" />
            </Link>
          </div>
        </SiteInfo>
        <SiteLinkGroup groupTitle="Super super long long long long long title">
          <SiteLink href="#">Link 1 super super long super super long</SiteLink>
          <SiteLink href="#">Link 2</SiteLink>
          <SiteLink href="#">Link 3</SiteLink>
          <SiteLink href="#">Link 4</SiteLink>
        </SiteLinkGroup>
        <SiteLinkGroup groupTitle="Services">
          <SiteLink href="#">Link 1 super super long super super long</SiteLink>
          <SiteLink href="#">Link 2</SiteLink>
          <SiteLink href="#">Link 3</SiteLink>
          <SiteLink href="#">Link 4</SiteLink>
        </SiteLinkGroup>
        <SiteLinkGroup groupTitle="Resources">
          <SiteLink href="#">Link 1 super super long super super long</SiteLink>
          <SiteLink href="#">Link 2</SiteLink>
          <SiteLink href="#">Link 3</SiteLink>
          <SiteLink href="#">Link 4</SiteLink>
        </SiteLinkGroup>
        <SiteLinkGroup groupTitle="About us">
          <SiteLink href="#">Link 1 super super long super super long</SiteLink>
          <SiteLink href="#">Link 2</SiteLink>
          <SiteLink href="#">Link 3</SiteLink>
          <SiteLink href="#">Link 4</SiteLink>
          <SiteLink href="#">Link 5</SiteLink>
          <SiteLink href="#">Link 6</SiteLink>
          <SiteLink href="#">Link 7</SiteLink>
          <SiteLink href="#">Link 8</SiteLink>
          <SiteLink href="#">Link 9</SiteLink>
        </SiteLinkGroup>
      </FooterSection>
    </Footer>
  );
};

export const SiteLinkGroupComponent = () => {
  return (
    <SiteLinkGroup groupTitle="Super super long long long long long long long long title">
      <SiteLink href="#">
        Link 1 super super long super super long long long long
      </SiteLink>
      <SiteLink href="#">Link 2</SiteLink>
      <SiteLink href="#">Link 3</SiteLink>
      <SiteLink href="#">Link 4</SiteLink>
      <SiteLink href="#">Link 5</SiteLink>
      <SiteLink href="#">Link 6</SiteLink>
      <SiteLink href="#">Link 7</SiteLink>
      <SiteLink href="#">Link 8</SiteLink>
      <SiteLink href="#">Link 9</SiteLink>
    </SiteLinkGroup>
  );
};
