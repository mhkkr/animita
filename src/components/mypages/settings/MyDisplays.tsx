import MyEpisodeRatingColor from '~/components/mypages/settings/MyEpisodeRatingColor';
import MyFinalEpisodeLabel from '~/components/mypages/settings/MyFinalEpisodeLabel';
import MySelect from '~/components/mypages/settings/MySelect';

export default function MyDisplays() {
  return (
    <section>
      <header className="px-4">
        <h1 className="text-lg font-bold">表示</h1>
      </header>

      <div className="mt-4 grid gap-6 px-4">
        <section>
          <h2 className="mb-2 font-bold">エピソード</h2>
          <ul className="grid gap-2">
            <li><MySelect label="他のユーザーのコメント" category="displays" id="episode-comments" /></li>
            <li><MySelect label="みんなの評価" category="displays" id="episode-evaluation" /></li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 font-bold">記録</h2>
          <ul className="grid gap-2">
            <li><MySelect label="他のユーザーのコメント" category="displays" id="work-comments" /></li>
            <li><MySelect label="みんなの評価" category="displays" id="work-evaluation" /></li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 font-bold">エピソード評価色</h2>
          <MyEpisodeRatingColor />
        </section>
        <section>
          <h2 className="mb-2 font-bold">最終回の表示</h2>
          <p className="mb-2 text-sm">最終回のタイトルの前に【最終回】と表示します。</p>
          <MyFinalEpisodeLabel />
        </section>
      </div>
    </section>
  );
}