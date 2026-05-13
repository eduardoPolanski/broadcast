import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { getDb } from "../../lib/firebase";
import type { Contact } from "../../types";
import { readString, readTimestamp } from "../../utils/firestore";

export const mapContactDoc = (snap: QueryDocumentSnapshot): Contact => {
  const data = snap.data();
  return {
    id: snap.id,
    name: readString(data, "name"),
    phone: readString(data, "phone"),
    connectionId: readString(data, "connectionId"),
    tenantId: readString(data, "tenantId"),
    createdAt: readTimestamp(data, "createdAt"),
    updatedAt: readTimestamp(data, "updatedAt"),
  };
};

export const buildContactsQuery = (tenantId: string, connectionId: string) =>
  query(
    collection(getDb(), "contacts"),
    where("tenantId", "==", tenantId),
    where("connectionId", "==", connectionId),
    orderBy("createdAt", "desc"),
  );

export const createContact = async (
  tenantId: string,
  connectionId: string,
  input: { name: string; phone: string },
): Promise<string> => {
  const ref = doc(collection(getDb(), "contacts"));
  await setDoc(ref, {
    id: ref.id,
    name: input.name.trim(),
    phone: input.phone.trim(),
    connectionId,
    tenantId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

export const updateContact = async (
  id: string,
  input: { name: string; phone: string },
): Promise<void> => {
  const ref = doc(getDb(), "contacts", id);
  await updateDoc(ref, {
    name: input.name.trim(),
    phone: input.phone.trim(),
    updatedAt: serverTimestamp(),
  });
};

export const deleteContact = async (id: string): Promise<void> => {
  await deleteDoc(doc(getDb(), "contacts", id));
};

export const countContactsByConnection = async (
  tenantId: string,
  connectionId: string,
): Promise<number> => {
  const q = query(
    collection(getDb(), "contacts"),
    where("tenantId", "==", tenantId),
    where("connectionId", "==", connectionId),
  );
  const snap = await getCountFromServer(q);
  return snap.data().count;
};
