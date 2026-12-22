# Games Galore

![Games Galore](assets/media/cover.png)

> **EN:** Draw up a chair, friend. There are fortunes to be won, secrets to be wagered and lies to be called before the last candle burns out. Whether the stakes are gold, caps or a handful of chips, the table is yours until the final throw.
>
> **PL:** Przysuń krzesło, przyjacielu. Nim ostatnia świeca zgaśnie, fortuny zmienią właścicieli, sekrety trafią do puli, a kłamstwa wyjdą na jaw. Czy stawką jest złoto, kapsle czy garść żetonów — stół należy do ciebie aż do ostatniego rzutu.

Gry przy stole w Foundry VTT — w **każdym systemie gry**, rozgrywane naprawdę, ruch po ruchu. Aktor „Stół do gry”
z tokenem na mapie: gracze siadają, obstawiają i grają w oknie stołu, a grę prowadzi przeglądarka MG. MG wybiera,
które gry istnieją w jego świecie.

*Games at the table for Foundry VTT, in any game system, played move by move: liar's dice, hazard, blackjack and
Texas Hold'em on a “Gaming table” actor with a token on the map. The GM picks the games that exist in their world.*

## Gry

| Gra | Rodzaj | Pasuje do |
|---|---|---|
| **Kości kłamcy** | kości | wszędzie: karczma, port, Pustkowia |
| **Hazard** | kości | fantasy i światy historyczne, spelunki |
| **Blackjack** | karty | kasyna: współczesność, postapokalipsa, cyberpunk, sci-fi |
| **Texas Hold'em** | karty | kasyna i sale karciane: współczesność, Dziki Zachód, cyberpunk, sci-fi |

Które z nich istnieją w Twoim świecie, ustawiasz w **Ustawienia → Games Galore → Gry w tym świecie**. Stół, który już
gra w odznaczoną grę, gra w nią dalej. Tylko gry tradycyjne — bez gier chronionych prawem z konkretnych światów.

### Kości kłamcy

Każdy ma kości w zakrytym kubku i widzi tylko swoje (MG widzi kości NPC). Gracze kolejno licytują „co najmniej N kości
z X oczkami na całym stole” — każda licytacja wyżej od poprzedniej — albo wołają **„Kłamiesz!”**. Kubki idą w górę:
kto się pomylił, traci kość. Ostatni z kośćmi bierze pulę z wpisowego (minus prowizja domu, jeśli ustawiona).
Dzikie jedynki (do wyłączenia): przejście na jedynki — co najmniej połowa kości, powrót — dwa razy tyle plus jedna,
rundy nie zaczyna się od jedynek. Gdy MG odświeży stronę w trakcie partii, wszyscy rzucają od nowa — partia trwa.

### Hazard

Rzucający wybiera główną (5–9), wszyscy stawiają **za** nim albo **przeciw**. Pierwszy rzut: główna wygrywa; 2 lub 3
przegrywa; 11 wygrywa przy 7; 12 wygrywa przy 6 i 8 (inaczej przegrywa); inna liczba to **szansa** — rzucający rzuca
dalej, aż wypadnie szansa (wygrana) albo główna (przegrana). Wypłaty 1:1 z banku stołu. Przegrany rzucający oddaje
kości następnemu.

## Instalacja

W Foundry: **Dodatki → Zainstaluj moduł → Adres manifestu**:

```
https://github.com/V-Cancrosa/Games-Galore/releases/latest/download/module.json
```

## Jak zacząć

1. W zakładce **Aktorzy** kliknij **Stół do gry** i wybierz grę (widać tylko gry włączone w świecie).
2. Na karcie stołu (widok MG) ustaw stawki, krupiera i bank kasyna.
3. Przeciągnij stół na mapę. Gracze otwierają go, klikając token; siadają, gdy token ich postaci stoi obok stołu
   (można to wyłączyć w ustawieniach).
4. NPC sadzasz w widoku stołu (zaznacz ich tokeny).

## Czym się gra

Ustawienie **Stoły do gry: czym grają gracze** — domyślnie **Automatycznie**:

| System | Gra się |
|---|---|
| D&D 5e, Pathfinder 1e | sztukami złota (`system.currency.gp`) |
| Pathfinder 2e | sztukami złota (monety to przedmioty — wypłaty i wpłaty przez funkcje systemu) |
| Shadowrun 5e | nuyenami (`system.nuyen`) |
| Warhammer Fantasy 4e | mosiężnymi pensami (monety to przedmioty — po wypłacie liczone na nowo: korony, szylingi, pensy) |
| Imperium Maledictum (Warhammer 40k) | solarami (`system.solars`) |
| Fallout 2d20 | kapslami (`system.currency.caps`) |
| Fallout: Equestria | kapslami (`system.caps`) |
| Call of Cthulhu, Delta Green, City of Mist, Wrath & Glory i inne | żetonami kasyna |

W Call of Cthulhu pieniądze wynikają z Majętności, w Wrath & Glory to poziom zamożności, a Delta Green i City of
Mist nie liczą gotówki — dlatego tam grają żetony. Inne wybory:

- **Żetony kasyna** — zawsze żetony; MG ustawia je postaciom w **kasie** na karcie stołu.
- **Własne pole** — dowolne liczbowe pole postaci (np. `system.wealth`) i własna nazwa.

## Tajemnice

But z kartami, zakryta karta krupiera i karty graczy w pokerze są tylko w pamięci przeglądarki MG. Gracz dostaje
swoje karty zaszyfrowane (ECDH P-256 → AES-GCM) — nikt inny ich nie podejrzy, nawet MG (MG widzi tylko karty NPC).
Gdy MG odświeży stronę w trakcie rozdania, rozdanie przepada, a stawki wracają do graczy.

## Fallout: Equestria

Stół był wcześniej częścią systemu Fallout: Equestria. Od wersji systemu **0.93.0** stoły przechodzą do modułu same:
ta sama nazwa, ustawienia, właściciele i tokeny na scenach. W Fallout: Equestria stół ma wygląd PipBucka, a talia —
damy-księżniczki (Celestia, Luna, Cadance, Nightmare Moon), jak w podręczniku.

## Licencja

MIT
