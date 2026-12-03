# Games Galore — katalog gier, kości kłamcy i hazard

## Po co

Games Galore ma być zbiorem gier, w które postacie **naprawdę grają w Foundry, ruch po ruchu** — nie jednym kasynem.
MG wybiera gry pasujące do jego świata: gry z prawdziwego świata, jeśli chce ich użyć, i gry, które występują w świecie
danego systemu (np. kości w karczmie D&D). Blackjack i Texas Hold'em były pierwsze, ale nie pasują wszędzie
(fantasy nie ma kasyna).

## Cele

- Stół do gry (ten sam aktor `games-galore.table`) z **katalogiem gier**: MG wybiera grę na karcie stołu.
- MG w ustawieniach świata wybiera, **które gry istnieją w jego świecie**; w oknie wyboru gry i przy tworzeniu stołu
  widać tylko te.
- Dwie nowe gry: **kości kłamcy** i **hazard** — w pełni rozgrywane ruch po ruchu, z pilnowaniem zasad, kolejki
  i pieniędzy.
- Wszystko, co już działa, służy każdej grze: tajemnice tylko u MG i szyfrowane dla graczy, kolejka operacji w
  przeglądarce MG, pieniądze systemu albo żetony, siadanie przy tokenie, NPC sadzane przez MG, wyniki na czacie,
  anulowanie rozdania po odświeżeniu u MG ze zwrotem stawek.

## Nie-cele (na teraz)

- Planszówki (szachy, warcaby, tryktrak) — później, potrzebują widoku planszy.
- „Wolny stół” (talia, kości i pionki bez zasad) — później, jako pozycja w katalogu.
- Pozostałe gry z listy (Chuck-a-luck, wyżej–niżej, oczko) — kolejne wydania.

## Anty-cele

- **Żadnych chronionych gier z konkretnych światów** (Three-Dragon Ante, Caravan, Sabacc, Gwint itp.) ani ich kopii pod
  inną nazwą — tylko gry tradycyjne i własne, oryginalne.
- Stare stoły (blackjack, Hold'em, także te przeniesione z Fallout: Equestria) muszą działać dalej bez zmian.
- Gracz nie może zobaczyć cudzych zakrytych kości (ani w oknie, ani w konsoli) — tak jak karty w pokerze.

## Podejście

Rozważone:

- **A. Jeden stół i katalog gier** — wybrane. Każda gra to osobny moduł zasad (czysty, bez Foundry, testowalny) i
  osobny widok w oknie stołu; wspólny jest cały mechanizm stołu.
- B. Osobne stoły dla rodzajów gier — odrzucone: wspólny kod (tajemnice, pieniądze, kolejka) trzeba by trzymać w trzech
  miejscach, bez korzyści dla graczy.
- C. Stół bez zasad — odrzucone jako główna droga (nie ma pilnowania zasad), ale wróci jako „Wolny stół” w katalogu.

## Jak to działa — decyzje użytkownika

- Gry rozgrywane ruch po ruchu (nie szybkie rozstrzygnięcie jednym rzutem).
- Kolejność: najpierw kości kłamcy i hazard; potem pozostałe gry, planszówki i Wolny stół.

## Jak to działa — decyzje projektowe (moje, do poprawienia)

### Katalog

- Rejestr gier: `id`, nazwa, rodzaj (karty / kości / plansza), do jakich światów pasuje (opis), liczba miejsc,
  domyślne ustawienia stołu, moduł zasad, część widoku.
- Ustawienie świata **„Gry w tym świecie”** (okno z polami do zaznaczenia, pogrupowane: karty, kości). Domyślnie
  włączone wszystkie gry. Gra wyłączona nie znika ze stołu, który już ją ma — tylko nie da się jej wybrać na nowo.
- Pole `system.game` aktora przyjmuje nowe wartości (`liars`, `hazard`); ustawienia stołu dla nowych gier dochodzą
  jako nowe pola modelu danych (stare stoły dostają wartości domyślne).
- Zmiana gry na stole — jak dziś: tylko gdy nikt nie siedzi.

### Kości kłamcy (zasady tradycyjne, „licytacja kubkami”)

- 2–6 miejsc. Każdy ma **5 kości** w zakrytym kubku. **Wpisowe** (ustawienie stołu) idzie do puli przy rozpoczęciu
  partii; pulę bierze ostatni gracz z kośćmi (minus opcjonalna prowizja domu, jak rake w pokerze).
- Runda: wszyscy rzucają naraz (losuje przeglądarka MG). Każdy widzi tylko swoje kości; MG widzi kości NPC.
- Gracze kolejno **licytują**: „co najmniej N kości z liczbą oczek X na całym stole”. Każda licytacja musi być wyższa:
  więcej kości, albo tyle samo kości i wyższa liczba oczek.
- Zamiast licytować można **sprawdzić** („kłamiesz!”): wszystkie kubki się odkrywają. Gdy kości jest co najmniej tyle,
  ile licytowano — traci sprawdzający, inaczej licytujący. **Przegrany traci jedną kość.** Następną rundę zaczyna
  przegrany (albo następny, jeśli odpadł).
- **Jedynki dzikie** (liczą się jako każda liczba oczek) — ustawienie stołu, domyślnie włączone. Gdy włączone,
  licytacja jedynek ma osobną skalę: przejście na jedynki — co najmniej połowa liczby kości (w górę); z jedynek na inne
  — co najmniej dwa razy tyle plus jeden.
- Przy dzikich jedynkach **nie wolno otwierać rundy licytacją jedynek** (zasada tradycyjna).
- Bez wariantów „dokładnie” (calza) i „palifico” w pierwszej wersji.
- **Pieniądze:** wpisowe schodzi z karty postaci w chwili startu partii (jak stawka w blackjacku, bez stosu na stole);
  prowizja domu idzie do banku stołu i bilansu domu, jak rake w pokerze. Stół ma te same ustawienia banku co reszta.
- **Partia:** siadać można między partiami; partię zaczyna dowolny siedzący (albo MG), gdy siedzi co najmniej dwóch
  graczy, którzy stać na wpisowe.
- **Odświeżenie u MG w trakcie partii:** przepada tylko bieżąca runda — wszyscy rzucają od nowa z tą samą liczbą kości;
  liczby kości, pula i kto odpadł są jawne i zostają. (Inaczej niż w kartach: tam rozdanie jest anulowane.)
- Gracz, który odchodzi w trakcie partii, odpada (jego wpisowe zostaje w puli).
- Na czacie: wynik sprawdzenia (licytacja, odkryte kubki, kto traci kość) i zwycięzca partii.

### Hazard (tradycyjna gra w dwie kości, poprzedniczka crapsa)

- Gra przeciw **bankowi stołu** (jak blackjack: bank z limitem albo bez limitu, bilans domu).
- **Rzucający** zmienia się po kolei między siedzącymi. Przed rzutem wybiera **główną** liczbę: 5, 6, 7, 8 albo 9.
- Wszyscy siedzący (także rzucający) stawiają: **„za rzucającym”** albo **„przeciw rzucającemu”**, w granicach
  stawek stołu.
- Pierwszy rzut dwiema kośćmi:
  - równy głównej → rzucający wygrywa (*nick*);
  - 2 lub 3 → przegrywa (*out*);
  - 11 → wygrywa przy głównej 7, przegrywa przy 5, 6, 8, 9;
  - 12 → wygrywa przy głównej 6 lub 8, przegrywa przy 5, 7, 9;
  - inna liczba staje się **szansą**: rzucający rzuca dalej, aż wypadnie szansa (wygrywa) albo główna (przegrywa).
- **Zakłady:** przed każdą nową główną jest faza stawiania; rzucający zamyka ją przyciskiem „Rzucam” (albo MG). Kto
  nie postawił, nie gra w tej kolejce. Zakłady nie przechodzą na następną główną. Gdy bank ma limit, nie przyjmie
  zakładu, którego nie pokryje.
- Wypłaty: **1:1** od banku (zasada uproszczona — bez historycznych kursów między szansą a główną).
- Rzucający, który przegra, oddaje kości następnemu; wygrany rzuca dalej (z nową główną).
- Kości jawne (bez tajemnic). Rzuty losuje przeglądarka MG i pokazuje je w oknie stołu; na czacie krótki wynik.

### Widok

- Wspólny wygląd stołu (sukno, banda, dziennik krupiera, miejsca graczy) — jak dziś; w środku część danej gry:
  kubki i kości (kłamca), główna, szansa i stawki za / przeciw (hazard).
- Przyciski tylko dla tego, kto ma ruch; reszta widzi stan i dziennik.

## Zostawione budującemu

- Podział plików (osobny moduł zasad na grę, wspólny rejestr), nazwy operacji kolejki MG.
- Uogólnienie mechanizmu tajemnic z kart pokera na kości kłamcy (to samo szyfrowanie, inna treść).
- Animacje kości w oknie stołu (Dice So Nice opcjonalnie — tylko jeśli nie zdradza cudzych kubków).
- Teksty i tłumaczenia (angielski w kodzie, polski w słowniku modułu), testy zasad.
