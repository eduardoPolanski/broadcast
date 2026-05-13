import { useMemo } from "react";
import { useAuth } from "../auth/AuthProvider";
import { useOnSnapshotQuery } from "../../hooks/useFirestoreQuery";
import { buildConnectionsQuery, mapConnectionDoc } from "./connectionsService";

export const useConnectionsRealtime = () => {
  const { user } = useAuth();
  const tenantId = user?.uid ?? null;

  const q = useMemo(() => {
    if (!tenantId) return null;
    return buildConnectionsQuery(tenantId);
  }, [tenantId]);

  return useOnSnapshotQuery(q, mapConnectionDoc);
};
