
import { Record, Episode } from "~/features/apollo/generated-types";

import Icons from "~/components/icons/Icons";

const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });

/** 絵文字や結合文字を1文字として数えるため、書記素単位に分割する */
function graphemes(text: string) {
  return Array.from(segmenter.segment(text), ({ segment }) => segment);
}

function lengthMax140(comment: string, base: string, url: string) {
  const basePlusUrl = `${base}\n${url}`;
  if (graphemes(`${comment}${basePlusUrl}`).length > 140) {
    const baseLength = graphemes(base).length;
    const urlLength = graphemes(url).length / 2;
    const commentGraphemes = graphemes(comment);
    const subComment = commentGraphemes.slice(0, Math.max(0, Math.floor(140 - (baseLength + urlLength)))).join("");
    if (subComment !== comment) {
      return base + subComment + " [...]" + "\n\n";
    }
  }
  return base + comment + "\n\n";
}

/** X の投稿画面をポップアップで開く */
function openXShare(text: string, url: string) {
  const shareUrl = `https://x.com/intent/post?${new URLSearchParams({ text, url })}`;
  const width = 550;
  const height = 400;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;
  window.open(shareUrl, "_blank", `noopener,noreferrer,width=${width},height=${height},left=${left},top=${top}`);
}

export default function Twitter({ record, episode, close }: { record: Record, episode: Episode, close: () => void }) {
  const url = `https://annict.com/works/${episode.work.annictId}/episodes/${episode.annictId}`;
  const text = record.comment ?
    lengthMax140(record.comment, `#${episode.work.twitterHashtag} ${episode.numberText}\n\n`, url) :
    `${episode.numberText} ${episode.title} #${episode.work.twitterHashtag} を視聴しました。`;

  return (
    <button
      className="flex items-center px-2 py-1.5 hover:underline"
      type="button"
      onClick={() => {
        openXShare(text, url);
        close();
      }}
    >
      <Icons id="twitter" type="brand" className="mr-1.5" />
      シェア
    </button>
  );
}