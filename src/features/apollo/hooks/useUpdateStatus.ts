import { useMutation } from "@apollo/client/react";
import { useSetAtom } from "jotai";

import { statusStateIdAtom } from "~/atoms/statusStateIdAtom";
import { updateStatusGql } from "~/features/apollo/gql/mutation/updateStatusGql";
import type { StatusState } from "~/features/apollo/generated-types";

/** 視聴ステータスを変更し、表示中の作品にも反映する */
export function useUpdateStatus(workId: string) {
  const setStatusStateId = useSetAtom(statusStateIdAtom);
  const [mutate, { loading, error }] = useMutation(updateStatusGql);

  const updateStatus = (state: StatusState) => mutate({
    variables: { state, workId },
    update(cache) {
      cache.modify({
        id: cache.identify({ __typename: "Work", id: workId }),
        fields: {
          viewerStatusState: () => state,
        },
      });
    },
    onCompleted() {
      setStatusStateId(state);
    },
  });

  return { updateStatus, loading, error };
}
