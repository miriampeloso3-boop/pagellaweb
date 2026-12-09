import * as cheerio from "cheerio";
import type { Risultato, Stato } from "./checks";

const UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

async function scarica(url: string, ms = 15000, init: RequestInit = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: { "user-agent": UA, "accept-language": "it-IT,it;q=0.9", accept: "text/html,application/xhtml+xml,*/*" },
      ...init,
    });
  } finally {
    clearTimeout(t);
  }
}

export function normalizzaUrl(input: string) {
  let u = input.trim();
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  const parsed = new URL(u);
  if (!parsed.hostname.includes(".")) throw new Error("Indirizzo non valido");
  return parsed.toString();
}

async function pageSpeed(url: string) {
  const key = process.env.PSI_KEY ? `&key=${process.env.PSI_KEY}` : "";
  const api = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=mobile&category=performance&locale=it${key}`;
  try {
    const r = await scarica(api, 50000);
    if (!r.ok) return null;
    const j: any = await r.json();
    const lh = j.lighthouseResult;
    if (!lh) return null;
    return {
      score: Math.round((lh.categories?.performance?.score ?? 0) * 100),
      lcp: (lh.audits?.["largest-contentful-paint"]?.numericValue ?? 0) / 1000,
      cls: lh.audits?.["cumulative-layout-shift"]?.numericValue ?? 0,
      peso: (lh.audits?.["total-byte-weight"]?.numericValue ?? 0) / 1048576,
      screenshot: lh.audits?.["final-screenshot"]?.details?.data as string | undefined,
    };
  } catch {
    return null;
  }
}

const DOMINI_GRATIS = [
  "wixsite.com", "altervista.org", "business.site", "jimdosite.com", "jimdofree.com", "weebly.com",
  "blogspot.com", "wordpress.com", "webnode.it", "webnode.com", "site123.me", "godaddysites.com",
  "sites.google.com", "netlify.app", "vercel.app", "squarespace.com", "myshopify.com", "wix.com",
];

export async function analizza(input: string): Promise<Risultato> {
  const url = normalizzaUrl(input);
  const psiPromise = pageSpeed(url);

  const t0 = Date.now();
  let res: Response;
  try {
    res = await scarica(url);
  } catch {
    // riprova in http se https non risponde
    try {
      res = await scarica(url.replace(/^https:/, "http:"));
    } catch {
      throw new Error("Il sito non risponde. Controlla che l'indirizzo sia giusto.");
    }
  }
  const tempo = (Date.now() - t0) / 1000;
  if (!res.ok) throw new Error(`Il sito ha risposto con un errore (${res.status}).`);
  const html = await res.text();
  const finale = new URL(res.url || url);
  const host = finale.hostname.replace(/^www\./, "");
  const $ = cheerio.load(html);

  const stati: Record<string, Stato> = {};
  const valori: Record<string, string> = {};
  const set = (id: string, ok: boolean | null, v?: string | number) => {
    stati[id] = ok === null ? null : ok ? 1 : 0;
    if (v !== undefined) valori[id] = String(v);
  };

  const bodyHtml = $("body").html() || "";
  const testoPagina = $("body").clone().find("script,style,noscript,svg").remove().end().text().replace(/\s+/g, " ").trim();
  const parole = testoPagina ? testoPagina.split(" ").length : 0;
  const htmlLower = html.toLowerCase();
  const links = $("a[href]").map((_, a) => ({ href: ($(a).attr("href") || "").trim(), text: $(a).text().trim().toLowerCase() })).get();
  const hrefs = links.map((l) => l.href.toLowerCase());
  const jsPesante = parole < 60 && /<div id="(root|app|__next)"/.test(html);

  // PRIMO IMPATTO
  const h1s = $("h1").map((_, h) => $(h).text().replace(/\s+/g, " ").trim()).get().filter(Boolean);
  set("h1", h1s.length > 0);
  if (h1s.length) {
    const h = h1s[0];
    const generico = /^(benvenut[io]|welcome|home|homepage|chi siamo|ciao)\b/i.test(h) || h.split(" ").length < 3;
    set("h1chiaro", !generico, h.slice(0, 80));
  } else set("h1chiaro", null);

  const RE_CTA = /contatt|chiam|prenot|preventiv|whatsapp|scriv|acquist|compra|richied|ordin|info|scopri|parla|call|book|shop|consulenz|appuntament/;
  const parteAlta = cheerio.load(bodyHtml.slice(0, Math.max(6000, Math.floor(bodyHtml.length * 0.25))));
  const ctaAlta = parteAlta("a, button").toArray().some((el) => {
    const t = (parteAlta(el).text() + " " + (parteAlta(el).attr("href") || "")).toLowerCase();
    return RE_CTA.test(t) || /^tel:|wa\.me|whatsapp/.test(parteAlta(el).attr("href") || "");
  });
  set("cta", ctaAlta);
  set("testo", jsPesante ? null : parole >= 250, parole);

  const anni = [...testoPagina.matchAll(/(?:©|copyright|\(c\))\s*(?:\d{4}\s*[-–]\s*)?(20\d{2})/gi)].map((m) => +m[1]);
  const anniFooter = anni.length ? anni : [...$("footer").text().matchAll(/\b(20\d{2})\b/g)].map((m) => +m[1]);
  const annoCorrente = new Date().getFullYear();
  if (anniFooter.length) {
    const max = Math.max(...anniFooter);
    set("aggiornato", max >= annoCorrente - 1, max);
  } else set("aggiornato", null);

  const imgs = $("img");
  set("immagini", jsPesante ? null : imgs.length >= 3, imgs.length);

  // CONTATTI
  set("tel", hrefs.some((h) => h.startsWith("tel:")));
  set("whatsapp", hrefs.some((h) => /wa\.me|whatsapp\.com|whatsapp:\/\//.test(h)) || /wa\.me\/|api\.whatsapp\.com/.test(htmlLower));
  set("email", hrefs.some((h) => h.startsWith("mailto:")) || /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(testoPagina));
  const haForm = $("form").toArray().some((f) => $(f).find("textarea, input[type=email], input[type=tel], input[name*=mail i], input[name*=tel i]").length > 0)
    || /contact-form|wpcf7|wpforms|gform_|hsforms|typeform|jotform|tally\.so|formspree/.test(htmlLower);
  const linkContatti = hrefs.some((h) => /contatt|contact/.test(h));
  set("form", haForm || (linkContatti ? null : false));
  set("indirizzo", /google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google/.test(htmlLower)
    || /\b(via|viale|piazza|piazzale|corso|largo|strada|località|loc\.)\s+[A-ZÀ-Úa-zà-ú' .]{2,40}[, ]+\d{1,4}/i.test(testoPagina)
    || /\b\d{5}\s+[A-ZÀ-Ú][a-zà-ú]+/.test(testoPagina));
  set("orari", /\borari|\blun(edì|edi)?\b.{0,40}\b(ven|sab|dom)|aperto|apertura|chiuso il|dalle ore|\d{1,2}[:.]\d{2}\s*[-–]\s*\d{1,2}[:.]\d{2}/i.test(testoPagina));
  set("social", hrefs.some((h) => /instagram\.com|facebook\.com|tiktok\.com|linkedin\.com|youtube\.com|fb\.me/.test(h)));

  // MOBILE
  set("viewport", /width=device-width/i.test($('meta[name="viewport"]').attr("content") || ""));
  set("risposta", tempo < 1.5, tempo.toFixed(1).replace(".", ","));
  const imgSrc = imgs.map((_, i) => ($(i).attr("src") || $(i).attr("data-src") || "") + " " + ($(i).attr("srcset") || "")).get().join(" ").toLowerCase();
  const moderni = /\.webp|\.avif|format=webp|fm=webp|f_auto|auto=format/.test(imgSrc) || $('source[type="image/webp"], source[type="image/avif"]').length > 0 || /wixstatic|cdn\.shopify|squarespace-cdn|_next\/image/.test(imgSrc);
  set("formati", imgs.length >= 3 ? moderni : null);

  // GOOGLE
  const title = $("title").first().text().replace(/\s+/g, " ").trim();
  const titleGenerico = !title || title.length < 15 || title.length > 75 || /^(home|homepage|index|benvenut|untitled|my site|sito)\b/i.test(title);
  set("title", !titleGenerico, title || "nessun titolo");
  const desc = ($('meta[name="description" i]').attr("content") || "").trim();
  set("desc", desc.length >= 60 && desc.length <= 180, desc);
  const robotsMeta = ($('meta[name="robots" i]').attr("content") || "").toLowerCase();
  const xRobots = (res.headers.get("x-robots-tag") || "").toLowerCase();
  let bloccato = robotsMeta.includes("noindex") || xRobots.includes("noindex");
  let sitemapOk = false;
  try {
    const r = await scarica(`${finale.origin}/robots.txt`, 6000);
    if (r.ok) {
      const txt = await r.text();
      const blocchi = txt.split(/user-agent:/i);
      for (const b of blocchi) {
        const [agente, ...righe] = b.split("\n");
        if (/^\s*\*/.test(agente) && righe.some((l) => /^\s*disallow:\s*\/\s*$/i.test(l))) bloccato = true;
      }
      const sm = txt.match(/sitemap:\s*(\S+)/i);
      if (sm) {
        try { const s = await scarica(sm[1], 6000); sitemapOk = s.ok && /<(urlset|sitemapindex)/i.test((await s.text()).slice(0, 3000)); } catch {}
      }
    }
  } catch {}
  if (!sitemapOk) {
    for (const p of ["/sitemap.xml", "/sitemap_index.xml", "/wp-sitemap.xml"]) {
      try {
        const s = await scarica(finale.origin + p, 6000);
        if (s.ok && /<(urlset|sitemapindex)/i.test((await s.text()).slice(0, 3000))) { sitemapOk = true; break; }
      } catch {}
    }
  }
  set("indicizzabile", !bloccato);
  set("sitemap", sitemapOk);
  const jsonld = $('script[type="application/ld+json"]').map((_, s) => $(s).html() || "").get().join(" ");
  set("schema", /"@type"\s*:\s*\[?\s*"(LocalBusiness|Organization|Restaurant|Store|Hotel|LodgingBusiness|ProfessionalService|AutoRepair|HomeAndConstructionBusiness|FoodEstablishment|HealthAndBeautyBusiness|MedicalBusiness|LegalService|RealEstateAgent|AutomotiveBusiness|SportsActivityLocation|Corporation|[A-Za-z]*Business|[A-Za-z]*Store)"/.test(jsonld));
  set("og", !!$('meta[property="og:image"]').attr("content") && !!($('meta[property="og:title"]').attr("content") || title));
  set("h1unico", h1s.length ? h1s.length === 1 : null, h1s.length);
  if (imgs.length) {
    const senza = imgs.filter((_, i) => !($(i).attr("alt") || "").trim()).length;
    const quota = Math.round((senza / imgs.length) * 10);
    set("alt", senza / imgs.length <= 0.2, quota);
  } else set("alt", null);
  set("lang", !!$("html").attr("lang"));
  set("favicon", $('link[rel~="icon" i], link[rel="shortcut icon" i], link[rel="apple-touch-icon" i]').length > 0);
  const interni = new Set(
    links.map((l) => { try { const u = new URL(l.href, finale); return u.hostname.replace(/^www\./, "") === host ? u.pathname.replace(/\/$/, "") : null; } catch { return null; } })
      .filter((p): p is string => !!p && p !== "" && !/\.(jpg|png|pdf|webp)$/i.test(p))
  );
  set("pagine", jsPesante ? null : interni.size >= 3, interni.size);
  set("canonical", $('link[rel="canonical"]').length > 0);

  // FIDUCIA
  set("https", finale.protocol === "https:");
  if (finale.protocol === "https:") {
    try {
      const r = await scarica(`http://${finale.host}/`, 8000, { redirect: "manual" });
      const loc = r.headers.get("location") || "";
      set("redirect", r.status >= 300 && r.status < 400 ? loc.startsWith("https://") : false);
    } catch { set("redirect", null); }
  } else set("redirect", false);
  set("piva", /p\.?\s?iva|partita\s+iva|vat\s*(n|number|:)|c\.?\s?f\.?\s*(e|\/)\s*p\.?\s?iva/i.test(testoPagina) || /\b(IT)?\s?\d{11}\b/.test(testoPagina.slice(-3000)));
  set("privacy", hrefs.some((h) => /privacy|informativa/.test(h)) || /privacy\s*policy|informativa\s+(sulla\s+)?privacy|trattamento\s+dei\s+dati|cookie\s*policy/i.test(testoPagina) || /iubenda\.com\/privacy-policy|class="[^"]*(privacy|cookiepolicy)/i.test(html));
  set("cookie", /iubenda|cookiebot|complianz|cookieyes|cookie-law-info|cookie-script|onetrust|termly|osano|usercentrics|klaro|cookiefirst|cookie-notice|cookie_notice|moove_gdpr|borlabs|gdpr-cookie|tarteaucitron|cookieconsent|cmplz|didomi|quantcast|axeptio|consentmanager|wix-cookie|cookie banner/.test(htmlLower)
    || /(accett|rifiut)[a-z]*.{0,80}cookie|cookie.{0,120}(accett|rifiut|consenso)/i.test(testoPagina));
  set("recensioni", /recension|testimonian|dicono di noi|cosa dicono|opinioni dei|clienti soddisfatti|trustpilot|★|⭐|reviews/i.test(testoPagina) || /elfsight|trustindex|google-reviews|trustpilot|reviews-widget/.test(htmlLower));
  const gratis = DOMINI_GRATIS.find((d) => finale.hostname.endsWith(d));
  set("dominio", !gratis, finale.hostname);
  if (finale.protocol === "https:") {
    const misti = $('img[src^="http:"], script[src^="http:"], link[rel=stylesheet][href^="http:"], iframe[src^="http:"], source[src^="http:"]').length;
    set("misto", misti === 0, misti);
  } else set("misto", null);

  // MISURA
  set("analytics", /googletagmanager\.com|google-analytics\.com|gtag\(|\bG-[A-Z0-9]{6,}|GTM-[A-Z0-9]{4,}|matomo|plausible\.io|clarity\.ms|fathom|wix-analytics|_wixBI/.test(html));
  set("pixel", /connect\.facebook\.net|fbq\(|facebook\.com\/tr\?/.test(html));

  // PIATTAFORMA (solo informativa)
  const gen = $('meta[name="generator" i]').attr("content") || "";
  const piattaforma =
    /wix/i.test(gen + htmlLower.slice(0, 5000)) ? "Wix" :
    /wordpress/i.test(gen) || /wp-content/.test(htmlLower) ? "WordPress" :
    /shopify/i.test(htmlLower) && /cdn\.shopify/.test(htmlLower) ? "Shopify" :
    /jimdo/i.test(htmlLower) ? "Jimdo" : /squarespace/i.test(htmlLower) ? "Squarespace" :
    /webflow/i.test(htmlLower) ? "Webflow" : gen.split(" ")[0] || undefined;

  const psi = await psiPromise;
  if (psi) {
    set("psi", psi.score >= 50, psi.score);
    set("lcp", psi.lcp <= 4, psi.lcp.toFixed(1).replace(".", ","));
    set("cls", psi.cls <= 0.25);
    set("peso", psi.peso <= 4, psi.peso.toFixed(1).replace(".", ","));
  } else {
    set("psi", null); set("lcp", null); set("cls", null);
    const kb = Buffer.byteLength(html) / 1024;
    set("peso", kb > 1500 ? false : null, (kb / 1024).toFixed(1).replace(".", ","));
  }

  return {
    url: finale.toString(),
    host,
    data: new Date().toISOString(),
    stati,
    valori,
    info: {
      piattaforma,
      titolo: title,
      psiDisponibile: !!psi,
      avviso: jsPesante ? "Il sito carica i contenuti solo con JavaScript: alcuni controlli sui testi non sono stati possibili." : undefined,
    },
    screenshot: psi?.screenshot,
  };
}
