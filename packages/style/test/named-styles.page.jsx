// The page named-styles.test.mjs renders in Chromium: the parts whose classes
// once named styles that nothing generated. The test bundles this file with
// esbuild.
import { createRoot } from "react-dom/client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
} from "../../react/src/components/alert-dialog";
import {
  Dialog,
  DialogBody,
  DialogTitle,
} from "../../react/src/components/dialog";
import { Footer, FooterLogo } from "../../react/src/components/footer";
import { InputOTP, InputOTPSlot } from "../../react/src/components/input-otp";
import {
  SearchBar,
  SearchBarInput,
  SearchBarInputContainer,
} from "../../react/src/components/search-bar";
import { Toggle, ToggleThumb } from "../../react/src/components/toggle";

const pages = {
  page: () => (
    <>
      <Footer>
        <FooterLogo logoTitle="Jabatan Contoh" logo={null} />
      </Footer>
      {/* Text of another size around each bar, which it must not inherit */}
      <div style={{ fontSize: "11px", lineHeight: "13px" }}>
        {["small", "medium", "large"].map((size) => (
          <SearchBar key={size} size={size} label="Cari">
            <SearchBarInputContainer>
              <SearchBarInput data-search={size} />
            </SearchBarInputContainer>
          </SearchBar>
        ))}
      </div>
      <InputOTP maxLength={2} aria-label="Kod" data-otp>
        <InputOTPSlot index={0} data-slot />
        <InputOTPSlot index={1} data-slot />
      </InputOTP>
      <Toggle>
        <ToggleThumb aria-label="Pemberitahuan" />
      </Toggle>
    </>
  ),
  dialog: () => (
    <Dialog open>
      <DialogBody aria-describedby={undefined}>
        <DialogTitle>Tajuk</DialogTitle>
      </DialogBody>
    </Dialog>
  ),
  alert: () => (
    <AlertDialog open>
      <AlertDialogContent aria-describedby={undefined}>
        <AlertDialogTitle>Tajuk</AlertDialogTitle>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

const Page = pages[window.page];
createRoot(document.getElementById("root")).render(<Page />);
