# GTW Card Stock portal

Ghana card stock monitoring for Zenith Bank Ghana branches, Forex Bureaux, Zenith HQ and GTW ops.
Talks to the app-server's `/cardstock/v1` API.

## Run

    cp .env.example .env.local   # point VITE_API_BASE_URL at your backend
    pnpm install
    pnpm dev                     # http://localhost:5180

## Check

    pnpm test && pnpm typecheck && pnpm build

## Deploy

Vercel project `gtw-cardstock-web`, production domain `cardstock.globaltravelwallet.com`.
Set `VITE_API_BASE_URL` per environment (it is baked in at build time).
