import { dergoKerkese, lexoGjendjen, pranoKerkesen, refuzoKerkesen } from "@/lib/kerkesat";

export const dynamic = "force-dynamic";
// Pergjigjja eshte personale: mos e ruaj per nje sesion tjeter.
const pa_cache = { "Cache-Control": "private, no-store" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const gjendja = await lexoGjendjen(id);
    if (!gjendja) return Response.json({ error: "Udhetimi nuk u gjet" }, { status: 404, headers: pa_cache });
    return Response.json(gjendja, { headers: pa_cache });
  } catch {
    return Response.json({ error: "Databaza nuk u pergjigj" }, { status: 503, headers: pa_cache });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Lexo trupin me kujdes: JSON i prishur eshte gabim validimi, jo gabim serveri.
  let trupi: { veprimi?: unknown; kerkesaId?: unknown };
  try {
    trupi = await req.json();
  } catch {
    return Response.json({ rezultati: "hyrje", mesazhi: "Trupi i kerkeses nuk eshte JSON i vlefshem." }, { status: 400, headers: pa_cache });
  }
  // Pranojme vetem veprimin dhe ID-ne. Role, ownerId ose vende nga klienti injorohen.
  const { veprimi, kerkesaId } = trupi ?? {};
  if (veprimi !== "kerko" && veprimi !== "prano" && veprimi !== "refuzo") {
    return Response.json({ rezultati: "hyrje", mesazhi: "Veprimi duhet te jete kerko, prano ose refuzo." }, { status: 400, headers: pa_cache });
  }
  try {
    const p = veprimi === "prano" ? await pranoKerkesen(kerkesaId)
      : veprimi === "refuzo" ? await refuzoKerkesen(kerkesaId)
      : await dergoKerkese(id);
    return Response.json({ rezultati: p.rezultati, mesazhi: p.mesazhi }, { status: p.status, headers: pa_cache });
  } catch {
    // Gabimi i databazes nuk eshte kurre sukses; asgje nuk raportohet si e ruajtur.
    return Response.json({ rezultati: "gabim", mesazhi: "Databaza nuk u pergjigj. Asgje nuk u ruajt; provo perseri." }, { status: 503, headers: pa_cache });
  }
}
