import { gql, type TypedDocumentNode } from "@apollo/client";

export type ViewerProgramsQuery = {
  viewer?: {
    id: string;
    programs?: {
      pageInfo: { hasNextPage: boolean };
      nodes?: Array<{
        startedAt: string;
        channel: { annictId: number; name: string };
        work: { annictId: number };
      } | null> | null;
    } | null;
  } | null;
};

export type ViewerProgramsQueryVariables = {
  first: number;
};

/**
 * 「見たい」「見てる」の作品のうち、Annict でチャンネルを選んだものの放送予定。
 * エピソードが未登録で nextProgram が空の作品でも、選んだチャンネルが分かる。
 */
export const viewerProgramsGql: TypedDocumentNode<
  ViewerProgramsQuery,
  ViewerProgramsQueryVariables
> = gql`
  query viewerPrograms($first: Int) {
    viewer {
      id
      programs(first: $first, orderBy: { field: STARTED_AT, direction: DESC }) {
        pageInfo {
          hasNextPage
        }
        nodes {
          startedAt
          channel {
            annictId
            name
          }
          work {
            annictId
          }
        }
      }
    }
  }
`;
