# RideShare — Java 13

## Çfarë ndërtova
Mata listen dhe detajet e udhetimit ne nje ekran telefoni 320 px me Lighthouse (pamja mobile) dhe me tastiere. Problemi i vezhguar: fusha "Shkruaj vendtakimin" ishte vetem 19 px e larte, lidhjet "Kthehu te lista", "Paneli im" dhe "Njoftimet" 20 px, dhe fokusi i tastieres ishte nje vije 1 px e erret (rgb(16,16,16)) mbi sfond te erret, pothuajse e padukshme. Lighthouse e shenoi edhe link-in-text-block: lidhjet ne tekst dalloheshin vetem me ngjyre. E rregullova me nje bllok CSS: fushat dhe butonat te pakten 44 px te larte me tekst 16 px, lidhjet te nenvizuara me zone prekjeje 44 px, dhe fokusi me kontur te verdhe 3 px (:focus-visible). Ndryshova edhe gjuhen e faqes ne lang="sq" dhe titullin ne "RideShare".

## Provat që bëra
### Prova 1: Butonat dhe fushat përdoren në telefon pa zmadhim.
Hapat: Hapa listen dhe detajet e udhetimit ne pamjen e telefonit 320 px (DevTools, Toggle device toolbar) dhe mata lartesine e cdo butoni, lidhjeje dhe fushe.
Pritshmeria: Cdo element qe preket me gisht eshte te pakten 44 px i larte, asnje buton nuk pritet jashte ekranit dhe fusha nuk e zmadhon faqen kur shkruaj.
Vezhgimi: Para: fusha 19 px, lidhjet 20 px. Pas: te gjitha 44 px ose me shume (fusha 272x44, "Konfirmo ne telefon" 171x44, "Kthehu te lista" 127x44). Fusha ka tekst 16 px, prandaj telefoni nuk zmadhon. Asnje element nuk del jashte 320 px. Kaloi.

### Prova 2: Fokusi i tastierës është i dukshëm.
Hapat: Ne detajet e udhetimit shtypa Tab disa here dhe shikova cdo element te fokusuar.
Pritshmeria: Elementi i fokusuar ka nje kontur te qarte qe dallohet mbi sfondin e erret.
Vezhgimi: Para: kontur 1 px rgb(16,16,16), pothuajse e padukshme te lidhjet. Pas: kontur e verdhe 3 px (rgb(255,209,102)) me hapesire 3 px, e dukshme ne lidhje, butona dhe fushe. Kaloi.

### Prova 3: Raporti krahason matjen para dhe pas ndryshimit.
Hapat: Lighthouse, pamja mobile, kategoria Accessibility, ne te njejtat dy faqe para dhe pas ndryshimit.
Pritshmeria: Rezultati i detajeve rritet dhe gabimi link-in-text-block zhduket; lista nuk perkeqesohet.
Vezhgimi: Detajet e udhetimit: 96 para, 100 pas (link-in-text-block u zhduk). Lista: 100 para, 100 pas. Elementet nen 44 px: 5 para (3 te detajet, 2 te lista), 0 pas. Kaloi.

## Ku gjendet puna
aplikacioni/src/app/globals.css
aplikacioni/src/app/layout.tsx

## Çfarë mbetet për përmirësim
Faqja ngarkon dy shkronja Geist qe nuk perdoren (trupi perdor system-ui). Hapi tjeter: t'i heq ato dhe te mas Performance ne versionin e ndertuar (npm run build), jo ne npm run dev.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)
Perdora Claude per matjet dhe per CSS-in. Provat me tastiere dhe ne pamjen e telefonit i bera vete.
