# RideShare — Java 12 · Validimi dhe siguria mobile

## Çfarë ndërtova
E bera pranimin e Javes 10 te sigurt ne server. Rruga eshte: sesioni → ID → kerkesa → pronari → ndryshimi. Serveri e merr perdoruesin nga sesioni dhe pronarin nga udhetimi; role, ownerId ose vende te derguara nga klienti injorohen. ID e kerkeses duhet te jete numer i plote pozitiv, perndryshe kthehet 400 para cdo ndryshimi. Pa sesion kthehet 401, kur nuk je pronar 403, kur kerkesa nuk ekziston 404, kur eshte pranuar tashme ose nuk ka vende 409. Statusi, vendet dhe njoftimi ndryshojne ne nje komande te vetme atomike (CTE me FOR UPDATE ne Neon), prandaj ose ruhen te gjitha ose asnjera. "Asnje rresht i ndryshuar" dhe gabimi i databazes nuk raportohen kurre si sukses.

## Përgatitja
Projekti eshte i njejti nga Java 10 dhe 11. Shoferi (velimeshabaniAAB) ishte ne dritaren normale dhe udhetari ne Incognito me llogarine e dyte GitHub. Me schema-java12.sql pastrova udhetimet 10 dhe 12: udhetimi 10 me 2 vende per Rastin 1, udhetimi 12 me 1 vend per Rastin 3. Per Rastin 3 shtova nje udhetare fiktive (Besa, 900000001) me kerkese ne pritje; kerkesen e dyte e dergoi udhetari real nga aplikacioni. Provat i bera me tests/java12-provat.js ne Console te shfletuesit.

## Provat që bëra
### Rasti 1 · Pranimi i vlefshëm
- ID e udhëtimit dhe kërkesës, vendet para/pas: Udhetimi 10, kerkesa 3. Vendet para: 2, pas: 1.
- Veprimi, përgjigjja reale dhe gjendja e ruajtur: Nga Console e shoferit thirra thirr(10, { veprimi: "prano", kerkesaId: 3 }). Pergjigjja: 200 "Kerkesa u pranua. Vende te lira tani: 1." Ne Neon kerkesa u be pranuar dhe vende = 1.
- Çfarë pa udhëtari pas rileximit: Pa "U pranua · Vendi u konfirmua" dhe 1 vend, pa Refresh manual.
- Përsëritja me të njëjtën ID dhe numri i vendeve: Thirra perseri te njejten komande me kerkesaId 3. Pergjigjja: 409 "Kerkesa eshte pranuar tashme. Vendet nuk ndryshuan." Vendet mbeten 1.

### Rasti 2 · Serveri refuzon veprimin e palejuar
- Si e thirre veprimin nga sesioni i udhëtarit në projektin tënd: Ne dritaren Incognito te udhetarit, ne Console, thirra thirr(10, { veprimi: "prano", kerkesaId: 3 }) kur kerkesa 3 ishte ende ne pritje.
- Kodi/mesazhi real, statusi dhe vendet e pandryshuara: 403 "Vetem shoferi i ketij udhetimi mund t'i pergjigjet kerkeses." Kerkesa mbeti ne pritje dhe vendet mbeten 2.
- Prova pa sesion dhe me ID të pavlefshme; çfarë ndryshove: Pa sesion (credentials: "omit") mora 401 "Hyr me GitHub...". Me kerkesaId "abc" mora 400 "ID e kerkeses nuk eshte e vlefshme...". Asgje nuk ndryshoi ne Neon. Para Javes 12 ID "abc" jepte gabim databaze dhe udhetari merrte 200; tani validimi dhe pronari kontrollohen ne server para ndryshimit.

### Rasti 3 · Vendi i fundit, vetëm një fitues
- Udhëtim i ri me 1 vend dhe dy ID kërkesash në pritje: Udhetimi 12 (Pejë – AAB) me 1 vend. Kerkesa 2 (Besa, fiktive) dhe kerkesa 4 (udhetari real), te dyja ne pritje.
- Si nise dy thirrje pa pritur përfundimin e së parës dhe ku verifikove mbivendosjen: Nga Console e shoferit me await gara(2, 4), qe i nis te dyja me Promise.all pa pritur te paren. Ne DevTools → Network te dy kerkesat POST u nisen ne te njejten kohe.
- Dy përgjigjet reale, kërkesat e pranuara dhe vendet e ruajtura: Kerkesa 2 mori 200 "Kerkesa u pranua. Vende te lira tani: 0.", kerkesa 4 mori 409 "Nuk ka me vende te lira. Kerkesa mbetet ne pritje." Ne Neon: kerkesa 2 pranuar, kerkesa 4 ne pritje, vende = 0. Ne proven e pare te dy thirrjet moren 403, sepse serveri nuk e njohu thirresin si pronar te udhetimit 12; pasi e rregullova, gara dha vetem nje fitues.
- Çfarë panë të dy udhëtarët pas rileximit; prova me rend të kundërt: Udhetari real pa kerkesen e vet ne pritje dhe 0 vende; Besa eshte fiktive dhe statusin e saj e pashe ne Neon. Pastaj e rikthova udhetimin 12 ne 1 vend dhe nisa await gara(4, 2): kerkesa 4 mori 409 "Nuk ka me vende te lira", kerkesa 2 mori 200. Fitoi perseri kerkesa 2, por numri i pranimeve mbeti 1 dhe vendet 0.

## Ku gjendet puna
aplikacioni/src/lib/kerkesat.ts
aplikacioni/src/app/api/gjendja/[id]/route.ts
aplikacioni/src/components/GjendjaLive.tsx
aplikacioni/tests/java12-provat.js
aplikacioni/schema-java12.sql

## Prova me kolegun
Proven e bera me dy llogari GitHub ne dy dritare te ndara: njera si shofer dhe tjetra si udhetar.

## Kufizimi dhe përmirësimi
Mbrojtja e vendit te fundit varet nga komanda atomike ne PostgreSQL; nuk ka ende teste automatike qe nisen me npm. Hapi tjeter: nje test automatik per garen dhe nje kufizim ne databaze qe ndalon me shume pranime se vende.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)
Perdora Claude per kodin e validimit dhe te pranimit atomik. Provat me dy dritare dhe ne Neon i bera vete.

## Pas dorëzimit të parë
Kontrolli automatik dha 2/2 per versionin 9e562ce: raporti java-12.md dhe package.json u gjeten. Nuk kishte gabime per te korrigjuar. Kontrolli nuk e provon sigurine ose garen per vendin e fundit; keto i tregoj ne klase me provat e raportuara: 200 dhe 409 te pranimi, 403, 400 dhe 401 te refuzimet, dhe gara me vetem nje fitues dhe 0 vende.
