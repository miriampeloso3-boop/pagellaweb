"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CATEGORIE, CHECKS, calcolaVoto, fascia, testo, type Risultato } from "../../lib/checks";
import { codifica, decodifica } from "../../lib/codifica";
import { BRAND } from "../../lib/brand";

const PASSI = [
  "Apro il sito come lo vede un cliente dal telefono",
  "Controllo titolo, pulsanti e contatti",
  "Verifico cosa vede Google",
  "Controllo sicurezza, privacy e cookie",
  "Misuro la velocità con Google (la parte più lunga)",
];

function Caricamento({ host }: { host: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => Math.min(x + 1, PASSI.length - 1)), 3500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="carica" role="status" aria-live="polite">
      <div>
        <h2>Sto facendo la pagella di {host}</h2>
        <p style={{ color: "var(--grigio)" }}>Ci vogliono tra 20 e 50 secondi.</p>
        <ul className="passi">
          {PASSI.map((p, k) => (
            <li key={p} className={k < i ? "fatto" : k === i ? "corrente" : ""}>
              <span className="pallino">{k < i ? "✓" : ""}</span>{p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Anello({ voto, colore }: { voto: number; colore: string }) {
  const r = 82, c = 2 * Math.PI * r;
  return (
    <div className="anello">
      <svg width="190" height="190" viewBox="0 0 190 190" aria-hidden>
        <circle cx="95" cy="95" r={r} fill="none" stroke="#EFEBE2" strokeWidth="14" />
        <circle cx="95" cy="95" r={r} fill="none" stroke={colore} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${(voto / 100) * c} ${c}`} />
      </svg>
      <div className="numero"><b style={{ color: colore }}>{voto}</b><span>su 100</span></div>
    </div>
  );
}

function coloreVoto(v: number) { return fascia(v).colore; }

function Report({ r, nome, screenshot }: { r: Risultato; nome?: string; screenshot?: string }) {
  const voto = calcolaVoto(r.stati) ?? 0;
  const f = fascia(voto);
  const falliti = CHECKS.filter((c) => r.stati[c.id] === 0);
  const superati = CHECKS.filter((c) => r.stati[c.id] === 1);
  const verificati = falliti.length + superati.length;
  const urgenti = [...falliti].sort((a, b) => b.peso - a.peso).slice(0, 5);
  const data = new Date(r.data).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
  const msgCliente = `Ciao ${BRAND.nome.split(" ")[0]}, ho visto la pagella del sito ${r.host} (${voto}/100). Vorrei capire come sistemarlo.`;

  return (
    <article className="foglio">
      <header className="testa">
        <div>
          <div className="etichetta">Pagella del sito</div>
          <h1>{nome || r.host}</h1>
          <div className="meta">{nome ? r.host + " · " : ""}Analisi del {data}</div>
        </div>
        <div className="firma">Preparata da<strong>{BRAND.nome}</strong>{BRAND.ruolo}</div>
      </header>

      <section className="sezione">
        <div className="voto-box">
          <Anello voto={voto} colore={f.colore} />
          <div className="voto-destra">
            <div>
              <span className="fascia" style={{ background: f.colore }}>{f.nome}</span>
              <p className="giudizio">{f.frase}</p>
              <div className="conteggi">
                <span><b>{verificati}</b> controlli fatti</span>
                <span><b style={{ color: "var(--ok)" }}>{superati.length}</b> a posto</span>
                <span><b style={{ color: "var(--ko)" }}>{falliti.length}</b> da sistemare</span>
              </div>
            </div>
            {screenshot && <img className="schermata" src={screenshot} alt={`Come si vede ${r.host} da cellulare`} />}
          </div>
        </div>
      </section>

      <section className="sezione">
        <h2>Le sei materie</h2>
        <p className="intro">Il voto finale è la media pesata di queste sei aree. I problemi più gravi pesano di più.</p>
        <div className="materie">
          {CATEGORIE.map((c) => {
            const v = calcolaVoto(r.stati, c.id);
            const col = v === null ? "#A9AFBA" : coloreVoto(v);
            return (
              <div className="materia" key={c.id}>
                <div className="nome">{c.nome}</div>
                <div className="dom">{c.domanda}</div>
                <div className="riga"><span className="voto" style={{ color: col }}>{v ?? "–"}</span><span style={{ color: "var(--grigio)", fontSize: 13 }}>/100</span></div>
                <div className="barretta"><i style={{ width: `${v ?? 0}%`, background: col }} /></div>
              </div>
            );
          })}
        </div>
      </section>

      {urgenti.length > 0 && (
        <section className="sezione">
          <h2>Da sistemare subito</h2>
          <p className="intro">I {urgenti.length} problemi che oggi ti costano più clienti, in ordine di gravità.</p>
          {urgenti.map((c, i) => (
            <div className="urgente" key={c.id}>
              <div className="num">{i + 1}</div>
              <div>
                {c.peso === 3 && <span className="tag">Grave</span>}
                <h3>{testo(c.ko, r.valori[c.id])}</h3>
                <p className="perche">{c.perche}</p>
                <p className="fix"><strong>Come si sistema:</strong> {c.fix}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="sezione">
        <h2>Tutti i controlli</h2>
        <p className="intro">Ogni punto è un sì o un no, controllato sul sito com'era il {data}.</p>
        <div className="elenco">
        {CATEGORIE.map((cat) => {
          const v = calcolaVoto(r.stati, cat.id);
          return (
            <div className="cat-lista" key={cat.id}>
              <h3>{cat.nome}<span style={{ color: v === null ? "#7A808C" : coloreVoto(v) }}>{v ?? "–"}/100</span></h3>
              {CHECKS.filter((c) => c.cat === cat.id).map((c) => {
                const s = r.stati[c.id];
                const cls = s === 1 ? "si" : s === 0 ? "no" : "nd";
                return (
                  <div className="controllo" key={c.id}>
                    <span className={`ico ${cls}`} aria-hidden>{s === 1 ? "✓" : s === 0 ? "✕" : "–"}</span>
                    <div>
                      <div className="t">{c.titolo}</div>
                      {s === 0 && <div className="d">{testo(c.ko, r.valori[c.id])}</div>}
                    </div>
                    <span className={`esito ${cls}`}>{s === 1 ? "A posto" : s === 0 ? "Da sistemare" : "Non verificabile"}</span>
                  </div>
                );
              })}
            </div>
          );
        })}
        </div>
      </section>

      <p className="nota">
        Analisi automatica di {verificati} controlli sulla pagina principale di {r.host}.
        {r.info.psiDisponibile ? " I dati di velocità vengono da Google PageSpeed e possono variare di qualche punto tra una misura e l'altra." : " La misura di velocità di Google non era disponibile al momento dell'analisi."}
        {r.info.avviso ? " " + r.info.avviso : ""}
      </p>
      <section className="cta-finale">
        <div>
          <h2>Vuoi sistemare questi punti?</h2>
          <p>Scrivimi su WhatsApp: guardiamo insieme la pagella e ti dico da dove partire e quanto costa.</p>
          <div className="contatti-cta">{BRAND.nome} · {BRAND.ruolo} · {BRAND.whatsappVisibile} · {BRAND.email}</div>
        </div>
        <a className="btn" href={`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(msgCliente)}`} target="_blank" rel="noopener">Scrivimi su WhatsApp</a>
      </section>

    </article>
  );
}

function Pagina() {
  const sp = useSearchParams();
  const d = sp.get("d");
  const u = sp.get("u");
  const nParam = sp.get("n") || undefined;
  const [dati, setDati] = useState<{ r: Risultato; nome?: string } | null>(null);
  const [errore, setErrore] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (d) { try { setDati(decodifica(d)); } catch { setErrore("Questo link del report non è valido."); } return; }
    if (!u) { setErrore("Manca l'indirizzo del sito."); return; }
    fetch(`/api/analizza?url=${encodeURIComponent(u)}`)
      .then(async (res) => {
        const j = await res.json();
        if (!res.ok) throw new Error(j.errore || "Analisi non riuscita.");
        setDati({ r: j, nome: nParam });
        const nuovo = `/report?d=${codifica(j, nParam)}`;
        window.history.replaceState(null, "", nuovo);
      })
      .catch((e) => setErrore(e.message));
  }, [d, u, nParam]);

  useEffect(() => { if (dati) document.title = `Pagella sito ${dati.nome || dati.r.host}`; }, [dati]);

  const linkReport = useMemo(() => (dati ? `${typeof window !== "undefined" ? window.location.origin : ""}/report?d=${codifica(dati.r, dati.nome)}` : ""), [dati]);

  function copia(t: string, msg: string) {
    navigator.clipboard.writeText(t).then(() => { setToast(msg); setTimeout(() => setToast(""), 2200); });
  }

  if (errore) return (
    <div className="carica"><div><h2>Non sono riuscito a fare la pagella</h2><p className="errore">{errore}</p><a className="btn btn-2" href="/">Riprova con un altro indirizzo</a></div></div>
  );
  if (!dati) return <Caricamento host={(u || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "")} />;

  const voto = calcolaVoto(dati.r.stati) ?? 0;
  const falliti = CHECKS.filter((c) => dati.r.stati[c.id] === 0).sort((a, b) => b.peso - a.peso);
  const primo = falliti[0] ? testo(falliti[0].ko, dati.r.valori[falliti[0].id]) : "";
  const apertura =
    `Buongiorno, sono ${BRAND.nome}. Ho controllato il sito ${dati.r.host} con la mia pagella da ${CHECKS.length} punti: ha preso ${voto} su 100. ` +
    (falliti.length ? `Ho trovato ${falliti.length} cose che vi fanno perdere clienti. La più grave: ${primo.charAt(0).toLowerCase() + primo.slice(1)} ` : "") +
    `Vi mando il report completo? È gratuito.`;

  return (
    <>
      <nav className="barra" aria-label="Strumenti del report">
        <span className="nome-app"><span className="logo" aria-hidden style={{ width: 28, height: 28, fontSize: 16 }}>P</span> PagellaWeb</span>
        <button className="btn" onClick={() => window.print()}>Scarica PDF</button>
        <button className="btn btn-3" onClick={() => copia(linkReport, "Link del report copiato")}>Copia link report</button>
        <button className="btn btn-3" onClick={() => copia(apertura, "Messaggio di apertura copiato")}>Copia primo messaggio</button>
        <a className="btn btn-3" href="/">Nuova analisi</a>
      </nav>
      <Report r={dati.r} nome={dati.nome} screenshot={dati.r.screenshot} />
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}

export default function ReportPage() {
  return <Suspense fallback={null}><Pagina /></Suspense>;
}
