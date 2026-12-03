// Java 12: provat e serverit. Ngjite ne Console te shfletuesit (F12) ne localhost:3000.
// Serveri e merr perdoruesin nga sesioni i asaj dritareje; ne nuk dergojme role, ownerId apo vende.

// Thirr API-ne dhe kthe kodin HTTP + mesazhin e serverit.
globalThis.thirr = async (udhetimId, trupi, opsione = {}) => {
  const r = await fetch(`/api/gjendja/${udhetimId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(trupi),
    ...opsione,
  });
  return { status: r.status, ...(await r.json()) };
};

// Rasti 1 (dritarja e shoferit): prano dy here te njejten kerkese.
//   await thirr(10, { veprimi: "prano", kerkesaId: K1 })   // 200, 1 vend
//   await thirr(10, { veprimi: "prano", kerkesaId: K1 })   // 409, vendet nuk ndryshojne
//
// Rasti 2:
//   Incognito (udhetari):  await thirr(10, { veprimi: "prano", kerkesaId: K1 })        // 403
//   ID e pavlefshme:       await thirr(10, { veprimi: "prano", kerkesaId: "abc" })     // 400
//   Pa sesion:             await thirr(10, { veprimi: "prano", kerkesaId: K1 }, { credentials: "omit" }) // 401
//
// Rasti 3 (dritarja e shoferit): dy pranime njekohesisht, pa pritur te parin.
globalThis.gara = (a, b) =>
  Promise.all([
    thirr(12, { veprimi: "prano", kerkesaId: a }),
    thirr(12, { veprimi: "prano", kerkesaId: b }),
  ]).then((p) => { console.table(p); return p; });
//   await gara(KA, KB)   // vetem njera 200; tjetra 409 "Nuk ka me vende te lira"
//   await gara(KB, KA)   // rendi i kundert (pasi rikthen udhetimin 12 ne Neon)
