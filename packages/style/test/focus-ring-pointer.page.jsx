// The page focus-ring-pointer.test.mjs renders in Chromium (#265). It has the
// non-text controls that ring on keyboard focus only: Buttons, a Pagination,
// Checkboxes, the Masthead's trigger, a CookieBanner kept open, a Calendar,
// Switches, Tabs and a Select. It also has the text-entry controls, which ring
// on any focus, and a Dialog whose only focusable control is its close cross.
// The first Tabs' triggers log each press their author's `onMouseDown` sees
// in `window.presses`; the second's cancel theirs. The test bundles this file
// with esbuild. `data-test` names what the test reads.
import { useState } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "../../react/src/components/button";
import { Calendar } from "../../react/src/components/calendar";
import { Checkbox } from "../../react/src/components/checkbox";
import {
  CookieBanner,
  CookieBannerDescription,
  CookieBannerTitle,
} from "../../react/src/components/cookie-banner";
import { DateField } from "../../react/src/components/date-field";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../../react/src/components/dialog";
import { Input } from "../../react/src/components/input";
import { InputOTP, InputOTPSlot } from "../../react/src/components/input-otp";
import {
  Masthead,
  MastheadHeader,
  MastheadTitle,
  MastheadTrigger,
} from "../../react/src/components/masthead";
import { AutoPagination } from "../../react/src/components/pagination";
import {
  SearchBar,
  SearchBarInput,
  SearchBarInputContainer,
} from "../../react/src/components/search-bar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../react/src/components/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../react/src/components/tabs";
import { TextArea } from "../../react/src/components/textarea";
import { TimeField } from "../../react/src/components/time-field";
import { Toggle, ToggleThumb } from "../../react/src/components/toggle";

window.presses = [];
const logPress = (value) => () => window.presses.push(value);

// Space around each control, so its ring falls on the page's own background
const row = {
  margin: "24px 0",
  display: "flex",
  gap: 32,
  alignItems: "center",
};

function Page() {
  const [page, setPage] = useState(1);
  return (
    <>
      <Masthead>
        <MastheadHeader>
          <MastheadTitle>Official Malaysian Government Website</MastheadTitle>
          <MastheadTrigger data-test="masthead-trigger">
            Here&apos;s how you know
          </MastheadTrigger>
        </MastheadHeader>
      </Masthead>

      <main style={{ padding: "0 32px", width: 720 }}>
        <div style={row}>
          {[
            "primary-fill",
            "danger-fill",
            "default-outline",
            "default-ghost",
          ].map((variant) => (
            <Button key={variant} variant={variant} data-test={variant}>
              {variant}
            </Button>
          ))}
        </div>

        <div style={row} data-test="pagination">
          <AutoPagination
            count={50}
            limit={10}
            page={page}
            onPageChange={setPage}
          />
        </div>

        <div style={row}>
          <Checkbox aria-label="Unchecked" data-test="unchecked" />
          <Checkbox defaultChecked aria-label="Checked" data-test="checked" />
          <Toggle id="switch-off">
            <ToggleThumb aria-label="Off" />
          </Toggle>
          <Toggle id="switch-on" defaultChecked>
            <ToggleThumb aria-label="On" />
          </Toggle>
        </div>

        <div style={row}>
          <Tabs defaultValue="one">
            <TabsList>
              {["one", "two", "three", "four"].map((value) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  disabled={value === "three"}
                  onMouseDown={logPress(value)}
                  data-test={`tab-${value}`}
                >
                  {value}
                </TabsTrigger>
              ))}
            </TabsList>
            {["one", "two", "three", "four"].map((value) => (
              <TabsContent key={value} value={value}>
                Panel {value}
              </TabsContent>
            ))}
          </Tabs>
          <Tabs defaultValue="a">
            <TabsList>
              <TabsTrigger value="a" data-test="tab-a">
                A
              </TabsTrigger>
              <TabsTrigger
                value="b"
                onMouseDown={(event) => event.preventDefault()}
                data-test="tab-cancelled"
              >
                B
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div style={row}>
          <Select>
            <SelectTrigger aria-label="Fruit" data-test="select-trigger">
              <SelectValue placeholder="Fruit" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="apple">Apple</SelectItem>
            </SelectContent>
          </Select>
          <Dialog>
            <DialogTrigger>
              <Button variant="default-outline" data-test="dialog-trigger">
                Open dialog
              </Button>
            </DialogTrigger>
            <DialogBody data-test="dialog">
              <DialogContent>
                <DialogTitle>Saved</DialogTitle>
                <DialogDescription>Your changes are saved.</DialogDescription>
              </DialogContent>
            </DialogBody>
          </Dialog>
        </div>

        <div style={{ ...row, alignItems: "flex-start" }}>
          <div data-test="calendar" style={{ width: 320 }}>
            <Calendar
              mode="single"
              selected={new Date(2026, 9, 14)}
              month={new Date(2026, 9, 1)}
            />
          </div>
        </div>

        <div style={row}>
          <Input aria-label="Name" data-test="input" />
          <TextArea aria-label="Notes" rows={2} data-test="textarea" />
        </div>
        <div style={row}>
          <DateField aria-label="Date" data-test="date-field" />
          <TimeField aria-label="Time" data-test="time-field" />
        </div>
        <div style={row}>
          <div style={{ width: 240 }}>
            <SearchBar>
              <SearchBarInputContainer data-test="search-bar">
                <SearchBarInput placeholder="Search" />
              </SearchBarInputContainer>
            </SearchBar>
          </div>
          <InputOTP maxLength={3} data-test="otp">
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTP>
        </div>
      </main>

      {/* Kept open: closing it moves focus on, so a click on its cross
          leaves focus there. Fixed beside the main column, so from `md:` its
          classes are overridden to put it on the right, and the page isn't
          padded by its height. */}
      <style>
        {
          "html{scroll-padding-bottom:0!important}body{padding-bottom:0!important}"
        }
      </style>
      <CookieBanner
        open
        onOpenChange={() => {}}
        closeLabel="Close cookie banner"
        className="top-[120px] bottom-auto md:right-0 md:left-auto"
        data-test="cookie-banner"
      >
        <CookieBannerTitle>Cookies</CookieBannerTitle>
        <CookieBannerDescription>
          This website uses cookies to improve user experience.
        </CookieBannerDescription>
      </CookieBanner>
    </>
  );
}

createRoot(document.getElementById("root")).render(<Page />);
