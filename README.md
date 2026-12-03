# Games Galore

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

Ustawienie **Stoły do gry: czym grają gracze**:

| Wybór | Co się dzieje |
|---|---|
| Automatycznie (domyślnie) | Fallout: Equestria — kapsle, D&D 5e — sztuki złota, inne systemy — żetony kasyna |
| Żetony kasyna | zawsze żetony; MG ustawia je postaciom w **kasie** na karcie stołu |
| Własne pole | dowolne liczbowe pole postaci (np. `system.currency.gp`) i własna nazwa |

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
