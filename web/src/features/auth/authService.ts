import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { getFirebaseAuth } from "../../lib/firebase";

export const signInWithEmailPassword = async (
  email: string,
  password: string,
): Promise<User> => {
  const auth = getFirebaseAuth();
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
};

export const registerWithEmailPassword = async (
  email: string,
  password: string,
): Promise<User> => {
  const auth = getFirebaseAuth();
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return cred.user;
};

export const signOutUser = async (): Promise<void> => {
  await signOut(getFirebaseAuth());
};
