// Java 14: testet e pranimit. Nisen me: node --test tests/pranim.test.mjs  (ose npm test)
// Te dhenat jane fiktive: udhetimi U7 Gjilan → AAB, udhetarja Arta, kerkesat K1 dhe K2.
import test from "node:test";
import assert from "node:assert/strict";
import { pranoNeGjendje } from "../src/lib/pranimi.mjs";

const DRITONI = "dritoni-demo";
const BENI = "beni-demo";

// U7 me 1 vend te lire (Dritoni), U9 i Benit. K1 = Besa, K2 = Arta, te dyja ne pritje per U7.
function gjendjaFillestare() {
  return {
    udhetimet: [
      { id: "U7", shoferId: DRITONI, vende: 1 },
      { id: "U9", shoferId: BENI, vende: 2 },
    ],
    kerkesat: [
      { id: 1, udhetimId: "U7", statusi: "ne_pritje" },
      { id: 2, udhetimId: "U7", statusi: "ne_pritje" },
    ],
  };
}
const vendet = (g, id) => g.udhetimet.find((u) => u.id === id).vende;
const statusi = (g, id) => g.kerkesat.find((k) => k.id === id).statusi;

test("Rasti 1: pranimi i vlefshem konsumon nje vend", () => {
  const r = pranoNeGjendje(gjendjaFillestare(), DRITONI, 2);
  assert.equal(r.status, 200);
  // Rilexo gjendjen e re:
  assert.equal(statusi(r.gjendja, 2), "pranuar");
  assert.equal(vendet(r.gjendja, "U7"), 0);
});

test("Rasti 2: vendi i fundit eshte zene, K2 mbetet ne pritje", () => {
  const pasK1 = pranoNeGjendje(gjendjaFillestare(), DRITONI, 1).gjendja;
  assert.equal(vendet(pasK1, "U7"), 0);
  const r = pranoNeGjendje(pasK1, DRITONI, 2);
  assert.equal(r.status, 409);
  assert.equal(r.rezultati, "plot");
  assert.equal(statusi(r.gjendja, 2), "ne_pritje");
  assert.equal(vendet(r.gjendja, "U7"), 0);
});

test("Rasti 3: shoferi tjeter (Beni) nuk ka leje", () => {
  const r = pranoNeGjendje(gjendjaFillestare(), BENI, 2);
  assert.equal(r.status, 403);
  assert.equal(statusi(r.gjendja, 2), "ne_pritje");
  assert.equal(vendet(r.gjendja, "U7"), 1);
});

test("Shtese: pranimi i perseritur nuk e ul vendin dy here", () => {
  const pas = pranoNeGjendje(gjendjaFillestare(), DRITONI, 2).gjendja;
  const r = pranoNeGjendje(pas, DRITONI, 2);
  assert.equal(r.status, 409);
  assert.equal(r.rezultati, "tashme");
  assert.equal(vendet(r.gjendja, "U7"), 0);
});

test("Shtese: pa sesion 401, ID e pavlefshme 400, pa ndryshim", () => {
  const g = gjendjaFillestare();
  assert.equal(pranoNeGjendje(g, null, 2).status, 401);
  for (const keq of ["abc", -1, 1.5, "1 OR 1=1", 0]) {
    const r = pranoNeGjendje(g, DRITONI, keq);
    assert.equal(r.status, 400, `ID ${JSON.stringify(keq)}`);
    assert.equal(vendet(r.gjendja, "U7"), 1);
  }
});
