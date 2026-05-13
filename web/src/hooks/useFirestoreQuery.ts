import { useEffect, useState } from "react";
import {
  onSnapshot,
  type FirestoreError,
  type Query,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

export type FirestoreQueryState<T> = {
  data: T[];
  loading: boolean;
  error: FirestoreError | null;
};

export const useOnSnapshotQuery = <T>(
  q: Query | null,
  mapDoc: (doc: QueryDocumentSnapshot) => T,
): FirestoreQueryState<T> => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(Boolean(q));
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!q) {
      setData([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const unsub = onSnapshot(
      q,
      (snap) => {
        setData(snap.docs.map(mapDoc));
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );

    return () => unsub();
  }, [q, mapDoc]);

  return { data, loading, error };
};
