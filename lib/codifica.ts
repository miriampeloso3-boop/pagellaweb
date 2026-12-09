import { CHECKS, type Risultato, type Stato } from "./checks";

// Comprime il risultato in una stringa da mettere nel link, così il report resta uguale nel tempo.
export function codifica(r: Risultato, nome?: string) {
  const s = CHECKS.map((c) => (r.stati[c.id] === 1 ? "1" : r.stati[c.id] === 0 ? "0" : "-")).join("");
  const v: Record<string, string> = {};
  for (const [k, val] of Object.entries(r.valori)) if (k !== "desc") v[k] = val.slice(0, 90);
  const obj = { u: r.url, h: r.host, d: r.data, s, v, p: r.info.piattaforma, a: r.info.psiDisponibile ? 1 : 0, w: r.info.avviso ? 1 : 0, n: nome || undefined };
  const json = JSON.stringify(obj);
  const b64 = typeof window === "undefined" ? Buffer.from(json, "utf8").toString("base64") : btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodifica(d: string): { r: Risultato; nome?: string } {
  const b64 = d.replace(/-/g, "+").replace(/_/g, "/");
  const json = decodeURIComponent(escape(atob(b64)));
  const o = JSON.parse(json);
  const stati: Record<string, Stato> = {};
  CHECKS.forEach((c, i) => { const ch = o.s[i]; stati[c.id] = ch === "1" ? 1 : ch === "0" ? 0 : null; });
  return {
    nome: o.n,
    r: {
      url: o.u, host: o.h, data: o.d, stati, valori: o.v || {},
      info: { piattaforma: o.p, psiDisponibile: !!o.a, avviso: o.w ? "Il sito carica i contenuti solo con JavaScript: alcuni controlli sui testi non sono stati possibili." : undefined },
    },
  };
}
