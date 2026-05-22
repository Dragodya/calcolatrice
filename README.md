# Snake II · Nokia 3330

Ricreazione del classico **Snake II** in stile **Nokia 3330**: schermo LCD a colori 96×65, tasti 2·4·6·8 e livelli con ostacoli.

## Gioca online

- **GitHub Pages:** https://dragodya.github.io/calcolatrice/
- **PageDrop (backup):** https://pagedrop.dev/s/spqXU9Zv

Repository: https://github.com/Dragodya/calcolatrice

## Controlli

| Tasto | Azione |
|-------|--------|
| `2` `4` `6` `8` o frecce | Direzione |
| `5` o `Invio` | Avvia / riavvia |
| `Spazio` o `P` | Pausa |
| `C` o `Esc` | Nuova partita |

Sul telefono virtuale: pad direzionale, **5** al centro, **C** e **||** sotto lo schermo.

## Regole

- Mangia il quadrato (+10 punti); ogni 50 punti sali di livello e aumenta la velocità.
- Bonus (+50) compare a volte e scompare dopo pochi secondi.
- Muri interni compaiono dal livello 2 in su.
- Sei fuori gioco se colpisci il bordo, un muro o il corpo.

## Sviluppo locale

```powershell
cd C:\Users\disot\Projects\calcolatrice
python -m http.server 8080
```

Apri [http://localhost:8080](http://localhost:8080).

## Pubblicare aggiornamenti

```powershell
.\deploy.ps1
```

Per GitHub Pages, fai push su `master` e attendi 1–2 minuti.
