# RideShare · rideshare-mobile

Aplikacion per studentet qe udhetojne per ne Kolegjin AAB: shoferi poston udhetimin, udhetari kerkon vend dhe shoferi e pranon ose e refuzon. Next.js + Neon (PostgreSQL) + hyrje me GitHub.

- Kodi: `aplikacioni/`
- Raportet javore: `java-02.md` … `java-14.md` (ketu, ne rrenje)
- Demo publike: shih `java-14.md`

## Instalimi

Duhet Node.js 20 ose me i ri.

```
cd aplikacioni
npm ci
```

Krijo `aplikacioni/.env.local` (nuk ruhet ne Git) me keto variabla:

| Variabla | Per cfare |
|---|---|
| `DATABASE_URL` | lidhja me Neon (PostgreSQL) |
| `GITHUB_ID` | Client ID i aplikacionit OAuth ne GitHub |
| `GITHUB_SECRET` | Client secret i aplikacionit OAuth |
| `NEXTAUTH_URL` | adresa e aplikacionit, p.sh. `http://localhost:3000` |
| `NEXTAUTH_SECRET` | nje tekst i gjate i rastesishem per sesionin |

Tabelat krijohen ne Neon SQL Editor me `aplikacioni/schema.sql`, pastaj `schema-java05.sql`, `schema-java09.sql`, `schema-java10.sql`, `schema-java11.sql` dhe `schema-java12.sql` (te dhena fiktive).

## Testet

```
cd aplikacioni
npm test
```

Testet (`aplikacioni/tests/pranim.test.mjs`) provojne rregullat e pranimit pa databaze: pranimi i vlefshem, vendi i fundit i zene (409) dhe shoferi pa leje (403).

## Nisja

```
cd aplikacioni
npm run dev                         # zhvillim: http://localhost:3000
npm run build && npm run start      # versioni i ndertuar
```

GitHub Actions (`.github/workflows/kontrolli.yml`) nis `npm ci`, `npm test` dhe `npm run build` ne cdo push.
