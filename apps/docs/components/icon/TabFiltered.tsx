"use client";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@amerfathullah/myds-react/tabs";
import { clx } from "@amerfathullah/myds-react/utils";
import { IconType } from "./IconDataList";
import { FunctionComponent, useContext } from "react";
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
        className={clx(
          "no-scrollbar flex-grow items-center overflow-x-scroll scroll-smooth text-nowrap md:justify-center",
        )}
      >
        <TabsTrigger value="all">{t("tabfilter.all")}</TabsTrigger>
        <TabsTrigger value="generic">{t("tabfilter.generic")}</TabsTrigger>
        <TabsTrigger value="filled">{t("tabfilter.filled")}</TabsTrigger>
        <TabsTrigger value="wysiwyg">{t("tabfilter.wysiwyg")}</TabsTrigger>
        <TabsTrigger value="social_media">
          {t("tabfilter.socialmedia")}
        </TabsTrigger>
        <TabsTrigger value="media">{t("tabfilter.media")}</TabsTrigger>
        <TabsTrigger value="legacy">{t("tabfilter.legacy")}</TabsTrigger>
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
        // The icons take the page's text colour, not the panel's
        <TabsContent key={set} value={set} className="text-inherit">
          <ResultMap />
        </TabsContent>
      ))}
    </Tabs>
  );
};

TabFiltered.displayName = "TabFiltered";

export default TabFiltered;
