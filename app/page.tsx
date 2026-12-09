"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIE, CHECKS } from "../lib/checks";

export default function Home() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [nome, setNome] = useState("");
  const [errore, setErrore] = useState("");

  function invia(e: React.FormEvent) {
    e.preventDefault();
    const u = url.trim();
    if (!u || !u.includes(".")) { setErrore("Scrivi l'indirizzo del sito, ad esempio pizzeriadamario.it"); return; }
    const q = new URLSearchParams({ u });
    if (nome.trim()) q.set("n", nome.trim());
    router.push(`/report?${q.toString()}`);
  }

  return (
    <main className="home">
      <div className="top"><span className="logo" aria-hidden>P</span> PagellaWeb</div>
      <section className="hero">
        <div className="occhiello">La pagella del sito, in 30 secondi</div>
        <h1>Scopri cosa fa <em>perdere clienti</em> al sito di un'attività.</h1>
        <p className="sotto">
          Inserisci l'indirizzo. PagellaWeb fa {CHECKS.length} controlli, dà un voto da 0 a 100 e prepara un report chiaro
          da mandare al titolare, con i problemi da sistemare uno per uno.
        </p>
        <form className="form" onSubmit={invia}>
          <div className="riga2">
            <label>Indirizzo del sito
              <input value={url} onChange={(e) => { setUrl(e.target.value); setErrore(""); }} placeholder="es. pizzeriadamario.it" inputMode="url" autoFocus aria-required />
            </label>
            <label>Nome dell'attività (facoltativo)
              <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="es. Pizzeria da Mario" />
            </label>
          </div>
          {errore && <div className="errore" role="alert">{errore}</div>}
          <button className="btn" type="submit">Fai la pagella</button>
        </form>
        <div className="materie-home" aria-label="Cosa controlla">
          {CATEGORIE.map((c) => <span key={c.id}>{c.nome}</span>)}
        </div>
      </section>
      <footer className="piede">PagellaWeb · strumento di Miriam Peloso</footer>
    </main>
  );
}
