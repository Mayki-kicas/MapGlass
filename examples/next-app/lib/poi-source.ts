import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { PUBLIC_POIS, type Poi } from "../data/pois.public";

export type PoiSourceMode = "auto" | "public" | "private";

type PoiRecord = {
  id: unknown;
  name: unknown;
  lat: unknown;
  lng: unknown;
  category: unknown;
};

function isValidCategory(category: unknown): category is Poi["category"] {
  return category === "primary" || category === "secondary" || category === "danger";
}

function isPoiRecord(record: PoiRecord): record is Poi {
  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    typeof record.lat === "number" &&
    typeof record.lng === "number" &&
    isValidCategory(record.category)
  );
}

function parsePrivatePois(raw: string): Poi[] {
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Private POI file must be an array");
  }

  const invalidIndex = parsed.findIndex((item) => !isPoiRecord(item as PoiRecord));
  if (invalidIndex !== -1) {
    throw new Error(`Invalid POI format at index ${invalidIndex}`);
  }

  return parsed as Poi[];
}

function getPrivatePath(): string {
  if (process.env.PRIVATE_POIS_FILE) {
    return path.isAbsolute(process.env.PRIVATE_POIS_FILE)
      ? process.env.PRIVATE_POIS_FILE
      : path.resolve(process.cwd(), process.env.PRIVATE_POIS_FILE);
  }

  return path.resolve(process.cwd(), "../../private/pois.local.json");
}

async function readPrivatePois(): Promise<Poi[] | null> {
  const filePath = getPrivatePath();

  try {
    await access(filePath);
    const raw = await readFile(filePath, "utf8");
    return parsePrivatePois(raw);
  } catch {
    return null;
  }
}

export async function loadPois(mode: PoiSourceMode = "auto"): Promise<{
  points: Poi[];
  source: "public" | "private";
}> {
  if (mode === "public") {
    return { points: PUBLIC_POIS, source: "public" };
  }

  const privatePois = await readPrivatePois();

  if (mode === "private") {
    if (!privatePois) {
      throw new Error("Private POI file not found or invalid");
    }
    return { points: privatePois, source: "private" };
  }

  if (privatePois) {
    return { points: privatePois, source: "private" };
  }

  return { points: PUBLIC_POIS, source: "public" };
}
