"use client";

import * as m from "framer-motion/m";
import { useParams } from "next/navigation";
import NextLink from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useLayoutEffect } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { preferredTheme, toggleTheme } from "@/lib/theme";
import { homeUrl, sectionPath, sections, sectionUrl } from "@/lib/routes";
import { useOpenAssistant } from "./assistant-provider";

type NavItemProps = {
  href: string;
  active: boolean;
  children: React.ReactNode;
};

function NavItem({ href, active, children }: NavItemProps) {
  return (
    <li>
      <NextLink href={href} aria-current={active ? "page" : undefined} className="group relative block py-2.5">
        {children}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-1.5 h-0.5 origin-left scale-x-0 bg-line transition-transform duration-200 ease-out-soft group-hover:scale-x-100"
        />
        {active && (
          <m.span
            layoutId="nav-active"
            aria-hidden="true"
            className="absolute inset-x-0 bottom-1.5 h-0.5 bg-signal"
            transition={{ type: "spring", stiffness: 420, damping: 38 }}
          />
        )}
      </NextLink>
    </li>
  );
}

export function Header() {
  const t = useTranslations("Nav");
  const ask = useTranslations("Ask");
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const openPalette = useOpenAssistant();
  const isHome = pathname === "/";

  // Trocar de idioma recria o <html>, que perde o tema aplicado pelo script do layout.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme ??= preferredTheme();
  }, [locale]);

  return (
    <header style={{ viewTransitionName: "site-header" }} className="sticky top-0 z-20 bg-bg shadow-[0_1px_0_var(--line-soft)]">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:bg-surface focus:p-3">
        {t("skip")}
      </a>
      <div className="mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-x-6 px-5 pt-2 lg:h-[4.5rem] lg:px-8 lg:pt-0">
        <nav aria-label={t("label")} className="order-last -mx-1 w-[calc(100%+0.5rem)] overflow-x-auto lg:order-none lg:w-auto">
          <ul className="flex justify-between gap-1.5 px-1 text-[clamp(0.8125rem,3.9vw,0.95rem)] whitespace-nowrap md:justify-start md:gap-7 lg:text-[1.0625rem]">
            <NavItem href={homeUrl(locale)} active={isHome}>
              {t("home")}
            </NavItem>
            {sections.map((id) => (
              <NavItem key={id} href={sectionUrl(id, locale)} active={pathname.startsWith(sectionPath[id])}>
                {t(id)}
              </NavItem>
            ))}
          </ul>
        </nav>
        <div className="flex w-full items-center justify-between gap-5 lg:w-auto">
          <button type="button" onClick={openPalette} className="press py-2 font-semibold hover:text-signal">
            {ask("openShort")}
          </button>
          <div className="-mr-2 flex items-center gap-2">
            <Link
              // @ts-expect-error -- pathname e params sempre combinam: vêm da rota atual.
              href={{ pathname, params }}
              locale={locale === "pt" ? "en" : "pt"}
              aria-label={t("language")}
              className="press grid size-10 place-items-center font-semibold hover:text-signal"
            >
              {locale === "pt" ? "EN" : "PT"}
            </Link>
            <button type="button" onClick={toggleTheme} className="press relative grid size-10 place-items-center hover:text-signal">
              <span className="sr-only">
                <span className="dark:hidden">{t("themeDark")}</span>
                <span className="hidden dark:inline">{t("themeLight")}</span>
              </span>
              <svg viewBox="0 0 24 24" className="size-6 transition-transform duration-300 ease-out-soft dark:rotate-180" aria-hidden="true">
                <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
