# RideShare — Java 13

## Çfarë ndërtova
Faqja: detajet e udhetimit, /udhetimi/[id]. Problemi i vezhguar: gjate ngarkimit butonat "Ruaj udhetimin te te preferuarat" dhe "Perdor vendndodhjen time" levizin. Lighthouse mati CLS rreth 0.013 dhe elementi qe levizte ishte i gjithe main ("← Kthehu te lista / Prishtinë – AAB ..."). Gjeta tre shkaqe te te njejtit problem: (1) main ishte i qendrezuar vertikalisht (body flex + margin: auto), prandaj sa here zgjatej faqja, e gjithe permbajtja zhvendosej; (2) komponenti GjendjaLive shfaqte fillimisht vetem "Po lexojme gjendjen…" dhe pastaj e zevendesonte me disa rreshta; (3) ora "ne 3:12:43 PM" shtohej me vone dhe e kalonte rreshtin ne dy rreshta.

Ndryshimi i vetem: stabilizova pamjen e detajeve. main tani eshte i lidhur ne krye (margin: 0 auto), gjendja e pare e kerkeses dhe e vendeve vjen bashke me faqen nga serveri (tri leximet nisen paralelisht me Promise.allSettled, qe faqja te mos ngadalesohet), dhe ora ka rreshtin e vet qe ne fillim. Leximi automatik cdo 5 sekonda dhe pranimi ne server nuk ndryshuan.

Ne nje commit te vecante, para matjeve, rregullova edhe perdorimin ne telefon: fushat dhe butonat te pakten 44 px, lidhjet te nenvizuara dhe fokusi i tastieres me kontur te verdhe 3 px.

Kushtet e matjes (te njejta per te dy variantet): npm run build dhe npm run start, adresa http://localhost:3013/udhetimi/1 (nje kopje lokale me te dhena fiktive, pa Neon), Lighthouse 12 nga linja e komandes, Navigation · Mobile · Performance, throttling DevTools (CPU 4x, rrjet mobile), Chromium pa cache dhe pa hyrje ne llogari. Commit-i para: fcb4b3e. Commit-i pas: 335712f. Raportet: matjet/java13-para-detajet.html dhe matjet/java13-pas-detajet.html.

## Provat që bëra
### Prova 1: Butonat dhe fushat përdoren në telefon pa zmadhim.
Hapat: Hapa listen dhe detajet ne pamjen e telefonit 320 px (DevTools, Toggle device toolbar) dhe mata lartesine e cdo butoni, lidhjeje dhe fushe.
Pritshmeria: Cdo element qe preket me gisht eshte te pakten 44 px i larte dhe fusha nuk e zmadhon faqen kur shkruaj.
Vezhgimi: Para: fusha "Shkruaj vendtakimin" 19 px, lidhjet "Kthehu te lista", "Paneli im" dhe "Njoftimet" 20 px. Pas: te gjitha 44 px ose me shume. Fusha ka tekst 16 px, prandaj telefoni nuk zmadhon. Lighthouse Accessibility te detajet u rrit nga 96 ne 100 (link-in-text-block u zhduk). Kaloi.

### Prova 2: Fokusi i tastierës është i dukshëm.
Hapat: Ne detajet e udhetimit shtypa Tab disa here dhe shikova cdo element te fokusuar.
Pritshmeria: Elementi i fokusuar ka nje kontur te qarte mbi sfondin e erret.
Vezhgimi: Para: kontur 1 px rgb(16,16,16), pothuajse e padukshme te lidhjet. Pas: kontur e verdhe 3 px, e dukshme ne lidhje, butona dhe fushe. Kaloi.

### Prova 3: Raporti krahason matjen para dhe pas ndryshimit.
Hapat: Tri auditime Lighthouse para (fcb4b3e) dhe tri pas (335712f) ne /udhetimi/1, me te njejtat kushte; per secilin variant mora medianen.

| Detajet /udhetimi/1 | Matja 1 | Matja 2 | Matja 3 | Mediana |
|---|---|---|---|---|
| Para · CLS | 0.013 | 0.013 | 0.014 | 0.013 |
| Pas · CLS | 0 | 0 | 0 | 0 |
| Para · LCP | 1.4 s | 1.4 s | 1.4 s | 1.4 s |
| Pas · LCP | 1.4 s | 1.3 s | 1.4 s | 1.4 s |
| Para · Performance | 96 | 94 | 96 | 96 |
| Pas · Performance | 96 | 97 | 97 | 97 |

Kontroll regresioni te lista /: LCP 1.3 s dhe CLS 0 ne te gjitha matjet para dhe pas.

Ndryshimi i metrikes: mediana e CLS te detajet ra nga 0.013 ne 0, kurse LCP mbeti 1.4 s, pra stabilizimi nuk e ngadalesoi faqen. Luhatjet: LCP ndryshoi vetem 0.1 s dhe Performance 94–97 midis matjeve, gje qe vjen nga ngarkesa e kompjuterit gjate auditimit. Nje perpjekje e pare (vetem gjendja nga serveri, me lexime njera pas tjetres) e la CLS ne 0.013 dhe e rriti LCP ne 1.7 s, prandaj e zevendesova me versionin paralel.

Prova e rezervimit pas ndryshimit: udhetimi fiktiv 12 (Pejë – AAB) me 1 vend. Udhetari (Incognito) hapi listen dhe detajet dhe dergoi kerkesen 5; shoferi pronar e pranoi dhe rifreskova te dy pamjet. Te dy pane "U pranua" dhe vendet 0. Pranimi i perseritur i kerkeses 5 ktheu 409 "Kerkesa eshte pranuar tashme" dhe vendet mbeten 0. Kur udhetari provoi ta pranonte vete kerkesen, mori 403; ai sheh vetem kerkesen e vet, jo listen e shoferit. Njoftimi "Shoferi e pranoi kerkesen tende per Pejë – AAB" doli te /njoftimet. Kaloi. Udhetari pa per nje cast "U pranua" me 1 vend, sepse e lexoi gjendjen ne momentin e pranimit; pas leximit te radhes doli 0. Nuk e testova: listen e filtruar, sepse aplikacioni nuk ka filter, dhe nje llogari te trete.

## Ku gjendet puna
aplikacioni/src/app/globals.css
aplikacioni/src/app/udhetimi/[id]/page.tsx
aplikacioni/src/components/GjendjaLive.tsx
aplikacioni/src/app/layout.tsx
matjet/java13-para-detajet.html
matjet/java13-pas-detajet.html

## Çfarë mbetet për përmirësim
Matjet jane lokale me te dhena fiktive. Faqja ngarkon edhe dy shkronja Geist qe nuk perdoren (trupi perdor system-ui). Hapi tjeter: t'i heq ato dhe te mas LCP te lista ne nje telefon real.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)
Perdora Claude si ndihme per matjet dhe per kodin. Proven e rezervimit i bera vete.
