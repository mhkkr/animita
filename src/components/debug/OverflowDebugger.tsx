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

function overflowing() {
  const html = document.documentElement;
  return html.scrollWidth > html.clientWidth;
}

/** 要素を一時的に display:none にして、はみ出しが消えるかを調べる */
function fixesWhenHidden(element: HTMLElement) {
  const previous = element.style.display;
  element.style.display = "none";
  const fixed = !overflowing();
  element.style.display = previous;
  return fixed;
}

/** はみ出しが消える要素を奥へたどり、原因の要素までの経路を返す */
function findCulprit() {
  const path: HTMLElement[] = [];
  let current: HTMLElement = document.body;
  for (;;) {
    const children = Array.from(current.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement && !child.hasAttribute("data-overflow-debugger"),
    );
    const next = children.find(fixesWhenHidden);
    if (!next) break;
    path.push(next);
    current = next;
  }
  return path;
}

function detail(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const after = getComputedStyle(element, "::after").content;
  const before = getComputedStyle(element, "::before").content;
  return `L=${Math.round(rect.left)} R=${Math.round(rect.right)} W=${Math.round(rect.width)} sw=${element.scrollWidth} pos=${style.position} ml=${style.marginLeft} mr=${style.marginRight} before=${before} after=${after}`;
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

  const hunt = useCallback(() => {
    if (!overflowing()) {
      setLines([`${new Date().toLocaleTimeString()} 現在はみ出していません`]);
      return;
    }
    const path = findCulprit();
    const found = [`${new Date().toLocaleTimeString()} 犯人探し（上ほど外側、最後が原因）`];
    if (path.length === 0) found.push("単独で消すと直る要素が見つかりませんでした");
    path.forEach((element, index) => {
      found.push(`${index + 1}. ${describe(element)}`);
      if (index >= path.length - 3) found.push(`   ${detail(element)}`);
    });
    const last = path[path.length - 1];
    if (last) {
      last.style.outline = "3px solid lime";
      found.push(`原因の中身: ${last.outerHTML.slice(0, 400)}`);
    }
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
        <button type="button" className="underline" onClick={hunt}>犯人探し</button>
        <button type="button" className="underline" onClick={check}>再チェック</button>
        <button type="button" className="underline" onClick={() => setOpen((value) => !value)}>{open ? "たたむ" : "ひらく"}</button>
      </div>
      {open && lines.map((line, index) => (
        <p key={index} className="border-b border-white/20 py-0.5">{line}</p>
      ))}
    </div>
  );
}
