# Katalog gier, kości kłamcy i hazard — plan wdrożenia

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** stół do gry z katalogiem gier (wybór gier w świecie) i dwie nowe gry ruch po ruchu: kości kłamcy i hazard.

**Architecture:** zasady każdej gry to czysty moduł (bez Foundry) w `scripts/games/`, zwracający nowy stan
`{ ok, state, secret, log, payouts?, house?, done? }` jak `rules.mjs`. `table.mjs` wywołuje je w kolejce MG
(OPS) i trzyma tajemnice (kości w kubkach) w `SECRETS`, rozsyłając je szyfrowane jak karty pokera.
`sheet.mjs` + `templates/table.hbs` dostają widok każdej gry.

**Tech Stack:** Foundry VTT v13–14 (ApplicationV2, Handlebars), node:test.

**Spec:** `docs/superpowers/specs/2026-12-03-katalog-gier-kosci-design.md`

## Global Constraints

- Stare stoły blackjack/holdem działają bez zmian (te same pola, operacje i stany).
- Gracz nie dostaje cudzych kości: tylko swoje, przez `deliver()` (ECDH → AES-GCM); MG widzi kości NPC.
- Teksty po angielsku w kodzie, polskie w `scripts/lang-pl.mjs`; każdy nowy klucz ma tłumaczenie.
- Tylko gry tradycyjne; żadnych nazw ani mechanik chronionych gier.
- Losowanie: `rand` z `table.mjs` (crypto).

## Review Focus

- Gracz odchodzi w trakcie partii kości kłamcy, gdy ma ruch → kolejka przechodzi dalej, partia trwa (test w Task 2).
- Licytacja niższa/równa poprzedniej albo jedynki na otwarcie → odmowa z powodem (test w Task 2).
- Odświeżenie u MG w trakcie kości kłamcy → nowa runda z tą samą liczbą kości, bez zwrotu wpisowego (test w Task 2: `liarsReroll`).
- Hazard przy banku z limitem: zakład, którego bank nie pokryje → odmowa (Task 4, w OPS).
- Gra wyłączona w świecie, a stół już ją ma → stół działa dalej (Task 1: `gamesFor` zawsze zawiera bieżącą grę).

---

### Task 1: Katalog gier i ustawienie „Gry w tym świecie”

**Files:** Create `scripts/catalog.mjs`; Modify `scripts/rules.mjs` (GAMES → z katalogu, model danych), `scripts/table.mjs` (rejestracja ustawienia), `scripts/games-galore.mjs` (okno wyboru gry), `scripts/sheet.mjs` (lista gier); Test `tests/catalog.test.mjs`.

**Interfaces — Produces:**
- `GAME_LIST: { id, label, kind: "cards"|"dice", fits }[]` — blackjack, holdem, liars, hazard.
- `gamesFor(enabled: string[]|null, current?: string): GAME_LIST[]` — null = wszystkie; bieżąca zawsze.
- Model danych: `game` choices = wszystkie id; nowe pola `ante:int(10,1)`, `dice:int(5,1,6)`, `wildOnes:Boolean(true)`.
- Ustawienie świata `games` (Array id, domyślnie wszystkie) + menu z polami do zaznaczenia.

- [ ] Test: `gamesFor(["liars"], "blackjack")` zwraca liars i blackjack; `gamesFor(null)` — 4 gry.
- [ ] Implementacja, `npm test` zielony, commit.

### Task 2: Zasady kości kłamcy (`scripts/games/liars.mjs`)

**Interfaces — Produces:** `liarsNewState()`, `liarsStart(st, { rand, ante })`, `liarsBid(st, secret, seatId, qty, face, { wild })`,
`liarsCall(st, secret, seatId, { wild })`, `liarsLeave(st, secret, seatId)`, `liarsReroll(st, { rand })`,
`liarsLegalBid(last, qty, face, { wild, opening })`, `LIARS_PLAYING = ["bidding"]`.
Stan: `{ game:"liars", phase:"waiting"|"bidding", match, round, seats:[{…, dice:n, out:bool, inMatch}], turn, bid:{seat,qty,face}|null, pot, starter }`; sekret `{ cups: { seatId: [1..6] } }`.

- [ ] Testy: licytacja rosnąca (więcej kości albo ta sama liczba i wyższe oczka), jedynki: przejście ceil(q/2), powrót 2q+1, zakaz jedynek na otwarcie; sprawdzenie liczy jedynki jako dzikie; przegrany traci kość i zaczyna; odpadnięcie przy 0 kości; ostatni zostaje → `done`, `payouts:[{actor, amount: pot - cut}]`, `house: cut`; `liarsLeave` gracza z ruchem przesuwa kolejkę; `liarsReroll` zachowuje liczby kości.
- [ ] Implementacja, testy zielone, commit.

### Task 3: Zasady hazardu (`scripts/games/hazard.mjs`)

**Interfaces — Produces:** `hazardNewState()`, `hazardBet(st, seatId, side:"with"|"against", amount)`, `hazardMain(st, seatId, main)`,
`hazardThrow(st, { rand })` → `{ ok, state, log, payouts?, house? }`, `hazardOutcome(main, chance, total, first)` → `"nick"|"out"|null|{chance}`.
Stan: `{ game:"hazard", phase:"betting"|"chance", caster, main, chance, bets:{seatId:{side,amount}}, last:[d1,d2], coup }`.

- [ ] Testy tabeli pierwszego rzutu (każda główna × 2, 3, 11, 12, główna), szansa → wygrana/przegrana, wypłaty 1:1 dla „za”/„przeciw”, rzucający przechodzi dalej po przegranej, zakłady czyszczone po rozstrzygnięciu.
- [ ] Implementacja, testy zielone, commit.

### Task 4: Kolejka MG, tajemnice i pieniądze dla nowych gier (`scripts/table.mjs`)

**Consumes:** Task 2–3. **Produces:** OPS `liarsStart`, `liarsBid {seat, qty, face}`, `liarsCall {seat}`, `hazardBet {seat, side, amount}`, `hazardMain {seat, main}`, `hazardThrow {seat}`.
- `tableState/inPlay/secretKey/voidHand/refundAll/unseat/cleanup/sit` obsługują `liars`, `hazard`; po odświeżeniu u MG kości kłamcy → `liarsReroll`, nie anulowanie.
- Wpisowe schodzi z kart postaci przy `liarsStart`; prowizja (`rake` %) → `bankAdd`.
- Kubki rozsyłane jak karty pokera (`sendHoles` uogólnione: `{ table, hand: "l:<match>:<round>", seat, cards: dice }`).

- [ ] Boot z atrapą (scratchpad ggboot) przechodzi; `npm test` zielony; commit.

### Task 5: Widok stołu i tłumaczenia (`scripts/sheet.mjs`, `templates/table.hbs`, `styles/games-galore.css`, `scripts/lang-pl.mjs`, `lang/*.json`)

- Kości kłamcy: kubki (swoje kości odkryte, cudze jako ukryte z liczbą kości), bieżąca licytacja, pola ilość/oczka + „Licytuj”, „Kłamiesz!”, „Nowa partia”; ustawienia stołu: wpisowe, kości, dzikie jedynki, prowizja.
- Hazard: rzucający, główna (przyciski 5–9), szansa, ostatni rzut, zakłady za/przeciw; ustawienia: stawki i bank.
- Wyniki na czacie (sprawdzenie, zwycięzca, rzut hazardu).
- [ ] Podgląd obu widoków (Playwright) wygląda czytelnie; skrypt kluczy: 0 brakujących tłumaczeń; commit.

### Task 6: README, changelog, wydanie 1.2.0
- [ ] README (katalog, zasady obu gier), changelog, wersja 1.2.0, push → wydanie, sprawdzenie module.zip.
