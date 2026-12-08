"use client";

import { useEffect, useState } from "react";

/**
 * 一時的なデバッグ用：URL に ?overflow を付けると、画面の右にはみ出している要素を赤枠で囲み一覧表示する。
 * 横はみ出しの原因が特定できたら削除する。
 */
export default function OverflowDebugger() {
  const [lines, setLines] = useState<string[] | null>(null);

  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("overflow")) return;

    const check = () => {
      const width = document.documentElement.clientWidth;
      const found: string[] = [
        `clientWidth=${width} scrollWidth=${document.documentElement.scrollWidth} scale=${window.visualViewport?.scale ?? "?"}`,
      ];
      document.querySelectorAll<HTMLElement>("body *").forEach((element) => {
        if (element.closest("[data-overflow-debugger]")) return;
        const rect = element.getBoundingClientRect();
        if (rect.right <= width + 1) return;
        element.style.outline = "2px solid red";
        const className = typeof element.className === "string" ? element.className : "";
        const text = (element.textContent ?? "").trim().slice(0, 30);
        found.push(`<${element.tagName.toLowerCase()}> right=${Math.round(rect.right)} class="${className}" text="${text}"`);
      });
      setLines(found);
    };

    const timer = window.setTimeout(check, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!lines) return null;

  return (
    <div
      data-overflow-debugger
      className="fixed inset-x-0 bottom-0 z-[100] max-h-[50vh] overflow-auto bg-black/90 p-2 text-[10px] text-white break-all"
    >
      <button type="button" className="mb-1 underline" onClick={() => setLines(null)}>閉じる</button>
      {lines.map((line, index) => (
        <p key={index} className="border-b border-white/20 py-0.5">{line}</p>
      ))}
    </div>
  );
}
