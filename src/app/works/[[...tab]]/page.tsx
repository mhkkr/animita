import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { worksSeasonFromSegments, worksSeasonHref } from "~/libs/worksTab";

type Params = {
  params: Promise<{ tab?: string[] }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const season = worksSeasonFromSegments((await params).tab);
  if (!season) return { title: "ページが見つかりません" };
  return { title: "見つける" };
}

export default async function WorksPage({ params }: Params) {
  const segments = (await params).tab;
  const season = worksSeasonFromSegments(segments);
  if (!season) notFound();

  // 以前の /works/previous, /works/next は期のキーの URL へ移す
  if (segments?.[0] === "previous" || segments?.[0] === "next") {
    redirect(worksSeasonHref(season));
  }

  // Next.js はページ要素の位置までスクロールする。null だと直前の位置が残る。
  return <div className="h-0" />;
}
