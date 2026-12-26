"use client";
import { Button } from "@amerfathullah/myds-react/button";
import { IconData } from "./IconDataList";
import {
  FunctionComponent,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CopyIcon } from "@amerfathullah/myds-react/icon";
import { SearchContext } from "./SearchProvider";
import { useParams } from "next/navigation";
import { getRosetta } from "@/locales/_server";

type IconGridItemProps = {
  icon: IconData;
  /** The copy button's name */
  label: string;
  /** What came of copying this icon, shown in place of the copy icon */
  message?: string;
  onCopy: (svg: string) => void;
};

const IconGridItem: FunctionComponent<IconGridItemProps> = ({
  icon,
  label,
  message,
  onCopy,
}) => {
  const iconRef = useRef<HTMLDivElement>(null);

  return (
    <div>
      <div className="relative flex h-[140px] w-full flex-col items-center justify-center rounded-xl border border-black shadow-md">
        <div ref={iconRef} className="flex items-center justify-center">
          {icon.svg}
        </div>
        <div className="absolute h-full w-full opacity-0 focus-within:opacity-100 hover:opacity-100">
          <Button
            aria-label={label}
            onClick={() => onCopy(iconRef.current?.innerHTML ?? "")}
            className="text-txt-black-500 flex h-full w-full flex-row-reverse items-start rounded-lg border-0 bg-transparent p-4 hover:bg-gray-50/10 dark:text-[#303030]"
          >
            {message ? (
              <span className="text-txt-black-700 text-body-xs rounded-md font-normal transition">
                {message}
              </span>
            ) : (
              <div className="text-txt-black-700 rounded-md">
                <CopyIcon className="size-4" />
              </div>
            )}
          </Button>
        </div>
      </div>
      <p className="text-txt-black-500 text-body-sm max-w-full py-2 text-center text-wrap">
        {icon.name}
      </p>
    </div>
  );
};

IconGridItem.displayName = "IconGridItem";

// Two sets can each have an icon of the same name
const iconKey = ({ type, name }: IconData) => `${type}-${name}`;

const ResultMap: FunctionComponent = () => {
  const params = useParams();
  const { t } = getRosetta(params.lang as "en" | "ms");
  const context = useContext(SearchContext);
  if (!context)
    throw new Error("SearchContext must be used within a SearchProvider");
  const { result } = context;

  // The last copy: its icon, whether it worked, and its number
  const [copy, setCopy] = useState<{
    key: string;
    copied: boolean;
    id: number;
  } | null>(null);

  useEffect(() => {
    if (!copy) return;
    const timer = setTimeout(() => setCopy(null), 2000);
    return () => clearTimeout(timer);
  }, [copy]);

  const handleCopy = async (key: string, svg: string) => {
    let copied = true;
    try {
      // Browsers leave out `navigator.clipboard` on a page not served securely
      await navigator.clipboard.writeText(svg);
    } catch {
      copied = false;
    }
    setCopy((last) => ({ key, copied, id: (last?.id ?? 0) + 1 }));
  };

  return (
    <>
      <div role="status" className="sr-only">
        {copy && (
          // A new element for each copy, so the same words are announced again
          <span key={copy.id}>
            {copy.copied ? t("icons.copied") : t("icons.copyFailed")}
          </span>
        )}
      </div>
      <div className="icon-custom-grid-cols grid gap-2 py-8">
        {result.map((icon) => {
          const key = iconKey(icon);
          return (
            <IconGridItem
              key={key}
              icon={icon}
              label={`${t("icons.copy")} ${icon.name}`}
              message={
                copy?.key === key
                  ? copy.copied
                    ? `${t("icons.copied")}!`
                    : t("icons.copyFailed")
                  : undefined
              }
              onCopy={(svg) => handleCopy(key, svg)}
            />
          );
        })}
      </div>
    </>
  );
};

ResultMap.displayName = "ResultMap";

export default ResultMap;
