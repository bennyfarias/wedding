import fs from "fs";
import path from "path";

export interface RsvpEntry {
  id: string;
  name: string;
  email: string;
  phone: string;
  attending: boolean;
  guestsCount: number;
  companions: string;
  dietary: string;
  message: string;
  createdAt: string;
}

export interface PlaylistSong {
  id: string;
  title: string;
  artist: string;
  suggestedBy: string;
  votes: number;
  createdAt: string;
}

export interface CapsuleNote {
  id: string;
  author: string;
  relationship: string;
  prediction: string;
  createdAt: string;
}

export interface QuizScore {
  id: string;
  guestName: string;
  score: number;
  total: number;
  title: string;
  createdAt: string;
}

export interface WeddingDatabase {
  rsvps: RsvpEntry[];
  playlist: PlaylistSong[];
  capsule: CapsuleNote[];
  quizScores: QuizScore[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "wedding-db.json");

const INITIAL_DB: WeddingDatabase = {
  rsvps: [],
  playlist: [
    {
      id: "song-1",
      title: "Beyond",
      artist: "Leon Bridges",
      suggestedBy: "Benjamin & Kimberly",
      votes: 12,
      createdAt: "2026-11-30T12:00:00.000Z",
    },
    {
      id: "song-2",
      title: "De Janeiro a Janeiro",
      artist: "Roberta Campos & Nando Reis",
      suggestedBy: "Benjamin & Kimberly",
      votes: 9,
      createdAt: "2026-11-30T12:05:00.000Z",
    },
    {
      id: "song-3",
      title: "September",
      artist: "Earth, Wind & Fire",
      suggestedBy: "Padrinhos",
      votes: 7,
      createdAt: "2026-11-30T12:10:00.000Z",
    },
  ],
  capsule: [
    {
      id: "cap-1",
      author: "Família dos Noivos",
      relationship: "Pais",
      prediction:
        "Que daqui a um ano vocês continuem se olhando com a mesma leveza desse ensaio à beira do lago.",
      createdAt: "2026-11-30T12:00:00.000Z",
    },
  ],
  quizScores: [],
};

function ensureDb(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), "utf-8");
  }
}

export function readDb(): WeddingDatabase {
  ensureDb();
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<WeddingDatabase>;
    return {
      rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : [],
      playlist: Array.isArray(parsed.playlist)
        ? parsed.playlist
        : INITIAL_DB.playlist,
      capsule: Array.isArray(parsed.capsule)
        ? parsed.capsule
        : INITIAL_DB.capsule,
      quizScores: Array.isArray(parsed.quizScores) ? parsed.quizScores : [],
    };
  } catch {
    return INITIAL_DB;
  }
}

export function writeDb(data: WeddingDatabase): void {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}
