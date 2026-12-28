"use client";

// One shared live subscription to the homepage content, however many sections
// are mounted. Visitors see the built-in copy (static HTML), then the last
// version this browser saw, then the live version.
import { useSyncExternalStore } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseDb, isFirebaseConfigured } from "./firebase";
import {
  DEFAULT_HOME_CONTENT,
  normalizeHomeContent,
  type HomeContent,
  type HomeSectionKey,
} from "./homeContent";

const CACHE_KEY = "caie-home-content";

type State = {
  content: HomeContent;
  /** "ready" only once the server has answered — the editor must not save
   *  over content it never managed to load. */
  status: "loading" | "ready" | "error";
};

const initialState: State = { content: DEFAULT_HOME_CONTENT, status: "loading" };

let state = initialState;
let stop: (() => void) | null = null;
const listeners = new Set<() => void>();

const contentRef = () => doc(getFirebaseDb(), "SiteContent", "homepage");

function setState(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

function start() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) state = { ...state, content: normalizeHomeContent(JSON.parse(cached)) };
  } catch {
    // Private mode or a corrupt entry — the live copy will replace it anyway.
  }
  if (!isFirebaseConfigured) {
    state = { ...state, status: "error" };
    return;
  }
  stop = onSnapshot(
    contentRef(),
    { includeMetadataChanges: true },
    (snap) => {
      // Offline, Firestore reports a never-seen doc as missing. Not an answer.
      if (snap.metadata.fromCache && !snap.exists()) return;
      const content = normalizeHomeContent(snap.data());
      setState({ content, status: "ready" });
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(content));
      } catch {
        // Cache is only an optimisation.
      }
    },
    () => setState({ ...state, status: "error" })
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) start();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stop?.();
      stop = null;
      state = { ...state, status: "loading" };
    }
  };
}

export function useHomeContent(): State {
  return useSyncExternalStore(subscribe, () => state, () => initialState);
}

/** The live content of one homepage section. */
export function useHomeSection<K extends HomeSectionKey>(key: K): HomeContent[K] {
  return useHomeContent().content[key];
}

/** Replace one section, leaving the others untouched (admin only). */
export function saveHomeSection(key: HomeSectionKey, value: unknown): Promise<void> {
  return setDoc(
    contentRef(),
    { [key]: value, updatedAt: serverTimestamp() },
    { mergeFields: [key, "updatedAt"] }
  );
}
