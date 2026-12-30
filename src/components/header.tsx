"use client";

import * as m from "framer-motion/m";
import { useParams } from "next/navigation";
import NextLink from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useLayoutEffect } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { preferredTheme, toggleTheme } from "@/lib/theme";
import { homeUrl, sectionPath, sections, sectionUrl } from "@/lib/routes";
import { useOpenModal } from "./assistant-provider";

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
          className="absolute inset-x-0 bottom-1 h-1 origin-left scale-x-0 bg-line transition-transform duration-200 ease-out-soft group-hover:scale-x-100"
        />
        {active && (
          <m.span
            layoutId="nav-active"
            aria-hidden="true"
            className="absolute inset-x-0 bottom-1 h-1 bg-signal"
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
  const recruiter = useTranslations("Recruiter");
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const openModal = useOpenModal();
  const isHome = pathname === "/";

  // Trocar de idioma recria o <html>, que perde o tema aplicado pelo script do layout.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme ??= preferredTheme();
  }, [locale]);

  return (
    <header style={{ viewTransitionName: "site-header" }} className="label sticky top-0 z-20 bg-bg shadow-[0_4px_0_var(--line-soft)]">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:bg-surface focus:p-3">
        {t("skip")}
      </a>
      <div className="mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-x-6 px-5 pt-2 lg:h-[4.5rem] lg:px-8 lg:pt-0">
        <nav aria-label={t("label")} className="order-last -mx-1 w-[calc(100%+0.5rem)] overflow-x-auto lg:order-none lg:w-auto">
          <ul className="flex justify-between gap-1.5 px-1 text-[clamp(1rem,5vw,1.4rem)] whitespace-nowrap md:justify-start md:gap-7 lg:text-2xl">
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
        <div className="flex w-full items-center justify-between gap-1 sm:gap-5 lg:w-auto">
          <div className="flex items-center gap-3 sm:gap-5">
            <button type="button" onClick={() => openModal("recruiter")} className="press py-2 text-signal hover:text-ink">
              {recruiter("open")}
            </button>
            <button type="button" onClick={() => openModal("assistant")} className="press py-2 hover:text-signal">
              {ask("openShort")}
            </button>
          </div>
          <div className="-mr-2 flex items-center sm:gap-2">
            <Link
              // @ts-expect-error -- pathname e params sempre combinam: vêm da rota atual.
              href={{ pathname, params }}
              locale={locale === "pt" ? "en" : "pt"}
              aria-label={t("language")}
              className="press grid size-10 place-items-center hover:text-signal"
            >
              {locale === "pt" ? "EN" : "PT"}
            </Link>
            <button type="button" onClick={toggleTheme} className="press relative grid size-10 place-items-center hover:text-signal">
              <span className="sr-only">
                <span className="dark:hidden">{t("themeDark")}</span>
                <span className="hidden dark:inline">{t("themeLight")}</span>
              </span>
              {/* Sol no tema claro e lua no escuro, em grade de 12x12. */}
              <svg viewBox="0 0 12 12" shapeRendering="crispEdges" fill="currentColor" className="size-6" aria-hidden="true">
                <path className="dark:hidden" d="M4 3h4v1h1v4H8v1H4V8H3V4h1zM5 0h2v2H5zM5 10h2v2H5zM0 5h2v2H0zM10 5h2v2h-2zM1 1h2v2H1zM9 1h2v2H9zM1 9h2v2H1zM9 9h2v2H9z" />
                <path className="hidden dark:block" d="M4 1h3v1H6v1H5v4h1v1h1v1h4v1h-1v1H8v1H4v-1H2v-1H1V8H0V5h1V3h1V2h2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
