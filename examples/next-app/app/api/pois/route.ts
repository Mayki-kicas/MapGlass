import { NextResponse } from "next/server";
import { loadPois, type PoiSourceMode } from "../../../lib/poi-source";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sourceParam = url.searchParams.get("source");
  const source: PoiSourceMode =
    sourceParam === "public" || sourceParam === "private" ? sourceParam : "auto";

  try {
    const { points, source: resolvedSource } = await loadPois(source);
    return NextResponse.json({ source: resolvedSource, count: points.length, points });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to load POIs",
      },
      { status: 400 },
    );
  }
}
