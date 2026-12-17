# RideShare — Java 14

## Çfarë ndërtova
Ndryshimi nga Java 13: shtova teste automatike per pranimin, nje kontroll ne GitHub Actions dhe e publikova aplikacionin ne Vercel. Rregullat e pranimit (sesioni → ID → kerkesa → pronari → statusi → vendet) i nxora ne aplikacioni/src/lib/pranimi.mjs. Serveri (src/lib/kerkesat.ts) i perdor per pergjigjet 401/400/403/404/409, kurse testet i provojne pa databaze me te dhena fiktive. Pse: deri tani pranimin e provoja vetem me dore ne shfletues; tani nje gabim ne numrin e vendeve kapet para publikimit. Shtova edhe skriptin "test" ne package.json, udhezimet ne README dhe hyrjen me GitHub ne Vercel me nje aplikacion OAuth te vecante.

## Prova 1 — Testet dhe ndërtimi
Skedari: aplikacioni/tests/pranim.test.mjs (node:test dhe node:assert/strict). Komanda: cd aplikacioni dhe npm test (= node --test tests/pranim.test.mjs). Commit-i i testuar: f5674cb. Rezultati: 5 teste, 5 kaluan, 0 deshtuan. npm run build: kaloi (te gjitha faqet u ndertuan).

Udhetimi fiktiv U7 Gjilan → AAB i Dritonit, U9 i Benit; kerkesat K1 dhe K2 per U7.

| Rasti | Gjendja dhe veprimi | Pritshmëria | Rezultati real pas rileximit | Niveli i provës |
|---|---|---|---|---|
| Pranimi i vlefshëm | U7 ka 1 vend, K2 e Artes ne pritje. Dritoni pranon K2 nje here. | 200, K2 pranuar, 0 vende | 200, statusi i K2 "pranuar", vendet 0 | Test automatik (funksioni lokal) + prova ne telefon ne Vercel |
| Vendi i fundit është zënë | K1 dhe K2 ne pritje, 1 vend. Dritoni pranon K1, pastaj provon K2. | 409, K2 ne pritje, 0 vende | 409 "plot", K2 "ne_pritje", vendet 0 | Test automatik (funksioni lokal) |
| Shoferi tjetër nuk ka leje | U7 i Dritonit, U9 i Benit. Beni provon te pranoje K2. | 403, K2 ne pritje, 1 vend | 403 "ndaluar", K2 "ne_pritje", vendet 1 | Test automatik (funksioni lokal) |

Dy teste shtese: pranimi i perseritur kthen 409 dhe vendet mbeten 0; pa sesion kthen 401 dhe ID-te e pavlefshme ("abc", -1, 1.5, "1 OR 1=1", 0) kthejne 400 pa ndryshuar vendet.

Gabimi i perkohshem: ne funksionin lokal te llogaritjes e lashe numrin e vendeve te pandryshuar (vende: u.vende ne vend te u.vende - 1). Testi "Rasti 1: pranimi i vlefshem konsumon nje vend" deshtoi: pritej 0, doli 1. Deshtuan edhe Rasti 2 dhe testi i perseritjes (pritej 0, doli 1). E riktheva kodin; rikontrolli dha 5/5. Testin nuk e ndryshova.

Kontrolli para publikimit: automatik me GitHub Actions (.github/workflows/kontrolli.yml): npm ci, npm test dhe npm run build ne cdo push. Run-i per f5674cb: https://github.com/velimeshabaniAAB/rideshare-mobile/actions/runs/50101073489 (sukses). Run-i per f1b1672: https://github.com/velimeshabaniAAB/rideshare-mobile/actions/runs/50107888257 (sukses).

## Prova 2 — Demonstrimi publik
Adresa publike: https://rideshare-mobile-c51c.vercel.app. Root Directory ne Vercel: aplikacioni. Commit-i i publikuar: f1b1672, i njejti qe kaloi GitHub Actions. Faqja hapet nga nje dritare private pa hyrje ne llogari.

Variablat private jane vetem ne Vercel (Production), jo ne Git: DATABASE_URL (dhe variablat e Neon), GITHUB_ID, GITHUB_SECRET, NEXTAUTH_URL, NEXTAUTH_SECRET. .env dhe .env.local nuk jane ne repository.

Prova ne telefon me dy sesione: udhetimi fiktiv 12 (Pejë – AAB) me 1 vend. Ne telefon hyra si udhetare (llogaria e dyte GitHub, roli udhetar) dhe dergova "Kerko nje vend": doli "Kerkesa u dergua · Ne pritje". Ne kompjuter hyra si shofer (velimeshabaniAAB, roli shofer), hapa /udhetimi/12 dhe pranova kerkesen. Pas rifreskimit te dy pamjet treguan te njejten gje: telefoni "U pranua · Vendi u konfirmua" dhe 0 vende, kompjuteri "U pranua" dhe 0 vende. Kaloi.

## Prova 3 — Udhëzimet në README
README ne rrenjen e repository-t tregon: instalimin (cd aplikacioni, npm ci), variablat qe duhen ne .env.local (vetem emrat), skemat SQL per Neon, testet (npm test) dhe nisjen (npm run dev; npm run build dhe npm run start), si dhe kontrollin ne GitHub Actions. I ndoqa hapat ne nje kopje te paster: npm ci, npm test (5/5) dhe npm run build kaluan.

## Kufizimet dhe hapi i ardhshëm
Testet provojne rregullat ne nje funksion lokal, jo komanden SQL atomike ne Neon; garen per vendin e fundit e provova me dore ne Javen 12. Hyrja ne Vercel deshtoi ne fillim, sepse GITHUB_ID kishte nje Enter ne fund (%0A) dhe GITHUB_SECRET nuk perputhej; tani kodi i heq hapesirat dhe secret-i u krijua serish. Repository eshte i lidhur me dy projekte Vercel (rideshare-mobile dhe rideshare-mobile-c51c); demo eshte c51c. Hapi tjeter: nje test i izoluar me PostgreSQL dhe te dhena fiktive per pranimin atomik, dhe heqja e projektit te dyte ne Vercel.

## Përdorimi i AI
Perdora Claude si ndihme per testet, kontrollin ne GitHub Actions dhe publikimin ne Vercel. Proven ne telefon me dy sesione e bera vete.
