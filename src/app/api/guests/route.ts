import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const db = readDb();

  const normalize = (str: string) =>
    str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const normalizedQuery = normalize(q);

  const matches = normalizedQuery
    ? db.guests
        .filter((g) => normalize(g.name).includes(normalizedQuery))
        .slice(0, 12)
        .map((g) => ({
          id: g.id,
          name: g.name,
          group: g.group,
          status: g.status,
        }))
    : [];

  return NextResponse.json({ guests: matches });
}
