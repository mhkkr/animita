"use client";

import { useEffect, useState } from "react";

import ChoiceButtons from "~/components/mypages/settings/ChoiceButtons";
import { getFinalEpisodeLabel, setFinalEpisodeLabel } from "~/libs/settings";

export default function MyFinalEpisodeLabel() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    setEnabled(getFinalEpisodeLabel());
  }, []);

  const handleChange = (next: string) => {
    const enabledNext = next === "on";
    setFinalEpisodeLabel(enabledNext);
    setEnabled(enabledNext);
  };

  return (
    <ChoiceButtons
      ariaLabel="最終回の表示"
      name="final-episode-label"
      value={enabled ? "on" : "off"}
      options={[
        { id: "on", label: "表示する" },
        { id: "off", label: "非表示にする" },
      ]}
      onChange={handleChange}
    />
  );
}
