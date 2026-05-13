import { initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { onDocumentDeleted } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";

initializeApp();

const deleteByConnectionId = async (
  collectionName: "contacts" | "messages",
  connectionId: string,
) => {
  const db = getFirestore();

  while (true) {
    const snap = await db
      .collection(collectionName)
      .where("connectionId", "==", connectionId)
      .limit(500)
      .get();

    if (snap.empty) {
      return;
    }

    const batch = db.batch();

    snap.docs.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });

    await batch.commit();

    if (snap.size < 500) {
      return;
    }
  }
};

export const processScheduledMessages = onSchedule("every 1 minutes", async () => {
  const db = getFirestore();
  const now = Timestamp.now();

  const snap = await db
    .collection("messages")
    .where("status", "==", "scheduled")
    .where("scheduledAt", "<=", now)
    .limit(500)
    .get();

  if (snap.empty) {
    return;
  }

  const batch = db.batch();
  snap.docs.forEach((d) => {
    batch.update(d.ref, {
      status: "sent",
      sentAt: now,
      updatedAt: now,
    });
  });

  await batch.commit();
});

export const cleanupConnectionRelations = onDocumentDeleted(
  "connections/{connectionId}",
  async (event) => {
    const connectionId = event.params.connectionId;

    await deleteByConnectionId("contacts", connectionId);
    await deleteByConnectionId("messages", connectionId);
  },
);
