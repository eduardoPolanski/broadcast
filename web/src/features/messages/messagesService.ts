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
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
  type UpdateData,
} from "firebase/firestore";
import { getDb } from "../../lib/firebase";
import type { Message, MessageStatus } from "../../types";
import { readMessageStatus, readString, readStringArray, readTimestamp } from "../../utils/firestore";

export const MAX_CONTACTS_PER_MESSAGE = 10;

export const mapMessageDoc = (snap: QueryDocumentSnapshot): Message => {
  const data = snap.data();
  return {
    id: snap.id,
    connectionId: readString(data, "connectionId"),
    contactIds: readStringArray(data, "contactIds"),
    content: readString(data, "content"),
    status: readMessageStatus(data, "status"),
    scheduledAt: readTimestamp(data, "scheduledAt"),
    sentAt: readTimestamp(data, "sentAt"),
    tenantId: readString(data, "tenantId"),
    createdAt: readTimestamp(data, "createdAt"),
    updatedAt: readTimestamp(data, "updatedAt"),
  };
};

export const buildMessagesQuery = (tenantId: string, connectionId: string) =>
  query(
    collection(getDb(), "messages"),
    where("tenantId", "==", tenantId),
    where("connectionId", "==", connectionId),
    orderBy("createdAt", "desc"),
  );

export type CreateMessageInput = {
  tenantId: string;
  connectionId: string;
  contactIds: string[];
  content: string;
  mode: "immediate" | "scheduled";
  scheduledAt?: Date;
};

const ensureContactLimit = (contactIds: string[]) => {
  if (contactIds.length > MAX_CONTACTS_PER_MESSAGE) {
    throw new Error(`Selecione ate ${MAX_CONTACTS_PER_MESSAGE} contatos por mensagem.`);
  }
};

export const createMessage = async (input: CreateMessageInput): Promise<void> => {
  ensureContactLimit(input.contactIds);

  const ref = doc(collection(getDb(), "messages"));
  const base = {
    id: ref.id,
    connectionId: input.connectionId,
    contactIds: input.contactIds,
    content: input.content.trim(),
    tenantId: input.tenantId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.mode === "immediate") {
    const status: MessageStatus = "sent";
    await setDoc(ref, {
      ...base,
      status,
      scheduledAt: null,
      sentAt: serverTimestamp(),
    });
    return;
  }

  if (!input.scheduledAt) {
    throw new Error("scheduledAt é obrigatório para mensagens agendadas.");
  }

  const status: MessageStatus = "scheduled";
  await setDoc(ref, {
    ...base,
    status,
    scheduledAt: Timestamp.fromDate(input.scheduledAt),
  });
};

export const updateMessage = async (
  id: string,
  patch: {
    content: string;
    contactIds: string[];
    scheduledAt?: Date;
  },
  currentStatus: MessageStatus,
): Promise<void> => {
  ensureContactLimit(patch.contactIds);

  const ref = doc(getDb(), "messages", id);
  const payload: UpdateData<DocumentData> = {
    content: patch.content.trim(),
    contactIds: patch.contactIds,
    updatedAt: serverTimestamp(),
  };

  if (currentStatus === "scheduled" && patch.scheduledAt) {
    payload.scheduledAt = Timestamp.fromDate(patch.scheduledAt);
  }

  await updateDoc(ref, payload);
};

export const deleteMessage = async (id: string): Promise<void> => {
  await deleteDoc(doc(getDb(), "messages", id));
};

export const countMessagesByConnection = async (
  tenantId: string,
  connectionId: string,
): Promise<number> => {
  const q = query(
    collection(getDb(), "messages"),
    where("tenantId", "==", tenantId),
    where("connectionId", "==", connectionId),
  );
  const snap = await getCountFromServer(q);
  return snap.data().count;
};
