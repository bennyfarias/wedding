import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  increment,
  query,
  orderBy,
  onSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { firestore } from "./firebase";
import { INITIAL_GUEST_LIST, type InvitedGuest } from "./guests";
import type {
  RsvpEntry,
  PlaylistSong,
  CapsuleNote,
  QuizScore,
} from "./db";

const SEED_SONGS: Omit<PlaylistSong, "id">[] = [
  {
    title: "The Craving (Jenna's Version)",
    artist: "Twenty One Pilots",
    suggestedBy: "Benjamin & Kimberly",
    votes: 14,
    createdAt: "2026-11-30T12:00:00.000Z",
  },
  {
    title: "Beyond",
    artist: "Leon Bridges",
    suggestedBy: "Benjamin & Kimberly",
    votes: 11,
    createdAt: "2026-11-30T12:05:00.000Z",
  },
  {
    title: "Turning Page",
    artist: "Sleeping At Last",
    suggestedBy: "Testemunhas",
    votes: 8,
    createdAt: "2026-11-30T12:10:00.000Z",
  },
];

const SEED_CAPSULE: Omit<CapsuleNote, "id"> = {
  author: "Família dos Noivos",
  relationship: "Pais",
  prediction:
    "Que Cristo seja sempre o alicerce do lar de vocês, renovando esta aliança com graça, fidelidade e um amor que reflita o Evangelho em cada estação.",
  createdAt: "2026-11-30T12:00:00.000Z",
};

function normalize(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// ---------- GUESTS ----------
export async function fetchAllGuests(): Promise<InvitedGuest[]> {
  const snap = await getDocs(collection(firestore, "guests"));
  if (snap.empty) {
    return INITIAL_GUEST_LIST;
  }
  const list = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<InvitedGuest, "id">),
  }));
  return list.sort((a, b) => a.id.localeCompare(b.id));
}

export async function seedOfficialGuestsToFirestore(): Promise<number> {
  const existing = await getDocs(collection(firestore, "guests"));
  const existingById = new Map<string, InvitedGuest>();
  const existingByNameAndGroup = new Map<string, InvitedGuest>();

  for (const d of existing.docs) {
    const data = d.data() as Omit<InvitedGuest, "id">;
    const entry: InvitedGuest = { id: d.id, ...data };
    existingById.set(d.id, entry);
    existingByNameAndGroup.set(
      `${normalize(data.name)}|${normalize(data.group)}`,
      entry
    );
  }

  const batch = writeBatch(firestore);

  // Remove old docs whose IDs are outside the new official list,
  // while preserving custom guests manually added through the /admin panel.
  const newIds = new Set(INITIAL_GUEST_LIST.map((g) => g.id));
  for (const d of existing.docs) {
    if (!newIds.has(d.id) && !d.id.startsWith("guest-custom-")) {
      batch.delete(d.ref);
    }
  }

  for (const guest of INITIAL_GUEST_LIST) {
    // Match by stable ID first (only if same name & group), then fallback to exact name+group
    // so homonyms in different categories (e.g. Jamille Testemunha vs Jamille Família) never collide.
    const byId = existingById.get(guest.id);
    const prev =
      byId &&
      normalize(byId.name) === normalize(guest.name) &&
      normalize(byId.group) === normalize(guest.group)
        ? byId
        : existingByNameAndGroup.get(
            `${normalize(guest.name)}|${normalize(guest.group)}`
          );

    const ref = doc(firestore, "guests", guest.id);
    batch.set(ref, {
      name: guest.name,
      group: guest.group,
      status: prev ? prev.status : guest.status,
      likelihood: guest.likelihood,
      ...(prev?.confirmedAt ? { confirmedAt: prev.confirmedAt } : {}),
    });
  }

  await batch.commit();
  return INITIAL_GUEST_LIST.length;
}

export async function searchGuestsFirebase(
  term: string
): Promise<InvitedGuest[]> {
  const q = normalize(term);
  if (q.length < 2) return [];
  const all = await fetchAllGuests();
  return all.filter((g) => normalize(g.name).includes(q)).slice(0, 12);
}

export async function addGuestFirebase(payload: {
  name: string;
  group: string;
  likelihood: "provavel" | "nao";
  status?: "pendente" | "confirmado" | "recusado";
}): Promise<InvitedGuest> {
  const id = `guest-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const status = payload.status || "pendente";
  const confirmedAt = status === "pendente" ? "" : new Date().toISOString();
  const data: Omit<InvitedGuest, "id"> = {
    name: payload.name.trim(),
    group: payload.group.trim() || "Família",
    status,
    likelihood: payload.likelihood,
    ...(confirmedAt ? { confirmedAt } : {}),
  };
  await setDoc(doc(firestore, "guests", id), data);
  return { id, ...data };
}

export async function updateGuestFirebase(
  guestId: string,
  updates: {
    name: string;
    group: string;
    likelihood: "provavel" | "nao";
  }
): Promise<void> {
  const ref = doc(firestore, "guests", guestId);
  await setDoc(
    ref,
    {
      name: updates.name.trim(),
      group: updates.group.trim() || "Família",
      likelihood: updates.likelihood,
    },
    { merge: true }
  );
}

export async function deleteGuestFirebase(guestId: string): Promise<void> {
  await deleteDoc(doc(firestore, "guests", guestId));
}

export async function updateGuestStatusFirebase(
  guestId: string,
  status: "pendente" | "confirmado" | "recusado"
): Promise<void> {
  const ref = doc(firestore, "guests", guestId);
  const confirmedAt = status === "pendente" ? "" : new Date().toISOString();

  try {
    await updateDoc(ref, { status, confirmedAt });
  } catch {
    // Fallback for admin if guest doc hasn't been synced yet
    const template = INITIAL_GUEST_LIST.find((g) => g.id === guestId);
    await setDoc(
      ref,
      {
        ...(template
          ? {
              name: template.name,
              group: template.group,
              likelihood: template.likelihood,
            }
          : {}),
        status,
        confirmedAt,
      },
      { merge: true }
    );
  }
}

// ---------- RSVP ----------
export interface SubmitRsvpResult extends RsvpEntry {
  alreadyRegistered: boolean;
  statusUpdated: boolean;
}

export async function submitRsvpFirebase(payload: {
  guestId?: string;
  guestGroup?: string;
  name: string;
  email: string;
  phone: string;
  attending: boolean;
  guestsCount: number;
  companions: string;
  dietary: string;
  message: string;
}): Promise<SubmitRsvpResult> {
  const createdAt = new Date().toISOString();

  // Resolve the exact official guest record from Firestore to guarantee
  // canonical name, accurate category, and zero duplicate/unmatched records.
  let officialGuest: InvitedGuest | null = null;

  if (payload.guestId) {
    const snap = await getDoc(doc(firestore, "guests", payload.guestId));
    if (snap.exists()) {
      officialGuest = {
        id: snap.id,
        ...(snap.data() as Omit<InvitedGuest, "id">),
      };
    }
  }

  if (!officialGuest) {
    const all = await fetchAllGuests();
    const matches = all.filter(
      (g) => normalize(g.name) === normalize(payload.name)
    );
    if (matches.length === 1) {
      officialGuest = matches[0];
    } else if (matches.length > 1) {
      throw new Error("AMBIGUOUS_GUEST");
    } else {
      throw new Error("GUEST_NOT_FOUND");
    }
  }

  const nextStatus: "confirmado" | "recusado" = payload.attending
    ? "confirmado"
    : "recusado";
  const alreadySameStatus = officialGuest.status === nextStatus;

  const docData = {
    guestId: officialGuest.id,
    guestGroup: officialGuest.group,
    name: officialGuest.name,
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    attending: payload.attending,
    guestsCount: payload.attending
      ? Math.max(1, Math.min(10, payload.guestsCount))
      : 0,
    companions: payload.companions.trim(),
    dietary: payload.dietary.trim(),
    message: payload.message.trim(),
    createdAt,
  };

  // If the guest already registered this exact same response, do NOT create a duplicate
  if (alreadySameStatus) {
    return {
      id: officialGuest.id,
      ...docData,
      alreadyRegistered: true,
      statusUpdated: false,
    };
  }

  // Always update the official guest status first (allowed by Firestore rules)
  await updateGuestStatusFirebase(officialGuest.id, nextStatus);

  // Use deterministic doc ID (= officialGuest.id) so the same guest can NEVER create
  // duplicate entries in `rsvps`. If the doc already exists (status change) and rules
  // restrict public updates on `rsvps`, ignore gracefully since `guests/{id}` is updated.
  const rsvpRef = doc(firestore, "rsvps", officialGuest.id);
  try {
    await setDoc(rsvpRef, docData);
  } catch {
    if (officialGuest.status === "pendente") {
      // Fallback only on first-time confirmation if deterministic setDoc is blocked
      await addDoc(collection(firestore, "rsvps"), docData);
    }
  }

  fetch("/api/notify-rsvp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: officialGuest.id, ...docData }),
  }).catch(() => {});

  return {
    id: officialGuest.id,
    ...docData,
    alreadyRegistered: false,
    statusUpdated: officialGuest.status !== "pendente",
  };
}

export async function fetchAllRsvpsFirebase(): Promise<RsvpEntry[]> {
  const q = query(
    collection(firestore, "rsvps"),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  const seenGuestIds = new Set<string>();
  const deduped: RsvpEntry[] = [];

  for (const d of snap.docs) {
    const entry: RsvpEntry = {
      id: d.id,
      ...(d.data() as Omit<RsvpEntry, "id">),
    };
    const dedupeKey = entry.guestId
      ? `id:${entry.guestId}`
      : `name:${normalize(entry.name)}`;
    if (!seenGuestIds.has(dedupeKey)) {
      seenGuestIds.add(dedupeKey);
      deduped.push(entry);
    }
  }

  return deduped;
}

export async function deleteRsvpFirebase(id: string): Promise<void> {
  await deleteDoc(doc(firestore, "rsvps", id));
}

// ---------- PLAYLIST (REAL-TIME) ----------
export async function fetchPlaylistFirebase(): Promise<PlaylistSong[]> {
  const snap = await getDocs(collection(firestore, "playlist"));
  if (snap.empty) {
    const seeded: PlaylistSong[] = [];
    for (let i = 0; i < SEED_SONGS.length; i++) {
      const id = `seed-song-${i + 1}`;
      try {
        await setDoc(doc(firestore, "playlist", id), SEED_SONGS[i]);
      } catch {
        // ignore if blocked
      }
      seeded.push({ id, ...SEED_SONGS[i] });
    }
    return seeded.sort((a, b) => b.votes - a.votes);
  }

  return snap.docs
    .map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PlaylistSong, "id">),
    }))
    .sort((a, b) => b.votes - a.votes);
}

export function subscribePlaylistFirebase(
  onUpdate: (songs: PlaylistSong[]) => void,
  onError?: () => void
): Unsubscribe {
  let seededOnce = false;

  return onSnapshot(
    collection(firestore, "playlist"),
    async (snap) => {
      if (snap.empty && !seededOnce) {
        seededOnce = true;
        const seeded: PlaylistSong[] = [];
        for (let i = 0; i < SEED_SONGS.length; i++) {
          const id = `seed-song-${i + 1}`;
          try {
            await setDoc(doc(firestore, "playlist", id), SEED_SONGS[i]);
          } catch {
            // fallback
          }
          seeded.push({ id, ...SEED_SONGS[i] });
        }
        onUpdate(seeded.sort((a, b) => b.votes - a.votes));
        return;
      }

      const list = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PlaylistSong, "id">),
        }))
        .sort(
          (a, b) =>
            b.votes - a.votes || b.createdAt.localeCompare(a.createdAt)
        );
      onUpdate(list);
    },
    () => {
      onError?.();
    }
  );
}

export async function addSongFirebase(payload: {
  title: string;
  artist: string;
  suggestedBy: string;
}): Promise<PlaylistSong> {
  const data = {
    title: payload.title.trim(),
    artist: payload.artist.trim(),
    suggestedBy: payload.suggestedBy.trim() || "Convidado",
    votes: 1,
    createdAt: new Date().toISOString(),
  };
  const ref = await addDoc(collection(firestore, "playlist"), data);
  return { id: ref.id, ...data };
}

export async function upvoteSongFirebase(id: string): Promise<void> {
  await updateDoc(doc(firestore, "playlist", id), {
    votes: increment(1),
  });
}

export async function downvoteSongFirebase(id: string): Promise<void> {
  await updateDoc(doc(firestore, "playlist", id), {
    votes: increment(-1),
  });
}

export async function deleteSongFirebase(id: string): Promise<void> {
  await deleteDoc(doc(firestore, "playlist", id));
}

// ---------- TIME CAPSULE (REAL-TIME) ----------
export async function fetchCapsuleFirebase(): Promise<CapsuleNote[]> {
  const snap = await getDocs(collection(firestore, "capsule"));
  if (snap.empty) {
    try {
      await setDoc(doc(firestore, "capsule", "seed-cap-1"), SEED_CAPSULE);
    } catch {
      // fallback
    }
    return [{ id: "seed-cap-1", ...SEED_CAPSULE }];
  }

  return snap.docs
    .map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CapsuleNote, "id">),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function subscribeCapsuleFirebase(
  onUpdate: (notes: CapsuleNote[]) => void
): Unsubscribe {
  let seededOnce = false;

  return onSnapshot(collection(firestore, "capsule"), async (snap) => {
    if (snap.empty && !seededOnce) {
      seededOnce = true;
      try {
        await setDoc(doc(firestore, "capsule", "seed-cap-1"), SEED_CAPSULE);
      } catch {
        // fallback
      }
      onUpdate([{ id: "seed-cap-1", ...SEED_CAPSULE }]);
      return;
    }

    const list = snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CapsuleNote, "id">),
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    onUpdate(list);
  });
}

export async function addCapsuleNoteFirebase(payload: {
  author: string;
  relationship: string;
  prediction: string;
}): Promise<CapsuleNote> {
  const data = {
    author: payload.author.trim(),
    relationship: payload.relationship.trim() || "Convidado",
    prediction: payload.prediction.trim(),
    createdAt: new Date().toISOString(),
  };
  const ref = await addDoc(collection(firestore, "capsule"), data);
  return { id: ref.id, ...data };
}

export async function deleteCapsuleNoteFirebase(id: string): Promise<void> {
  await deleteDoc(doc(firestore, "capsule", id));
}

// ---------- QUIZ ----------
export async function fetchQuizScoresFirebase(): Promise<QuizScore[]> {
  const snap = await getDocs(collection(firestore, "quizScores"));
  return snap.docs
    .map((d) => ({
      id: d.id,
      ...(d.data() as Omit<QuizScore, "id">),
    }))
    .sort((a, b) => b.score - a.score);
}

export async function addQuizScoreFirebase(payload: {
  guestName: string;
  score: number;
  total: number;
  title: string;
}): Promise<QuizScore> {
  const data = {
    guestName: payload.guestName.trim(),
    score: payload.score,
    total: payload.total,
    title: payload.title,
    createdAt: new Date().toISOString(),
  };
  const ref = await addDoc(collection(firestore, "quizScores"), data);
  return { id: ref.id, ...data };
}
