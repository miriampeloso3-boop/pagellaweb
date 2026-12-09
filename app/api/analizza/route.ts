import { NextResponse } from "next/server";
import { analizza } from "../../../lib/analyze";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url");
  if (!url) return NextResponse.json({ errore: "Manca l'indirizzo del sito." }, { status: 400 });
  try {
    const r = await analizza(url);
    return NextResponse.json(r);
  } catch (e: any) {
    return NextResponse.json({ errore: e?.message || "Analisi non riuscita." }, { status: 422 });
  }
}
