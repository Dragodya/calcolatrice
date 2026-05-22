# Calcolatrice

Webapp calcolatrice statica (HTML, CSS, JavaScript). Nessuna dipendenza da installare.

## Link pubblico

- **GitHub Pages:** https://dragodya.github.io/calcolatrice/
- **PageDrop (backup):** https://pagedrop.dev/s/spqXU9Zv

Repository: https://github.com/Dragodya/calcolatrice

Chiunque con questi link può usare la calcolatrice dal browser, senza installare nulla. GitHub Pages può impiegare 1–2 minuti dopo il primo deploy.

## Uso in locale

Apri `index.html` nel browser, oppure avvia un server locale:

```powershell
cd C:\Users\disot\Projects\calcolatrice
python -m http.server 8080
```

Poi visita [http://localhost:8080](http://localhost:8080).

## Tastiera

| Tasto | Azione |
|-------|--------|
| `0`–`9` | Cifre |
| `+` `-` `*` `/` | Operatori |
| `Enter` o `=` | Risultato |
| `Escape` | Cancella tutto (AC) |
| `Backspace` | Cancella ultima cifra |
| `,` o `.` | Decimale |

## Aggiornare il link pubblico

Dopo aver modificato i file, riesegui:

```powershell
.\deploy.ps1
```

Il token in `deploy.json` (locale, non committato) serve per aggiornare o rimuovere il sito su PageDrop.

## Pubblicare su GitHub Pages (opzionale)

Con l’account GitHub collegato:

1. Crea un repository su GitHub (es. `calcolatrice`).
2. Dalla cartella del progetto:

```powershell
git remote add origin https://github.com/TUO_USERNAME/calcolatrice.git
git add .
git commit -m "Aggiunge webapp calcolatrice"
git push -u origin main
```

3. Su GitHub: **Settings → Pages → Source**: branch `main`, cartella `/ (root)`.
4. Il sito sarà disponibile su `https://TUO_USERNAME.github.io/calcolatrice/`.
