// Java 14: rregullat e pranimit ne nje vend, pa databaze.
// Serveri (src/lib/kerkesat.ts) i perdor per pergjigjet; testet (tests/pranim.test.mjs) i provojne.

/** Kontrata e ID-se: numer i plote pozitiv (numer ose tekst me shifra). */
export function idEVlefshme(v) {
  if (typeof v === "number" && Number.isSafeInteger(v) && v > 0 && v <= 2147483647) return v;
  if (typeof v === "string" && /^[1-9][0-9]{0,8}$/.test(v)) return Number(v);
  return null;
}

export const PERGJIGJET = {
  hyr: { status: 401, rezultati: "hyr", mesazhi: "Hyr me GitHub te Paneli im per ta bere kete veprim." },
  id: { status: 400, rezultati: "id", mesazhi: "ID e kerkeses nuk eshte e vlefshme. Perdor nje numer te plote pozitiv." },
  nuk_u_gjet: { status: 404, rezultati: "nuk_u_gjet", mesazhi: "Kerkesa nuk u gjet." },
  ndaluar: { status: 403, rezultati: "ndaluar", mesazhi: "Vetem shoferi i ketij udhetimi mund t'i pergjigjet kerkeses." },
  tashme: { status: 409, rezultati: "tashme", mesazhi: "Kerkesa eshte pranuar tashme. Vendet nuk ndryshuan." },
  refuzuar: { status: 409, rezultati: "refuzuar", mesazhi: "Kerkesa eshte refuzuar dhe nuk mund te ndryshohet." },
  plot: { status: 409, rezultati: "plot", mesazhi: "Nuk ka me vende te lira. Kerkesa mbetet ne pritje." },
  pranuar: { status: 200, rezultati: "pranuar", mesazhi: "Kerkesa u pranua." },
};

/**
 * Vendos pergjigjen per nje pranim, ne te njejtin rend si serveri:
 * sesioni → ID → kerkesa → pronari → statusi → vendet.
 * @param {{ perdoruesiId: string | null, kerkesaId: number | null,
 *   kerkesa: { statusi: string } | null, udhetimi: { shoferId: string, vende: number } | null }} h
 */
export function vendosPranimin({ perdoruesiId, kerkesaId, kerkesa, udhetimi }) {
  if (!perdoruesiId) return PERGJIGJET.hyr;
  if (kerkesaId === null) return PERGJIGJET.id;
  if (!kerkesa || !udhetimi) return PERGJIGJET.nuk_u_gjet;
  if (udhetimi.shoferId !== perdoruesiId) return PERGJIGJET.ndaluar;
  if (kerkesa.statusi === "pranuar") return PERGJIGJET.tashme;
  if (kerkesa.statusi === "refuzuar") return PERGJIGJET.refuzuar;
  if (udhetimi.vende <= 0) return PERGJIGJET.plot;
  return PERGJIGJET.pranuar;
}

/**
 * Funksioni lokal i llogaritjes: pranon nje kerkese ne nje gjendje ne memorie
 * dhe kthen pergjigjen bashke me gjendjen e re. Gjendja e vjeter nuk ndryshohet.
 * @param {{ udhetimet: {id: string, shoferId: string, vende: number}[],
 *   kerkesat: {id: number, udhetimId: string, statusi: string}[] }} gjendja
 * @param {string | null} perdoruesiId  perdoruesi i sesionit (null = pa sesion)
 * @param {unknown} kerkesaIdHyrje      ID-ja ashtu si vjen nga klienti
 */
export function pranoNeGjendje(gjendja, perdoruesiId, kerkesaIdHyrje) {
  const kerkesaId = perdoruesiId ? idEVlefshme(kerkesaIdHyrje) : null;
  const kerkesa = gjendja.kerkesat.find((k) => k.id === kerkesaId) ?? null;
  const udhetimi = kerkesa ? gjendja.udhetimet.find((u) => u.id === kerkesa.udhetimId) ?? null : null;
  const pergjigjja = vendosPranimin({ perdoruesiId, kerkesaId, kerkesa, udhetimi });
  if (pergjigjja.status !== 200) return { ...pergjigjja, gjendja }; // asgje nuk ndryshon
  return {
    ...pergjigjja,
    gjendja: {
      udhetimet: gjendja.udhetimet.map((u) => (u.id === udhetimi.id ? { ...u, vende: u.vende - 1 } : u)),
      kerkesat: gjendja.kerkesat.map((k) => (k.id === kerkesa.id ? { ...k, statusi: "pranuar" } : k)),
    },
  };
}
