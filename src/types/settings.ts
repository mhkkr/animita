export interface Setting {
  displays?: {
    ["episode-comments"]?: string;
    ["episode-evaluation"]?: string;
    ["work-comments"]?: string;
    ["work-evaluation"]?: string;
  };
  anime?: {
    statuses?: string[];
  };
  works?: {
    media?: string[];
    statuses?: string[];
  };
  episodeRatingColor?: boolean;
  finalEpisodeLabel?: boolean;
}

export type Category = "displays" | "anime" | "works";
export type DisplayId = "episode-comments" | "episode-evaluation" | "work-comments" | "work-evaluation";
type AnimeId = "statuses";
type WorksId = "media" | "statuses";
export type Id = DisplayId | AnimeId | WorksId;
