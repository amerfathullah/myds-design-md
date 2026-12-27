"use client";
import { useContext, useRef, useState, FunctionComponent } from "react";
import {
  SearchBar,
  SearchBarInput,
  SearchBarInputContainer,
  SearchBarSearchButton,
  SearchBarClearButton,
  SearchBarHint,
} from "@amerfathullah/myds-react/search-bar";
import { Pill } from "@amerfathullah/myds-react/pill";
import { SearchShortcutCheckbox, useSearchShortcut } from "../search-shortcut";
import { SearchContext } from "./SearchProvider";
import { getRosetta } from "@/locales/_server";
import { useParams } from "next/navigation";

const SearchBarIcon: FunctionComponent = () => {
  const params = useParams();
  const { t } = getRosetta(params.lang as "en" | "ms");
  const context = useContext(SearchContext);
  if (!context)
    throw new Error("SearchBarIcons must be used within a SearchProvider");
  const { query, setQuery } = context;

  const [hasFocus, setHasFocus] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const shortcut = useSearchShortcut(inputRef);

  return (
    <div className="flex flex-col items-center gap-3 *:first:w-full">
      <SearchBar
        size="large"
        onBlur={(e) => {
          const blurredByChild = e.currentTarget.contains(e.relatedTarget);
          if (blurredByChild) return;
          setHasFocus(false);
        }}
      >
        <SearchBarInputContainer>
          <SearchBarInput
            ref={inputRef}
            aria-label={t("searchbar.searchname")}
            placeholder={t("searchbar.searchname")}
            onValueChange={(newValue) => setQuery(newValue)}
            onFocus={() => setHasFocus(true)}
            onBlur={() => setHasFocus(false)}
          />
          {query && (
            <SearchBarClearButton
              aria-label={t("searchbar.clear")}
              onClick={() => setQuery("")}
            />
          )}
          {shortcut && !hasFocus && (
            <SearchBarHint className="hidden sm:flex">
              {t("searchbar.press")} <Pill size="small">/</Pill>{" "}
              {t("searchbar.tosearch")}
            </SearchBarHint>
          )}
          <SearchBarSearchButton aria-label={t("searchbar.search")} />
        </SearchBarInputContainer>
      </SearchBar>
      <SearchShortcutCheckbox>{t("searchbar.shortcut")}</SearchShortcutCheckbox>
    </div>
  );
};

SearchBarIcon.displayName = "SearchBarIcon";

export default SearchBarIcon;
