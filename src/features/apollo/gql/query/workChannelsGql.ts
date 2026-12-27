import { gql, type TypedDocumentNode } from "@apollo/client";

export type WorkChannelsQuery = {
  searchWorks?: {
    nodes?: Array<{
      annictId: number;
      programs?: {
        nodes?: Array<{
          startedAt: string;
          channel: {
            annictId: number;
            name: string;
            channelGroup: { name: string };
          };
        } | null> | null;
      } | null;
    } | null> | null;
  } | null;
};

export type WorkChannelsQueryVariables = {
  annictIds?: number[];
  seasons?: string[];
  first?: number;
};

/**
 * 作品がどのチャンネルで放送・配信されるか。視聴ステータスに関係なく取得できる。
 * 全チャンネル × 全話分あるので、放送開始の早い順に先頭だけ取得する。
 */
export const workChannelsGql: TypedDocumentNode<
  WorkChannelsQuery,
  WorkChannelsQueryVariables
> = gql`
  query workChannels($annictIds: [Int!], $seasons: [String!], $first: Int) {
    searchWorks(
      annictIds: $annictIds
      seasons: $seasons
      first: $first
      orderBy: { field: WATCHERS_COUNT, direction: DESC }
    ) {
      nodes {
        annictId
        programs(first: 100, orderBy: { field: STARTED_AT, direction: ASC }) {
          nodes {
            startedAt
            channel {
              annictId
              name
              channelGroup {
                name
              }
            }
          }
        }
      }
    }
  }
`;
