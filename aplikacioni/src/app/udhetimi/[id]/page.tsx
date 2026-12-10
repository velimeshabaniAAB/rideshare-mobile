import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";
import Vendtakimi from "@/components/Vendtakimi";
import RuajTePreferuar from "@/components/RuajTePreferuar";
import GjendjaLive from "@/components/GjendjaLive";
import { eshteRuajtur } from "@/lib/tePreferuarat";
import { lexoGjendjen } from "@/lib/kerkesat";

export const dynamic = "force-dynamic";

export default async function Detajet({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ gabim?: string }> }) {
  const { id } = await params;
  const { gabim } = await searchParams;
  // Java 13: tri leximet nisen paralelisht, dhe gjendja e pare vjen bashke me faqen.
  // Keshtu butonat poshte saj nuk levizin kur komponenti ngarkohet (CLS).
  const [u, g, r] = await Promise.allSettled([gjejUdhetimin(id), lexoGjendjen(id), eshteRuajtur(id)]);
  if (u.status === "rejected") {
    return (
      <main>
        <h1>RideShare</h1>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <Link href="/">← Kthehu te lista</Link>
      </main>
    );
  }
  const udhetim = u.value;
  if (!udhetim) notFound();
  const gjendja = g.status === "fulfilled" ? g.value : null; // perndryshe komponenti e lexon vete
  const ruajtur = r.status === "fulfilled" ? r.value : false; // tabela mungon: detajet hapen prape

  return (
    <main>
      <Link href="/">← Kthehu te lista</Link>
      <h1>{udhetim.nisja} – {udhetim.destinacioni}</h1>
      <p>Ora: {udhetim.ora}</p>
      <p>Vendtakimi: {udhetim.vendtakimi}</p>
      <GjendjaLive id={id} fillimi={gjendja} />
      <RuajTePreferuar id={id} fillimisht={ruajtur} simuloGabim={gabim === "1"} />
      <Vendtakimi />
    </main>
  );
}