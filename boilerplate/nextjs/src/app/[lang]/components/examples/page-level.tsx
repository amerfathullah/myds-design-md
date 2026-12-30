"use client";

import {
  AnnounceBar,
  AnnounceBarDescription,
  AnnounceBarTag,
} from "@amerfathullah/myds-react/announce-bar";
import { Button } from "@amerfathullah/myds-react/button";
import { Checkbox } from "@amerfathullah/myds-react/checkbox";
import {
  CookieBanner,
  CookieBannerAction,
  CookieBannerClose,
  CookieBannerDescription,
  CookieBannerPreferences,
  CookieBannerPreferencesTrigger,
  CookieBannerTitle,
} from "@amerfathullah/myds-react/cookie-banner";
import { Label } from "@amerfathullah/myds-react/label";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ComponentExamples, Example, type ExamplesProps } from "./example";

const en = {
  onThisPage: "On this page",
  tryIt: "Try it",
  skiplink:
    "It's the first thing Tab reaches on a page. Reload this page and press Tab to see it. The code is in src/components/skip-link.tsx.",
  masthead:
    "It's at the top of every page, over the Navbar. The code is in src/components/site-masthead.tsx.",
  navbar:
    "It's under the Masthead. Make the window narrow to see its mobile menu. The code is in src/components/site-navbar.tsx.",
  footer:
    "It's at the end of every page. The code is in src/components/site-footer.tsx.",
  announceBar:
    "It goes under the Navbar, to say that a service is new or being tested.",
  cookieBanner:
    "It goes first on the page, before the skip link. This one asks, but sets no cookie, as the site has none that need consent.",
  show: "Show it",
  hide: "Hide it",
  beta: "Beta",
  trial: "This service is being tested.",
  title: "Cookies on this site",
  description:
    "We would like to use cookies to learn how people use this site. You choose.",
  necessary: "Needed for the site to work",
  analytics: "To count visits",
  accept: "Accept",
  reject: "Reject",
  customise: "Choose",
  save: "Save my choice",
  close: "Close",
};
const ms: typeof en = {
  onThisPage: "Pada halaman ini",
  tryIt: "Cuba",
  skiplink:
    "Ini perkara pertama yang dicapai oleh Tab pada halaman. Muat semula halaman ini dan tekan Tab untuk melihatnya. Kodnya ada dalam src/components/skip-link.tsx.",
  masthead:
    "Ia berada di bahagian atas setiap halaman, di atas Navbar. Kodnya ada dalam src/components/site-masthead.tsx.",
  navbar:
    "Ia berada di bawah Masthead. Kecilkan tetingkap untuk melihat menu mudah alihnya. Kodnya ada dalam src/components/site-navbar.tsx.",
  footer:
    "Ia berada di hujung setiap halaman. Kodnya ada dalam src/components/site-footer.tsx.",
  announceBar:
    "Ia diletakkan di bawah Navbar, untuk memberitahu bahawa perkhidmatan ini baharu atau sedang diuji.",
  cookieBanner:
    "Ia diletakkan paling awal pada halaman, sebelum pautan langkau. Yang ini hanya bertanya dan tidak menetapkan kuki, kerana laman ini tiada kuki yang memerlukan persetujuan.",
  show: "Tunjukkan",
  hide: "Sembunyikan",
  beta: "Beta",
  trial: "Perkhidmatan ini sedang diuji.",
  title: "Kuki di laman ini",
  description:
    "Kami ingin menggunakan kuki untuk mengetahui cara laman ini digunakan. Anda yang memilih.",
  necessary: "Diperlukan supaya laman ini berfungsi",
  analytics: "Untuk mengira lawatan",
  accept: "Terima",
  reject: "Tolak",
  customise: "Pilih",
  save: "Simpan pilihan saya",
  close: "Tutup",
};

export function PageLevelExamples(props: ExamplesProps) {
  const text = { en, ms }[props.lang];
  const [hasBar, setHasBar] = useState(false);
  const [barPlace, addBarPlace] = useFramePlace((element) =>
    document.getElementById("main")?.before(element),
  );
  const [hasBanner, setHasBanner] = useState(false);
  const [bannerPlace, addBannerPlace] = useFramePlace((element) =>
    document.body.prepend(element),
  );

  return (
    <>
      <ComponentExamples component="skiplink" {...props}>
        <Example title={text.onThisPage}>
          <p>{text.skiplink}</p>
        </Example>
      </ComponentExamples>
      <ComponentExamples component="masthead" {...props}>
        <Example title={text.onThisPage}>
          <p>{text.masthead}</p>
        </Example>
      </ComponentExamples>
      <ComponentExamples component="navbar" {...props}>
        <Example title={text.onThisPage}>
          <p>{text.navbar}</p>
        </Example>
      </ComponentExamples>
      <ComponentExamples component="footer" {...props}>
        <Example title={text.onThisPage}>
          <p>{text.footer}</p>
        </Example>
      </ComponentExamples>

      <ComponentExamples component="announce-bar" {...props}>
        <Example title={text.tryIt}>
          <p>{text.announceBar}</p>
          <ShowButton
            describedBy="announce-bar-name"
            text={text}
            isShown={hasBar}
            onChange={(isShown) => {
              addBarPlace();
              setHasBar(isShown);
            }}
          />
        </Example>
        {barPlace &&
          hasBar &&
          createPortal(
            <AnnounceBar>
              <AnnounceBarTag variant="primary" mode="pill">
                {text.beta}
              </AnnounceBarTag>
              <AnnounceBarDescription>{text.trial}</AnnounceBarDescription>
            </AnnounceBar>,
            barPlace,
          )}
      </ComponentExamples>

      <ComponentExamples component="cookie-banner" {...props}>
        <Example title={text.tryIt}>
          <p>{text.cookieBanner}</p>
          <ShowButton
            describedBy="cookie-banner-name"
            text={text}
            isShown={hasBanner}
            onChange={(isShown) => {
              addBannerPlace();
              setHasBanner(isShown);
            }}
          />
        </Example>
        {bannerPlace &&
          createPortal(
            <CookieBanner
              open={hasBanner}
              onOpenChange={setHasBanner}
              closeLabel={text.close}
            >
              <CookieBannerTitle>{text.title}</CookieBannerTitle>
              <CookieBannerDescription>
                {text.description}
              </CookieBannerDescription>
              <CookieBannerPreferences className="flex flex-col gap-3 py-3">
                <div className="flex items-center gap-2">
                  <Checkbox id="cookies-necessary" checked disabled />
                  <Label htmlFor="cookies-necessary" size="small">
                    {text.necessary}
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="cookies-analytics" />
                  <Label htmlFor="cookies-analytics" size="small">
                    {text.analytics}
                  </Label>
                </div>
              </CookieBannerPreferences>
              <CookieBannerAction>
                <CookieBannerClose asChild>
                  <Button variant="default-outline">{text.accept}</Button>
                </CookieBannerClose>
                <CookieBannerClose asChild>
                  <Button variant="default-outline">{text.reject}</Button>
                </CookieBannerClose>
                <CookieBannerPreferencesTrigger
                  variant="default-ghost"
                  size="small"
                >
                  {text.customise}
                </CookieBannerPreferencesTrigger>
              </CookieBannerAction>
              <CookieBannerAction preferences>
                <CookieBannerClose asChild>
                  <Button variant="primary-fill">{text.save}</Button>
                </CookieBannerClose>
              </CookieBannerAction>
            </CookieBanner>,
            bannerPlace,
          )}
      </ComponentExamples>
    </>
  );
}

type ShowButtonProps = {
  /** The `id` of the name of what it shows */
  describedBy: string;
  text: typeof en;
  isShown: boolean;
  onChange: (isShown: boolean) => void;
};

function ShowButton({ describedBy, text, isShown, onChange }: ShowButtonProps) {
  return (
    <Button
      variant="default-outline"
      size="medium"
      className="w-fit"
      aria-describedby={describedBy}
      onClick={() => onChange(!isShown)}
    >
      {isShown ? text.hide : text.show}
    </Button>
  );
}

/**
 * Makes the element a component goes in, where it goes in the page frame. On
 * your own site, add the component to `src/components/page-frame.tsx` instead:
 * a CookieBanner before `<SkipLink>`, and an AnnounceBar before `<main>`.
 */
function useFramePlace(addTo: (element: HTMLElement) => void) {
  const [element, setElement] = useState<HTMLElement>();
  // It goes when people leave the page
  useEffect(() => () => element?.remove(), [element]);
  function add() {
    if (element) return;
    const added = document.createElement("div");
    addTo(added);
    setElement(added);
  }
  return [element, add] as const;
}
