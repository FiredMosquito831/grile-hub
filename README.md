# Hub Grile ASE

Agregator static pentru toate site-urile de grile: carduri cu descriere per site, căutare,
filtre pe materii și linkuri de redirecționare stabile (`go.html?s=<slug>`).
Fiecare site rămâne pe repo-ul și deploy-ul lui; hub-ul doar le agregă.

Live: https://firedmosquito831.github.io/grile-hub/

## Cum adaugi un site nou (o singură intrare)

1. Deschide `data/sites.json` și adaugă un obiect în `sites`:

```json
{
  "slug": "materie-noua",
  "title": "Materie Nouă MCQ",
  "subject": "Materie Nouă",
  "description": "Ce conține site-ul, pe scurt.",
  "url": "https://firedmosquito831.github.io/repo-site/",
  "repo": "repo-site",
  "monogram": "MN",
  "color": "blue",
  "tags": ["RO", "simulare"]
}
```

2. Câmpuri:
   - `slug` — identificator unic, fără spații (folosit de `go.html?s=<slug>`);
   - `title` / `subject` / `description` — afișate pe card;
   - `url` — adresa live a site-ului;
   - `repo` — repo-ul GitHub (informativ);
   - `monogram` — 1–4 litere pe badge;
   - `color` — una din: `blue`, `cyan`, `violet`, `amber`, `red`, `pink`, `emerald`, `orange`, `indigo`, `teal`, `lime`, `gray`;
   - `tags` — etichete scurte, căutabile.
3. Commit + push pe `main` → workflow-ul Pages publică automat.

Nu trebuie generat nimic: pagina citește registrul direct, iar `go.html` redirecționează după slug.

## Previzualizare locală

```powershell
python -m http.server 8765
# apoi http://localhost:8765
```

(Necesită server local doar din cauza `fetch` pe `data/sites.json`; pe GitHub Pages merge direct.)

## Structură

```
index.html          pagina hub (carduri + căutare + filtre)
go.html             redirect: go.html?s=<slug> → url-ul site-ului
data/sites.json     registrul site-urilor (singurul fișier de editat)
assets/style.css    stiluri (temă deschisă/închisă)
assets/app.js       logica paginii
.github/workflows/pages.yml   deploy pe GitHub Pages
```
