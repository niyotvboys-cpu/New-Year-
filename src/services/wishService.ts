import {
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface SavedWish {
  wishId: string;
  senderName: string;
  message: string;
  ownerId: string;
  views: number;
  createdAtMs: number;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{3,128}$/;

function generateWishId(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(10);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let id = 'ny27_';
  for (let i = 0; i < bytes.length; i += 1) {
    id += alphabet[bytes[i] % alphabet.length];
  }
  return id;
}

export async function createWishInFirestore(
  rawSenderName: string,
  rawMessage: string
): Promise<SavedWish> {
  const senderName = rawSenderName.trim().slice(0, 40);
  const message = rawMessage.trim().slice(0, 320);
  const wishId = generateWishId();
  const path = `wishes/${wishId}`;

  try {
    await setDoc(doc(db, 'wishes', wishId), {
      senderName,
      message,
      ownerId: 'guest',
      views: 0,
      createdAt: serverTimestamp(),
    });

    return {
      wishId,
      senderName,
      message,
      ownerId: 'guest',
      views: 0,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchWishById(wishId: string): Promise<SavedWish | null> {
  if (!VALID_ID_REGEX.test(wishId)) {
    return null;
  }
  const path = `wishes/${wishId}`;

  try {
    const snap = await getDoc(doc(db, 'wishes', wishId));
    if (!snap.exists()) return null;
    const data = snap.data();

    const createdTs = data.createdAt as { toMillis?: () => number } | undefined;
    return {
      wishId,
      senderName: String(data.senderName || ''),
      message: String(data.message || ''),
      ownerId: String(data.ownerId || 'guest'),
      views: typeof data.views === 'number' ? data.views : 0,
      createdAtMs: createdTs?.toMillis ? createdTs.toMillis() : Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function incrementWishViews(wishId: string): Promise<void> {
  if (!VALID_ID_REGEX.test(wishId)) return;
  const path = `wishes/${wishId}`;

  try {
    await updateDoc(doc(db, 'wishes', wishId), {
      views: increment(1),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
