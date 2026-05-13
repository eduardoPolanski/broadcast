import { useMemo } from "react";
import { useAuth } from "../auth/AuthProvider";
import { useOnSnapshotQuery } from "../../hooks/useFirestoreQuery";
import { buildMessagesQuery, mapMessageDoc } from "./messagesService";

export const useMessagesRealtime = (connectionId: string | undefined) => {
  const { user } = useAuth();
  const tenantId = user?.uid ?? null;

  const q = useMemo(() => {
    if (!tenantId || !connectionId) return null;
    return buildMessagesQuery(tenantId, connectionId);
  }, [tenantId, connectionId]);

  return useOnSnapshotQuery(q, mapMessageDoc);
};
