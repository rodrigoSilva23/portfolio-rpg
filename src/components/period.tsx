import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "@/lib/content";

export function Period({ start, end }: { start: string; end: string | null }) {
  const locale = useLocale();
  const t = useTranslations("Experience");
  return (
    <>
      <time dateTime={start}>{formatDate(start, locale)}</time>
      {end ? (
        <>
          {` ${t("to")} `}
          <time dateTime={end}>{formatDate(end, locale)}</time>
        </>
      ) : (
        ` ${t("now")}`
      )}
    </>
  );
}
