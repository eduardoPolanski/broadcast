import { useMemo } from "react";
import { useAuth } from "../auth/AuthProvider";
import { useOnSnapshotQuery } from "../../hooks/useFirestoreQuery";
import { buildContactsQuery, mapContactDoc } from "./contactsService";

export const useContactsRealtime = (connectionId: string | undefined) => {
  const { user } = useAuth();
  const tenantId = user?.uid ?? null;

  const q = useMemo(() => {
    if (!tenantId || !connectionId) return null;
    return buildContactsQuery(tenantId, connectionId);
  }, [tenantId, connectionId]);

  return useOnSnapshotQuery(q, mapContactDoc);
};
