"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * 一時的なデバッグ用：URL に ?overflow を付けると、横はみ出しの情報を画面下に表示する。
 * 横はみ出しの原因が特定できたら削除する。
 */
function describe(element: Element) {
  const className = typeof (element as HTMLElement).className === "string" ? (element as HTMLElement).className : "";
  const text = (element.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 30);
  return `<${element.tagName.toLowerCase()}> class="${className.slice(0, 80)}" text="${text}"`;
}

export default function OverflowDebugger() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(true);
  const [lines, setLines] = useState<string[]>([]);

  const check = useCallback(() => {
    const html = document.documentElement;
    const width = html.clientWidth;
    const found: string[] = [
      `${new Date().toLocaleTimeString()} path=${window.location.pathname}`,
      `html client=${width} scroll=${html.scrollWidth} / body client=${document.body.clientWidth} scroll=${document.body.scrollWidth}`,
      `innerWidth=${window.innerWidth} visualViewport=${Math.round(window.visualViewport?.width ?? 0)} scale=${window.visualViewport?.scale?.toFixed(3) ?? "?"} dpr=${window.devicePixelRatio}`,
    ];
    let count = 0;
    document.querySelectorAll<HTMLElement>("body *").forEach((element) => {
      if (element.closest("[data-overflow-debugger]")) return;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      const over = rect.right > width + 1 || rect.left < -1;
      const inner = element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).overflowX === "visible";
      if (!over && !inner) return;
      if (over) element.style.outline = "2px solid red";
      if (count++ > 40) return;
      found.push(
        `${over ? "[はみ出し]" : "[中身が超過]"} L=${Math.round(rect.left)} R=${Math.round(rect.right)} W=${Math.round(rect.width)} sw=${element.scrollWidth} cw=${element.clientWidth} ${describe(element)}`,
      );
    });
    if (count === 0) found.push("はみ出し要素なし");
    setLines(found);
  }, []);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("overflow")) return;
    setEnabled(true);
    const timer = window.setTimeout(check, 3000);
    return () => window.clearTimeout(timer);
  }, [check]);

  if (!enabled) return null;

  return (
    <div
      data-overflow-debugger
      className="fixed inset-x-0 bottom-0 z-100 max-h-[50vh] overflow-auto bg-black/90 p-2 text-[10px] text-white break-all"
    >
      <div className="mb-1 flex gap-4">
        <button type="button" className="underline" onClick={check}>再チェック</button>
        <button type="button" className="underline" onClick={() => setOpen((value) => !value)}>{open ? "たたむ" : "ひらく"}</button>
      </div>
      {open && lines.map((line, index) => (
        <p key={index} className="border-b border-white/20 py-0.5">{line}</p>
      ))}
    </div>
  );
}
