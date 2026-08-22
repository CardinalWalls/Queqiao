"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

/** 按时区取当地 时:分（Intl 自动处理夏令时） */
function localTimeIn(timeZone: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

/** 两地小时差（含夏令时，用当地"日*24+时"相减） */
function offsetHours(tzA: string, tzB: string): number {
  const now = new Date();
  const partsFor = (tz: string) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: "numeric",
      hour12: false,
      day: "numeric",
    }).formatToParts(now);
  const read = (parts: Intl.DateTimeFormatPart[]) => {
    const day = Number(parts.find((p) => p.type === "day")?.value ?? 0);
    let hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
    if (hour === 24) hour = 0;
    return day * 24 + hour;
  };
  return Math.round(read(partsFor(tzA)) - read(partsFor(tzB)));
}

export default function HomePage() {
  const { t } = useTranslation();
  const [shanghai, setShanghai] = useState("--:--");
  const [rome, setRome] = useState("--:--");
  const [gap, setGap] = useState(7);

  useEffect(() => {
    const tick = () => {
      setShanghai(localTimeIn("Asia/Shanghai"));
      setRome(localTimeIn("Europe/Rome"));
      setGap(Math.abs(offsetHours("Asia/Shanghai", "Europe/Rome")));
    };
    tick();
    const id = setInterval(tick, 1000 * 20);
    return () => clearInterval(id);
  }, []);

  return (
    <main
      data-el="book-home"
      className="book-haze book-grain relative flex min-h-full flex-1 flex-col overflow-hidden"
    >
      <div className="absolute right-4 top-4 z-20" style={{ top: "max(16px, env(safe-area-inset-top, 0px))" }}>
        <LanguageSwitcher />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[420px] flex-1 flex-col px-7 pb-14">
        {/* 层1 · 我们是谁（轻，落款感） */}
        <header
          data-el="cover-identity"
          className="flex flex-col gap-2"
          style={{ paddingTop: "max(64px, env(safe-area-inset-top, 0px))" }}
        >
          <div className="flex items-baseline gap-2.5 text-[13px] tracking-wide text-muted-foreground">
            <b className="font-serif text-[14px] font-semibold text-foreground">
              {t("home.himLabel")}
            </b>
            <span>{t("home.himPlace")}</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="flex items-baseline gap-2.5 text-[13px] tracking-wide text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>{t("home.herPlace")}</span>
            <b className="font-serif text-[14px] font-semibold text-foreground">
              {t("home.herLabel")}
            </b>
          </div>
          <div className="mt-1.5 text-[12px] tracking-wide text-foreground/35">
            {t("home.distance")}
          </div>
        </header>

        {/* 层2 · 我们如何理解这段关系（主体 · 侧写） */}
        <section
          data-el="cover-portrait"
          className="flex flex-1 flex-col justify-center py-11"
        >
          <div className="mb-7 font-serif text-[15px] tracking-[0.5em] text-primary/90">
            {t("home.bookTitle")}
          </div>
          <p className="font-serif text-[23px] font-normal leading-[1.9] text-foreground">
            {t("home.portraitLead")}
          </p>
          <p className="mt-7 font-serif text-[15px] leading-[1.85] text-muted-foreground">
            {t("home.portraitBody")}
          </p>
          <p className="mt-4 font-serif text-[15px] leading-[1.85] text-foreground/35">
            {t("home.portraitClose")}
          </p>
        </section>

        {/* 层3 · 此刻在惦记什么（引子，通向下沉） */}
        <section
          data-el="cover-cue"
          className="mt-10 border-t border-foreground/10 pt-6"
        >
          <div className="mb-3.5 text-[11px] tracking-[0.28em] text-foreground/35">
            {t("home.cueLabel")}
          </div>
          <p className="font-serif text-[16px] leading-[1.9] text-foreground">
            {t("home.cueText")}
          </p>
          <div className="mt-6 flex items-center gap-2.5 text-[13px] tracking-wide text-muted-foreground">
            <span
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-foreground/30 text-[11px]"
              style={{ animation: "book-bob 2.4s ease-in-out infinite" }}
            >
              ↓
            </span>
            <span>{t("home.cueDown")}</span>
          </div>
        </section>

        {/* 今晚 · 活的一夜（先呈现会呼吸的两地时间；时间轴与展开随后搭建） */}
        <section
          data-el="tonight-strip"
          className="mt-9 rounded-2xl border border-border bg-card px-5 py-4 backdrop-blur-sm"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="font-serif text-[14px] tracking-[0.2em] text-primary">
              {t("home.tonightTitle")}
            </span>
            <span className="text-[11px] tabular-nums text-foreground/30">
              +{gap}h
            </span>
          </div>
          <div className="flex items-stretch gap-3">
            <div className="flex-1">
              <div className="text-[11px] tracking-wide text-muted-foreground">
                {t("home.shanghai")}
              </div>
              <div className="mt-0.5 font-serif text-[26px] leading-none tabular-nums text-foreground">
                {shanghai}
              </div>
            </div>
            <div className="w-px self-stretch bg-border" />
            <div className="flex-1 text-right">
              <div className="text-[11px] tracking-wide text-muted-foreground">
                {t("home.rome")}
              </div>
              <div className="mt-0.5 font-serif text-[26px] leading-none tabular-nums text-foreground">
                {rome}
              </div>
            </div>
          </div>
          <div className="mt-3 text-[11px] leading-relaxed text-foreground/30">
            {t("home.tonightHint")}
          </div>
        </section>
      </div>
    </main>
  );
}
