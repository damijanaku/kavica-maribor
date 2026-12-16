# Zapisnik sprememb BPMN modela

Izvor: `/Users/damijanakuharic/Downloads/bpmnbrezzunanjega (1).bpmn` (originalna datoteka ostaja nespremenjena).

## bpmn_AS-IS_popravljen.bpmn (popravki obstoječega modela)

1. **Čas med prihodi zahtevkov:** `FIXED 0` (vsi 100 primerov ob istem času) je zamenjan z `EXPONENTIAL`, povprečni čas med prihodi 14400 s (4 h). To je **predpostavka (placeholder)**. Zamenjajte z dejanskim številom zahtevkov iz helpdesk evidence.
2. **Enote časa:** oznake `minutes`/`hours` so popravljene v `seconds`. Vrednosti so bile že v sekundah (potrjeno: `T_NotranjiServis` = 5400 s = 90 min, `T_Uporaba` = 28800 s = 8 h, kar se ujema z dokumentom in CSV).
3. **Verjetnost okvare:** ohranjena je vrednost iz XML (Da = 15 %, Ne = 85 %), ki se ujema z besedilom dokumenta ("večina opreme se vrne brez okvare"). Tabela 4 v dokumentu (Da = 85 %) mora biti popravljena.

## bpmn_TO-BE.bpmn (prenova)

1. **Prerazporeditev rutinskih nalog s tehnika na skladiščnika/IT administratorja** (ukrep S4 iz dokumenta):
   - Priprava opreme
   - Izročitev opreme uporabniku
   - Pregled stanja opreme
   
   Te naloge so premaknjene v pas "Skladiščnik/IT administrator" (Lane_S), v modelu in v diagramu. Tehnik ostane zadolžen za diagnozo, notranji servis in testiranje.

## Kaj ni vključeno (potrebno za merljive KPI-je, naslednji korak)

- Zalogo opreme kot vir (KPI 6, 7)
- Rok vračila za posojo (KPI 3)
- Inventurni pregled kot časovni dogodek (KPI 4)
- Čakalna vrsta namesto takojšnje zavrnitve (`G_NaVoljo` → "Ne")
- Rezervna (posojilna) oprema med servisom

## Opomba

TO-BE model še ni preverjen v simulatorju. Po zagonu primerjajte AS-IS in TO-BE na istih KPI-jih, zlasti zasedenost skladiščnika (naj ostane pod približno 70 %) in čas od odobritve do izročitve.
