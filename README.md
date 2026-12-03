# Games Galore

![Games Galore](assets/media/cover.png)

Gry karciane przy stole w Foundry VTT — w **każdym systemie gry**. Blackjack z automatycznym krupierem i Texas
Hold'em (no limit) jako aktor „Stół do gry” z tokenem na mapie. Gracze siadają, obstawiają i grają w oknie stołu;
ruchy wykonuje przeglądarka MG.

*Card games at the table for Foundry VTT, in any game system: blackjack with an automatic dealer and no-limit Texas
Hold'em, as a “Gaming table” actor with a token on the map.*

## Instalacja

W Foundry: **Dodatki → Zainstaluj moduł → Adres manifestu**:

```
https://github.com/V-Cancrosa/Games-Galore/releases/latest/download/module.json
```

## Jak zacząć

1. W zakładce **Aktorzy** kliknij **Stół do gry** i wybierz grę.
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
