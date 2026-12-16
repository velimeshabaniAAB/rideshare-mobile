import "server-only";
import { getSql } from "./db";
import { profiliIm } from "./lejet";
import { idEVlefshme, PERGJIGJET, vendosPranimin } from "./pranimi.mjs";

export type Kerkese = { id: number; emri: string; statusi: "ne_pritje" | "pranuar" | "refuzuar" };
export type Gjendja = {
  vende: number;
  roli: "shofer" | "udhetar" | "mysafir";
  kerkesat: Kerkese[];
};

export async function lexoGjendjen(udhetimId: string): Promise<Gjendja | null> {
  const sql = getSql();
  const u = await sql`SELECT vende, shofer_id FROM udhetimet WHERE id = ${udhetimId}`;
  if (u.length === 0) return null;
  const p = await profiliIm();
  if (!p) return { vende: u[0].vende, roli: "mysafir", kerkesat: [] };

  if (p.id === u[0].shofer_id) {
    // Shoferi pronar sheh te gjitha kerkesat per udhetimin e vet.
    const rows = await sql`SELECT k.id, pr.emri, k.statusi FROM kerkesat k
      JOIN profilet pr ON pr.github_id = k.udhetar_id
      WHERE k.udhetim_id = ${udhetimId} ORDER BY k.id`;
    return { vende: u[0].vende, roli: "shofer", kerkesat: rows as Kerkese[] };
  }
  // Udhetari sheh vetem kerkesen e vet.
  const rows = await sql`SELECT k.id, pr.emri, k.statusi FROM kerkesat k
    JOIN profilet pr ON pr.github_id = k.udhetar_id
    WHERE k.udhetim_id = ${udhetimId} AND k.udhetar_id = ${p.id}`;
  return { vende: u[0].vende, roli: "udhetar", kerkesat: rows as Kerkese[] };
}

// Pergjigjja e serverit per veprimet: kodi HTTP, rezultati dhe mesazhi per perdoruesin.
export type Pergjigje = { status: number; rezultati: string; mesazhi: string };

export { idEVlefshme }; // e njejta kontrate qe provojne testet

const HYR: Pergjigje = PERGJIGJET.hyr;
const ID_GABIM: Pergjigje = PERGJIGJET.id;

export async function dergoKerkese(udhetimId: string): Promise<Pergjigje> {
  const p = await profiliIm();
  if (!p) return HYR;
  if (!/^[1-9][0-9]{0,8}$/.test(udhetimId)) return { status: 400, rezultati: "id", mesazhi: "ID e udhetimit nuk eshte e vlefshme." };
  const sql = getSql();
  // Udhetari vjen nga sesioni; shoferi nuk mund te kerkoje vend te udhetimi i vet.
  const rows = await sql`INSERT INTO kerkesat (udhetim_id, udhetar_id)
    SELECT id, ${p.id} FROM udhetimet
    WHERE id = ${udhetimId} AND vende > 0 AND shofer_id IS DISTINCT FROM ${p.id}
    ON CONFLICT (udhetim_id, udhetar_id) DO NOTHING
    RETURNING id`;
  return rows.length === 1
    ? { status: 200, rezultati: "derguar", mesazhi: "Kerkesa u dergua." }
    : { status: 409, rezultati: "jo", mesazhi: "Kerkesa nuk u dergua: e ke derguar tashme, nuk ka vende ose je shoferi i ketij udhetimi." };
}

// Kur pranimi/refuzimi nuk ndryshoi asnje rresht, gjej arsyen. "Asnje rresht" nuk eshte kurre sukses.
async function arsyeja(kerkesaId: number, meId: string): Promise<Pergjigje> {
  const sql = getSql();
  const r = await sql`SELECT k.statusi, u.shofer_id, u.vende FROM kerkesat k
    JOIN udhetimet u ON u.id = k.udhetim_id WHERE k.id = ${kerkesaId}`;
  // Te njejtat rregulla si ne testet (src/lib/pranimi.mjs).
  const p = vendosPranimin({
    perdoruesiId: meId, kerkesaId,
    kerkesa: r[0] ? { statusi: r[0].statusi } : null,
    udhetimi: r[0] ? { shoferId: r[0].shofer_id, vende: r[0].vende } : null,
  });
  // Ketu pranimi atomik nuk ndryshoi asnje rresht, pra "pranuar" s'eshte sukses.
  return p.status === 200 ? { status: 409, rezultati: "jo", mesazhi: "Veprimi nuk u ruajt. Rilexo gjendjen dhe provo perseri." } : p;
}

export async function pranoKerkesen(kerkesaIdHyrje: unknown): Promise<Pergjigje> {
  const p = await profiliIm(); // 1. sesioni
  if (!p) return HYR;
  const kerkesaId = idEVlefshme(kerkesaIdHyrje); // 2. ID-ja, para cdo ndryshimi
  if (kerkesaId === null) return ID_GABIM;
  const sql = getSql();
  // 3-5. Kerkesa, pronari (nga udhetimi, jo nga klienti) dhe ndryshimi ne NJE komande atomike.
  // FOR UPDATE bllokon rreshtin e udhetimit: dy pranime njekohesisht per vendin e fundit
  // radhiten, dhe i dyti e sheh vende = 0 dhe nuk ndryshon asgje.
  // Statusi, vendet dhe njoftimi ruhen bashke ose aspak.
  const rows = await sql`
    WITH k AS (
      SELECT k.id, k.udhetim_id FROM kerkesat k
      JOIN udhetimet u ON u.id = k.udhetim_id
      WHERE k.id = ${kerkesaId} AND k.statusi = 'ne_pritje'
        AND u.shofer_id = ${p.id} AND u.vende > 0
      FOR UPDATE
    ), v AS (
      UPDATE udhetimet SET vende = vende - 1
      WHERE id = (SELECT udhetim_id FROM k) AND vende > 0
      RETURNING id, vende
    ), a AS (
      UPDATE kerkesat SET statusi = 'pranuar'
      WHERE id = (SELECT id FROM k) AND EXISTS (SELECT 1 FROM v)
      RETURNING id, udhetar_id, udhetim_id
    ), n AS (
      INSERT INTO njoftimet (perdoruesi_id, kerkesa_id, teksti)
      SELECT a.udhetar_id, a.id,
        'Shoferi e pranoi kërkesën tënde për ' || u.nisja || ' – ' || u.destinacioni || '.'
      FROM a JOIN udhetimet u ON u.id = a.udhetim_id
      ON CONFLICT (kerkesa_id) DO NOTHING
    )
    SELECT a.id, v.vende FROM a, v`;
  if (rows.length === 1) {
    return { status: 200, rezultati: "pranuar", mesazhi: `Kerkesa u pranua. Vende te lira tani: ${rows[0].vende}.` };
  }
  return arsyeja(kerkesaId, p.id);
}

export async function refuzoKerkesen(kerkesaIdHyrje: unknown): Promise<Pergjigje> {
  const p = await profiliIm();
  if (!p) return HYR;
  const kerkesaId = idEVlefshme(kerkesaIdHyrje);
  if (kerkesaId === null) return ID_GABIM;
  const sql = getSql();
  // Refuzimi nuk i ndryshon vendet. Statusi dhe njoftimi ruhen bashke.
  const rows = await sql`
    WITH k AS (
      SELECT k.id FROM kerkesat k
      JOIN udhetimet u ON u.id = k.udhetim_id
      WHERE k.id = ${kerkesaId} AND k.statusi = 'ne_pritje' AND u.shofer_id = ${p.id}
      FOR UPDATE
    ), r AS (
      UPDATE kerkesat SET statusi = 'refuzuar'
      WHERE id = (SELECT id FROM k)
      RETURNING id, udhetar_id, udhetim_id
    ), n AS (
      INSERT INTO njoftimet (perdoruesi_id, kerkesa_id, teksti)
      SELECT r.udhetar_id, r.id,
        'Shoferi e refuzoi kërkesën tënde për ' || u.nisja || ' – ' || u.destinacioni || '.'
      FROM r JOIN udhetimet u ON u.id = r.udhetim_id
      ON CONFLICT (kerkesa_id) DO NOTHING
    )
    SELECT id FROM r`;
  if (rows.length === 1) return { status: 200, rezultati: "refuzuar", mesazhi: "Kerkesa u refuzua. Vendet nuk ndryshuan." };
  return arsyeja(kerkesaId, p.id);
}
