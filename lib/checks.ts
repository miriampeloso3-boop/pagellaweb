// Definizione dei controlli: testi scritti per il titolare, non per un tecnico.
// {v} viene sostituito con il valore trovato durante l'analisi.

export type CatId = "impatto" | "contatti" | "mobile" | "google" | "fiducia" | "misura";

export const CATEGORIE: { id: CatId; nome: string; domanda: string }[] = [
  { id: "impatto", nome: "Primo impatto", domanda: "Chi arriva capisce subito cosa fai?" },
  { id: "contatti", nome: "Contatti e clienti", domanda: "È facile scriverti, chiamarti, trovarti?" },
  { id: "mobile", nome: "Telefono e velocità", domanda: "Sul cellulare funziona e si carica in fretta?" },
  { id: "google", nome: "Visibilità su Google", domanda: "Google capisce il sito e lo mostra bene?" },
  { id: "fiducia", nome: "Fiducia e regole", domanda: "Il sito è sicuro, in regola e ispira fiducia?" },
  { id: "misura", nome: "Misurazione", domanda: "Sai quante persone arrivano e cosa fanno?" },
];

export type Check = {
  id: string;
  cat: CatId;
  peso: 1 | 2 | 3; // 3 = grave
  titolo: string;
  ko: string;
  perche: string;
  fix: string;
};

export const CHECKS: Check[] = [
  // PRIMO IMPATTO
  { id: "h1", cat: "impatto", peso: 3, titolo: "Titolo principale in cima alla pagina",
    ko: "In cima al sito non c'è un titolo che dica cosa fai.",
    perche: "Chi arriva decide in pochi secondi se restare. Se non capisce cosa offri, torna su Google e sceglie un altro.",
    fix: "Mettiamo in alto una frase che dica cosa fai, per chi e dove." },
  { id: "h1chiaro", cat: "impatto", peso: 2, titolo: "Il titolo spiega l'attività",
    ko: "Il titolo principale è «{v}»: è generico e non dice cosa vendi.",
    perche: "«Benvenuti» o il solo nome dell'azienda non aiutano un cliente nuovo, che non ti conosce ancora.",
    fix: "Riscriviamo il titolo con il servizio e la zona, ad esempio «Pizzeria a legna a Rieti, anche da asporto»." },
  { id: "cta", cat: "impatto", peso: 3, titolo: "Pulsante d'azione nella parte alta",
    ko: "Nella parte alta non c'è un pulsante che dica cosa fare: chiamare, prenotare, chiedere un preventivo.",
    perche: "Se il passo successivo non è evidente, il visitatore guarda e se ne va senza contattarti.",
    fix: "Aggiungiamo un pulsante ben visibile già nel primo schermo, ripetuto lungo la pagina." },
  { id: "testo", cat: "impatto", peso: 2, titolo: "Testo sufficiente per spiegare",
    ko: "Nella pagina ci sono solo {v} parole: troppo poche per spiegare cosa fai e convincere.",
    perche: "Senza testo il cliente non trova le risposte che cerca e Google non sa per quali ricerche mostrarti.",
    fix: "Scriviamo i testi dei servizi, i vantaggi e le domande frequenti dei tuoi clienti." },
  { id: "aggiornato", cat: "impatto", peso: 2, titolo: "Sito aggiornato",
    ko: "In fondo al sito l'anno più recente è il {v}: sembra un sito lasciato andare.",
    perche: "Un sito che sembra abbandonato fa pensare che anche l'attività sia ferma o chiusa.",
    fix: "Aggiorniamo date, foto e contenuti e impostiamo l'anno che si aggiorna da solo." },
  { id: "immagini", cat: "impatto", peso: 1, titolo: "Foto e immagini",
    ko: "Il sito ha solo {v} immagini: i clienti vogliono vedere locale, prodotti e persone.",
    perche: "Le foto vere convincono più di qualsiasi testo e fanno capire la qualità del lavoro.",
    fix: "Inseriamo foto vere della tua attività, leggere e ottimizzate per il telefono." },

  // CONTATTI
  { id: "tel", cat: "contatti", peso: 3, titolo: "Numero che si chiama con un tocco",
    ko: "Il numero di telefono non si può chiamare con un tocco dal cellulare.",
    perche: "Dal telefono nessuno copia un numero a mano: se non basta toccarlo, molti rinunciano.",
    fix: "Rendiamo il numero cliccabile in tutto il sito, con un pulsante «Chiama»." },
  { id: "whatsapp", cat: "contatti", peso: 2, titolo: "Pulsante WhatsApp",
    ko: "Non c'è un pulsante per scriverti su WhatsApp.",
    perche: "Molti clienti preferiscono scrivere invece di chiamare, soprattutto fuori orario.",
    fix: "Aggiungiamo il pulsante WhatsApp con un messaggio già pronto da inviare." },
  { id: "email", cat: "contatti", peso: 1, titolo: "Email visibile",
    ko: "Non si trova un indirizzo email per scriverti.",
    perche: "Aziende e clienti che chiedono preventivi spesso vogliono scrivere per email.",
    fix: "Mettiamo l'email cliccabile nella pagina contatti e in fondo al sito." },
  { id: "form", cat: "contatti", peso: 2, titolo: "Modulo per chiedere informazioni",
    ko: "Non c'è un modulo per chiedere informazioni o un preventivo.",
    perche: "Il modulo raccoglie i contatti anche di notte e ti fa arrivare richieste già complete.",
    fix: "Creiamo un modulo semplice (nome, telefono, cosa serve) che ti arriva subito." },
  { id: "indirizzo", cat: "contatti", peso: 2, titolo: "Indirizzo o mappa",
    ko: "Non si trova l'indirizzo o una mappa per raggiungerti.",
    perche: "Chi cerca un'attività vicino a sé vuole sapere subito dove sei e quanto dista.",
    fix: "Inseriamo indirizzo completo e mappa collegata a Google Maps." },
  { id: "orari", cat: "contatti", peso: 1, titolo: "Orari indicati",
    ko: "Non si trovano gli orari di apertura o di contatto.",
    perche: "Se il cliente non sa quando trovarti, rimanda e spesso si dimentica.",
    fix: "Aggiungiamo gli orari, uguali a quelli della scheda Google." },
  { id: "social", cat: "contatti", peso: 1, titolo: "Collegamento ai social",
    ko: "Il sito non porta ai tuoi profili social.",
    perche: "Molti clienti controllano Instagram o Facebook per vedere se l'attività è viva.",
    fix: "Colleghiamo i tuoi profili attivi in fondo al sito." },

  // MOBILE
  { id: "viewport", cat: "mobile", peso: 3, titolo: "Impostato per il cellulare",
    ko: "Il sito non è impostato per il cellulare: sul telefono si vede piccolo e bisogna ingrandire.",
    perche: "La maggior parte delle persone ti cerca dal telefono. Se si legge male, chiude.",
    fix: "Rifacciamo l'impaginazione pensata prima per il telefono." },
  { id: "psi", cat: "mobile", peso: 3, titolo: "Velocità su cellulare (voto Google)",
    ko: "Google dà al sito {v}/100 di velocità su cellulare.",
    perche: "Un sito lento perde visitatori prima ancora che vedano cosa offri, e Google lo spinge più in basso.",
    fix: "Alleggeriamo immagini e codice e mettiamo il sito su un hosting veloce." },
  { id: "lcp", cat: "mobile", peso: 2, titolo: "Contenuto principale visibile in fretta",
    ko: "La parte principale della pagina compare dopo {v} secondi.",
    perche: "Davanti a una pagina bianca molte persone chiudono prima che finisca di caricare.",
    fix: "Ottimizziamo la prima immagine e il caricamento della parte alta." },
  { id: "cls", cat: "mobile", peso: 1, titolo: "Pagina stabile mentre carica",
    ko: "Mentre carica, gli elementi della pagina si spostano.",
    perche: "Il cliente rischia di toccare il pulsante sbagliato e si innervosisce.",
    fix: "Fissiamo le misure di immagini e blocchi, così niente salta." },
  { id: "risposta", cat: "mobile", peso: 2, titolo: "Server che risponde rapido",
    ko: "Il server impiega {v} secondi a rispondere, prima ancora di mostrare qualcosa.",
    perche: "Questo ritardo si somma a tutto il resto e rende il sito lento da qualsiasi dispositivo.",
    fix: "Spostiamo il sito su un hosting moderno con rete veloce." },
  { id: "peso", cat: "mobile", peso: 2, titolo: "Pagina leggera",
    ko: "La pagina pesa {v} MB: con poca rete sul telefono ci mette troppo.",
    perche: "Una pagina pesante consuma i dati del cliente e si carica a fatica fuori casa.",
    fix: "Comprimiamo immagini e video e togliamo quello che non serve." },
  { id: "formati", cat: "mobile", peso: 1, titolo: "Immagini in formato leggero",
    ko: "Le immagini non sono in formato moderno (WebP o AVIF) e appesantiscono il sito.",
    perche: "Gli stessi scatti in formato moderno pesano molto meno e si vedono uguali.",
    fix: "Convertiamo le immagini in WebP mantenendo la qualità." },

  // GOOGLE
  { id: "title", cat: "google", peso: 3, titolo: "Titolo che compare su Google",
    ko: "Il titolo che compare su Google è «{v}»: non dice cosa fai e dove.",
    perche: "È la prima cosa che le persone leggono nei risultati: decide se cliccano su di te o sul concorrente.",
    fix: "Scriviamo un titolo con servizio, città e nome dell'attività." },
  { id: "desc", cat: "google", peso: 2, titolo: "Descrizione per Google",
    ko: "Manca una buona descrizione sotto il titolo su Google, quindi Google ne prende un pezzo a caso.",
    perche: "Due righe scritte bene convincono a cliccare. Un testo a caso no.",
    fix: "Scriviamo una descrizione con cosa offri e un motivo per sceglierti." },
  { id: "indicizzabile", cat: "google", peso: 3, titolo: "Sito visibile ai motori di ricerca",
    ko: "Il sito dice a Google di non mostrarlo nei risultati.",
    perche: "Così nessuno ti trova cercando su Google, anche se il sito esiste.",
    fix: "Togliamo il blocco e chiediamo a Google di rileggere il sito." },
  { id: "sitemap", cat: "google", peso: 2, titolo: "Mappa del sito per Google (sitemap)",
    ko: "Manca la mappa del sito per Google: le pagine vengono trovate più lentamente.",
    perche: "Senza mappa, alcune pagine possono restare fuori dai risultati per settimane.",
    fix: "Creiamo la sitemap e la inviamo a Google Search Console." },
  { id: "schema", cat: "google", peso: 2, titolo: "Dati dell'attività per Google",
    ko: "Google non riceve in modo ordinato i dati dell'attività: nome, indirizzo, orari, telefono.",
    perche: "Con questi dati Google ti mostra meglio, anche nelle ricerche «vicino a me» e su Maps.",
    fix: "Inseriamo i dati strutturati dell'attività (LocalBusiness)." },
  { id: "og", cat: "google", peso: 2, titolo: "Anteprima quando condividi il link",
    ko: "Quando mandi il link su WhatsApp o Facebook non compare l'anteprima con foto e titolo.",
    perche: "Un link senza anteprima sembra sospetto e viene aperto molto meno.",
    fix: "Impostiamo foto, titolo e descrizione per l'anteprima nelle chat e sui social." },
  { id: "h1unico", cat: "google", peso: 1, titolo: "Un solo titolo principale",
    ko: "Nella pagina ci sono {v} titoli principali: Google non capisce qual è l'argomento.",
    perche: "Un titolo principale chiaro aiuta Google a capire per cosa mostrarti.",
    fix: "Sistemiamo la gerarchia dei titoli della pagina." },
  { id: "alt", cat: "google", peso: 1, titolo: "Descrizione delle immagini",
    ko: "{v} immagini su 10 non hanno una descrizione per Google e per chi non vede.",
    perche: "Le immagini descritte compaiono anche in Google Immagini e rendono il sito accessibile.",
    fix: "Scriviamo una breve descrizione per ogni immagine." },
  { id: "lang", cat: "google", peso: 1, titolo: "Lingua del sito dichiarata",
    ko: "Il sito non dichiara in che lingua è scritto.",
    perche: "Aiuta Google a mostrarti alle persone giuste e i traduttori a funzionare bene.",
    fix: "Impostiamo la lingua italiana nel codice del sito." },
  { id: "favicon", cat: "google", peso: 1, titolo: "Iconcina del sito",
    ko: "Manca l'iconcina del sito che compare nella scheda del browser e su Google.",
    perche: "È un piccolo dettaglio che fa sembrare il sito curato e lo rende riconoscibile.",
    fix: "Creiamo l'icona dal tuo logo." },
  { id: "pagine", cat: "google", peso: 1, titolo: "Pagine dedicate ai servizi",
    ko: "Dalla home partono solo {v} collegamenti interni: il sito ha poche pagine.",
    perche: "Una pagina per ogni servizio ti fa trovare per più ricerche diverse.",
    fix: "Creiamo pagine dedicate ai servizi principali." },
  { id: "canonical", cat: "google", peso: 1, titolo: "Indirizzo principale indicato",
    ko: "Il sito non indica a Google qual è l'indirizzo principale della pagina.",
    perche: "Evita che Google veda copie della stessa pagina e divida la visibilità.",
    fix: "Aggiungiamo l'indirizzo principale (canonical) a ogni pagina." },

  // FIDUCIA
  { id: "https", cat: "fiducia", peso: 3, titolo: "Sito protetto (lucchetto)",
    ko: "Il sito non è protetto: il browser lo segnala come «Non sicuro».",
    perche: "Molti clienti escono appena vedono l'avviso, e Google penalizza i siti non protetti.",
    fix: "Attiviamo il certificato di sicurezza (gratuito) e l'indirizzo con https." },
  { id: "redirect", cat: "fiducia", peso: 2, titolo: "Versione non protetta reindirizzata",
    ko: "Chi scrive l'indirizzo senza https arriva su una versione non protetta del sito.",
    perche: "Una parte dei visitatori vede ancora l'avviso «Non sicuro».",
    fix: "Mandiamo in automatico tutti sulla versione protetta." },
  { id: "piva", cat: "fiducia", peso: 2, titolo: "Partita IVA visibile",
    ko: "Non si trova la Partita IVA nel sito.",
    perche: "Per legge va indicata sul sito di un'attività. E chi non ti conosce la cerca per capire se sei un'azienda vera.",
    fix: "Inseriamo ragione sociale, sede e Partita IVA in fondo a ogni pagina." },
  { id: "privacy", cat: "fiducia", peso: 3, titolo: "Privacy policy",
    ko: "Manca la privacy policy.",
    perche: "È obbligatoria per il GDPR se raccogli contatti o usi strumenti di misurazione. Senza, rischi sanzioni.",
    fix: "Prepariamo la privacy policy e la colleghiamo in ogni pagina e nel modulo." },
  { id: "cookie", cat: "fiducia", peso: 2, titolo: "Banner dei cookie",
    ko: "Non c'è il banner per il consenso ai cookie.",
    perche: "È richiesto dalle regole del Garante Privacy quando il sito usa cookie di terze parti.",
    fix: "Installiamo un banner a norma che blocca i cookie finché il cliente non accetta." },
  { id: "recensioni", cat: "fiducia", peso: 2, titolo: "Recensioni e testimonianze",
    ko: "Nel sito non ci sono recensioni o testimonianze.",
    perche: "Un cliente nuovo si fida di chi ha già comprato da te, più che di quello che dici tu.",
    fix: "Mostriamo le recensioni vere di Google e dei tuoi clienti." },
  { id: "dominio", cat: "fiducia", peso: 2, titolo: "Dominio proprio",
    ko: "Il sito è su un indirizzo gratuito ({v}), non su un dominio tuo.",
    perche: "Un indirizzo gratuito sembra poco professionale e non è davvero tuo.",
    fix: "Registriamo il dominio con il nome dell'attività e ci spostiamo il sito." },
  { id: "misto", cat: "fiducia", peso: 1, titolo: "Tutti i contenuti protetti",
    ko: "Alcuni contenuti del sito vengono caricati senza protezione ({v} elementi).",
    perche: "Il browser può bloccarli o togliere il lucchetto, e qualcosa non si vede.",
    fix: "Carichiamo tutti i contenuti in modo protetto." },

  // MISURA
  { id: "analytics", cat: "misura", peso: 2, titolo: "Statistiche delle visite",
    ko: "Non c'è nessuno strumento per sapere quante persone visitano il sito e da dove arrivano.",
    perche: "Senza numeri non sai se il sito ti porta clienti né cosa migliorare.",
    fix: "Installiamo Google Analytics con il consenso cookie e ti mostriamo i dati." },
  { id: "pixel", cat: "misura", peso: 1, titolo: "Pixel per la pubblicità",
    ko: "Manca il Pixel di Meta.",
    perche: "Senza Pixel non puoi fare pubblicità su Facebook e Instagram a chi ha già visitato il sito.",
    fix: "Installiamo il Pixel collegato al consenso cookie e agli eventi di contatto." },
];

export const CHECK_BY_ID = Object.fromEntries(CHECKS.map((c) => [c.id, c]));

// Stato: 1 superato, 0 da sistemare, null non verificabile
export type Stato = 1 | 0 | null;

export type Risultato = {
  url: string;
  host: string;
  data: string; // ISO
  stati: Record<string, Stato>;
  valori: Record<string, string>;
  info: { piattaforma?: string; titolo?: string; psiDisponibile: boolean; avviso?: string };
  screenshot?: string;
};

export function calcolaVoto(stati: Record<string, Stato>, cat?: CatId) {
  let tot = 0, ok = 0;
  for (const c of CHECKS) {
    if (cat && c.cat !== cat) continue;
    const s = stati[c.id];
    if (s === null || s === undefined) continue;
    tot += c.peso;
    if (s === 1) ok += c.peso;
  }
  return tot ? Math.round((ok / tot) * 100) : null;
}

export function fascia(voto: number) {
  if (voto >= 85) return { nome: "Ottimo", colore: "#2E7D4F", frase: "Il sito è in buona forma. Restano pochi ritocchi." };
  if (voto >= 70) return { nome: "Discreto", colore: "#B7791F", frase: "La base c'è, ma alcuni difetti ti stanno facendo perdere clienti." };
  if (voto >= 50) return { nome: "Insufficiente", colore: "#C9541A", frase: "Il sito ha problemi importanti che allontanano i clienti." };
  return { nome: "Da rifare", colore: "#B3261E", frase: "Così com'è, il sito allontana i clienti: va ripensato." };
}

export function testo(t: string, v?: string) {
  return t.replace("{v}", v ?? "");
}
