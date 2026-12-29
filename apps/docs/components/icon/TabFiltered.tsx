"use client";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@amerfathullah/myds-react/tabs";
import { clx } from "@amerfathullah/myds-react/utils";
import { IconType } from "./IconDataList";
import { FocusEvent, FunctionComponent, useContext } from "react";
import ResultMap from "./ResultMap";
import { SearchContext } from "./SearchProvider";
import { getRosetta } from "@/locales/_server";
import { useParams } from "next/navigation";

const ICON_SETS: (IconType | "all")[] = [
  "all",
  "generic",
  "filled",
  "wysiwyg",
  "social_media",
  "media",
  "legacy",
];

// A browser may not scroll to a focused tab that's already partly in view (#617)
const scrollToTab = (event: FocusEvent<HTMLElement>) =>
  event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });

const TabFiltered: FunctionComponent = () => {
  const params = useParams();
  const { t } = getRosetta(params.lang as "en" | "ms");
  const context = useContext(SearchContext);
  if (!context)
    throw new Error("SearchContext must be used within a SearchProvider");

  const { result, setType } = context;

  return (
    <Tabs
      size="medium"
      variant="pill"
      defaultValue="all"
      onValueChange={(value) => setType(value as IconType)}
    >
      <TabsList
        aria-label={t("tabfilter.label")}
        width="full"
        // The 4px on each side is room for a tab's focus ring, which the list
        // would cut off. Without `-safe`, tabs that don't fit would be centred
        // too, and no scrolling would reach the start of the first. A tab that's
        // scrolled to stops 4px clear of the 56px sticky header and of the
        // window's bottom edge, for the ring again (#620).
        className={clx(
          "no-scrollbar flex-grow scroll-px-1 items-center overflow-x-scroll scroll-smooth px-1 text-nowrap *:scroll-mt-15 *:scroll-mb-1 md:justify-center-safe",
        )}
      >
        <TabsTrigger value="all" onFocus={scrollToTab}>
          {t("tabfilter.all")}
        </TabsTrigger>
        <TabsTrigger value="generic" onFocus={scrollToTab}>
          {t("tabfilter.generic")}
        </TabsTrigger>
        <TabsTrigger value="filled" onFocus={scrollToTab}>
          {t("tabfilter.filled")}
        </TabsTrigger>
        <TabsTrigger value="wysiwyg" onFocus={scrollToTab}>
          {t("tabfilter.wysiwyg")}
        </TabsTrigger>
        <TabsTrigger value="social_media" onFocus={scrollToTab}>
          {t("tabfilter.socialmedia")}
        </TabsTrigger>
        <TabsTrigger value="media" onFocus={scrollToTab}>
          {t("tabfilter.media")}
        </TabsTrigger>
        <TabsTrigger value="legacy" onFocus={scrollToTab}>
          {t("tabfilter.legacy")}
        </TabsTrigger>
      </TabsList>
      {/* Outside the panels, which remount the grid: a status is announced only
          if it was on the page before its text changed */}
      <p
        role="status"
        className="text-txt-black-500 text-body-sm pt-6 text-center"
      >
        {result.length === 0
          ? t("icons.noMatch")
          : result.length === 1
            ? t("icons.countOne")
            : t("icons.count", { count: result.length })}
      </p>
      {ICON_SETS.map((set) => (
        // The icons take the page's text colour, not the panel's. With Shift+Tab
        // held down, the smooth scroll to a focused panel can end after the tab
        // before it gets focus, so it stops with the tabs in view, 60px from the
        // top. They start 90px above the panel: a 42px tab, the list's 4px of
        // padding and the 44px count (#620).
        <TabsContent
          key={set}
          value={set}
          className="scroll-mt-37.5 text-inherit"
        >
          <ResultMap />
        </TabsContent>
      ))}
    </Tabs>
  );
};

TabFiltered.displayName = "TabFiltered";

export default TabFiltered;
