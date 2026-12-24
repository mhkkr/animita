"use client";

import { useEffect, useState } from "react";

import { getFinalEpisodeLabel } from "~/libs/settings";

export function useFinalEpisodeLabel() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    setEnabled(getFinalEpisodeLabel());
  }, []);

  return enabled;
}
