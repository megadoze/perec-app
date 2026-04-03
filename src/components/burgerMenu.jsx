"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import LanguageSwitcher from "./langSwitch";

export default function BurgerMenu() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("categoryName");
  const [opened, setOpened] = useState(false);

  const localePrefix = locale === "ru" ? "" : `/${locale}`;

  const normalizedPath =
    pathname === "/en"
      ? "/"
      : pathname.startsWith("/en/")
        ? pathname.replace("/en", "")
        : pathname === "/ru"
          ? "/"
          : pathname.startsWith("/ru/")
            ? pathname.replace("/ru", "")
            : pathname;

  const parts = normalizedPath.split("/").filter(Boolean);
  const category = parts[0] || null;

  useEffect(() => {
    document.body.style.overflow = opened ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened]);

  const closeMenu = () => setOpened(false);

  return (
    <>
      <button
        onClick={() => setOpened(true)}
        className="flex flex-col justify-center items-end w-6 h-6 gap-[6px]"
        aria-label="Открыть меню"
      >
        <span className="w-full h-[2px] bg-black dark:bg-white"></span>
        <span className="w-2/3 h-[2px] bg-black dark:bg-white"></span>
      </button>

      <div
        className={`fixed inset-0 z-50 bg-black bg-opacity-50 transition-opacity duration-300 ${
          opened
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMenu}
      >
        <div
          className={`transition-all duration-300 transform ${
            opened ? "translate-x-0" : "translate-x-full"
          } w-full md:w-[360px] h-full bg-white dark:bg-gray-800 p-6 ml-auto`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative">
            <button
              className="absolute top-0 right-0 text-xl text-zinc-600 dark:text-white"
              onClick={closeMenu}
              aria-label="Закрыть меню"
            >
              ✕
            </button>

            <nav className="flex flex-col gap-4 text-lg pt-10 font-light">
              <Link
                href={`${localePrefix}/`}
                onClick={closeMenu}
                className={
                  category === null
                    ? "underline underline-offset-[6px] decoration-red-500 decoration-2"
                    : ""
                }
              >
                {t("home") || "Главная"}
              </Link>

              <Link
                href={`${localePrefix}/politics`}
                onClick={closeMenu}
                className={
                  category === "politics"
                    ? "underline underline-offset-[6px] decoration-red-500 decoration-2"
                    : ""
                }
              >
                {t("politics")}
              </Link>

              <Link
                href={`${localePrefix}/economics`}
                onClick={closeMenu}
                className={
                  category === "economics"
                    ? "underline underline-offset-[6px] decoration-red-500 decoration-2"
                    : ""
                }
              >
                {t("economics")}
              </Link>

              <Link
                href={`${localePrefix}/life`}
                onClick={closeMenu}
                className={
                  category === "life"
                    ? "underline underline-offset-[6px] decoration-red-500 decoration-2"
                    : ""
                }
              >
                {t("life")}
              </Link>

              <Link
                href={`${localePrefix}/culture`}
                onClick={closeMenu}
                className={
                  category === "culture"
                    ? "underline underline-offset-[6px] decoration-red-500 decoration-2"
                    : ""
                }
              >
                {t("culture")}
              </Link>

              <Link
                href={`${localePrefix}/bezkupur`}
                onClick={closeMenu}
                className={
                  category === "bezkupur"
                    ? "underline underline-offset-[6px] decoration-red-500 decoration-2"
                    : ""
                }
              >
                {t("bezkupur")}
              </Link>

              <Link
                href={`${localePrefix}/podcasts`}
                onClick={closeMenu}
                className={
                  category === "podcasts"
                    ? "underline underline-offset-[6px] decoration-red-500 decoration-2"
                    : ""
                }
              >
                {t("podcasts")}
              </Link>

              <Link
                href={`${localePrefix}/media`}
                onClick={closeMenu}
                className={
                  category === "media"
                    ? "underline underline-offset-[6px] decoration-red-500 decoration-2"
                    : ""
                }
              >
                {t("media")}
              </Link>
            </nav>

            <div className="mt-10 text-lg">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
