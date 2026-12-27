# Instruktioner för alla AI-agenter

För **AI-banken (ARTI1000X)**, läs [arbetsgången för AI](../Uppgiftslabbet/agent/AI_ARBETSGANG.md) och följ dess progressionslogg innan du fortsätter. [Arbetsgången på GitHub](https://github.com/davidhedengren/Uppgiftslabbet/blob/main/agent/AI_ARBETSGANG.md) finns även utan lokal masterkopia.

Läs `CLAUDE.md`. Uppgiftslabbet är master för de gemensamma bankerna.

Före ändringar i uppgifter eller självrättning ska du läsa:

- `../Uppgiftslabbet/agent/ARBETSINSTRUKTION.md`
- `../Uppgiftslabbet/agent/FELMONSTER_OCH_BESLUT.md`
- Tidigare granskningsloggar för berörda uppgifts-ID:n och de tester som registret länkar.

Om masterrepon inte finns bredvid detta repo, använd motsvarande filer i
masterrepons checkout eller på GitHub:
https://github.com/davidhedengren/Uppgiftslabbet/tree/main/agent

Sök efter liknande fel (minst fem jämförelser när relevanta uppgifter finns).
Återställ inte en tidigare rättning utan att läsa motiveringen och självständigt
verifiera att ett nytt beslut behövs. Dokumentera skälet i masterrepons logg och
uppdatera regressionstesterna. Ta inte bort eller försvaga tester för att dölja
ett återkommande fel. Kopiera inte bankfiler innan båda repona jämförts.

Nya felmönster dokumenteras i masterrepons register, inte i en separat konkurrerande kopia.

Fysik får alltid använda miniräknare enligt användarbeslut 2026-10-09.
Använd `miniräknare:true` även för fysikens enkla begreppskort. Beslutet
finns i masterrepots `agent/PEDAGOGISKA_REGLER.md`; nivå bedöms separat.

## Obligatorisk kontroll av verktyg

Vid varje konstruktion, granskning och rättning: kontrollera miniräknare och
GeoGebra för huvuduppgift och delkort enligt masterrepots
`agent/PEDAGOGISKA_REGLER.md`, ”Verktygsval i varje granskning”. Tillåt
miniräknare för beräkningar som inte är snabb huvudräkning, så länge den inte
tar bort det som prövas. GeoGebra tillåts när digitala funktioner behövs.
**GeoGebra tillåtet innebär alltid att miniräknare också är tillåten.**
Motivera pedagogiska undantag och kontrollera de faktiska kortens metadata.
