import type { Timestamp } from "firebase/firestore";

export type MessageStatus = "sent" | "scheduled";

export type WithTimestamps = {
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type Connection = WithTimestamps & {
  id: string;
  name: string;
  tenantId: string;
};

export type Contact = WithTimestamps & {
  id: string;
  name: string;
  phone: string;
  connectionId: string;
  tenantId: string;
};

export type Message = WithTimestamps & {
  id: string;
  connectionId: string;
  contactIds: string[];
  content: string;
  status: MessageStatus;
  scheduledAt: Timestamp | null;
  sentAt: Timestamp | null;
  tenantId: string;
};
