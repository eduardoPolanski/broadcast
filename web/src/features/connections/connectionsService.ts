import {
  collection,
  deleteDoc,
  doc,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { getDb } from "../../lib/firebase";
import type { Connection } from "../../types";
import { readString, readTimestamp } from "../../utils/firestore";

export const mapConnectionDoc = (snap: QueryDocumentSnapshot): Connection => {
  const data = snap.data();
  return {
    id: snap.id,
    name: readString(data, "name"),
    tenantId: readString(data, "tenantId"),
    createdAt: readTimestamp(data, "createdAt"),
    updatedAt: readTimestamp(data, "updatedAt"),
  };
};

export const buildConnectionsQuery = (tenantId: string) =>
  query(collection(getDb(), "connections"), where("tenantId", "==", tenantId), orderBy("createdAt", "desc"));

export const createConnection = async (tenantId: string, name: string): Promise<void> => {
  const ref = doc(collection(getDb(), "connections"));
  await setDoc(ref, {
    id: ref.id,
    name: name.trim(),
    tenantId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const updateConnection = async (id: string, name: string): Promise<void> => {
  const ref = doc(getDb(), "connections", id);
  await updateDoc(ref, {
    name: name.trim(),
    updatedAt: serverTimestamp(),
  });
};

export const deleteConnection = async (id: string): Promise<void> => {
  await deleteDoc(doc(getDb(), "connections", id));
};
