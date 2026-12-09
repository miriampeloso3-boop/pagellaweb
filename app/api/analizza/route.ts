import { NextResponse } from "next/server";
import { analizza } from "../../../lib/analyze";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url");
  if (!url) return NextResponse.json({ errore: "Manca l'indirizzo del sito." }, { status: 400 });
  try {
    const r = await analizza(url);
    // Se c'è un banner cookie, il link alla privacy spesso viene aggiunto dopo il caricamento:
    // in quel caso non diciamo "manca", ma "non verificabile".
    if (r.stati.privacy === 0 && r.stati.cookie === 1) r.stati.privacy = null;
    return NextResponse.json(r);
  } catch (e: any) {
    return NextResponse.json({ errore: e?.message || "Analisi non riuscita." }, { status: 422 });
  }
}
