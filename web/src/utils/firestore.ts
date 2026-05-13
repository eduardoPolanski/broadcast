import type { DocumentData, Timestamp } from "firebase/firestore";

export const readString = (data: DocumentData, key: string): string => {
  const v = data[key];
  return typeof v === "string" ? v : "";
};

export const readTimestamp = (data: DocumentData, key: string): Timestamp | null => {
  const v = data[key];
  return v && typeof v === "object" && "seconds" in v ? (v as Timestamp) : null;
};

export const readStringArray = (data: DocumentData, key: string): string[] => {
  const v = data[key];
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string");
};

export const readMessageStatus = (data: DocumentData, key: string): "sent" | "scheduled" => {
  const v = data[key];
  return v === "scheduled" ? "scheduled" : "sent";
};
