import { gql, type TypedDocumentNode } from "@apollo/client";

import type {
  LibraryEntriesQuery,
  LibraryEntriesQueryVariables,
} from "~/features/apollo/generated-types";

export const libraryEntriesGql: TypedDocumentNode<
  LibraryEntriesQuery,
  LibraryEntriesQueryVariables
> = gql`
  query libraryEntries($states: [StatusState!], $seasons: [String!]) {
    viewer {
      id
      libraryEntries(
        states: $states
        seasons: $seasons
      ) {
        nodes {
          id
          status {
            state
          }
          work {
            annictId
            malAnimeId
            title
            image {
              facebookOgImageUrl
            }
            # 最終回の判定に使う今期の最初の話数を得るため、先頭の数話だけ取得する
            episodes(first: 5, orderBy: { field: SORT_NUMBER, direction: ASC }) {
              nodes {
                annictId
                number
                numberText
                title
              }
            }
          }
          nextProgram {
            channel {
              annictId
              name
            }
            startedAt
            episode {
              annictId
              number
              numberText
              title
            }
          }
          note
        }
      }
    }
  }
`;
