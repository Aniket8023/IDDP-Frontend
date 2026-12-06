# IDDP - Intelligent Disposition Decision Platform (frontend)

Pure HTML / CSS / JavaScript. No frameworks, no CDN, no third-party fonts or libraries.
All data is read from `/data/*.json` and persisted in the browser (`localStorage`).

## Run

Browsers block `fetch()` of local JSON on `file://`, so serve the folder:

```
python -m http.server 5500
# open http://localhost:5500
```

(or use the VS Code "Live Server" extension). A banner explains this if you open `index.html` directly.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin / Plant Head | admin@iddp.com | Admin@123 |
| Quality Engineer | qe@iddp.com | Pass@1234 |
| Operator | operator@iddp.com | Pass@1234 |
| Quality Inspector | inspector@iddp.com | Pass@1234 |
| Service Center Engineer | service@iddp.com | Pass@1234 |
| Recovery Engineer | recovery@iddp.com | Pass@1234 |
| Sustainability Engineer | esg@iddp.com | Pass@1234 |

Registration access code for the demo: `IDDP-PUNE-2026` (new accounts need Admin approval).
"My Account > Reset demo data" restores the original seed JSON.

## Layout

```
index.html                landing page
data/*.json               seed data (users, ncrs, products, cases, rules, policies, ...)
assets/css/               tokens (themes) · base · components · animations · layout
assets/js/core/           store, auth, validators, ui, charts, workflow, ncr-ui, shell
assets/js/pages/<role>/   one script per page
pages/<role>/*.html       thin shells that load core + the page script
```

Lifecycle implemented end to end: Report NCR -> Investigate & RCA -> Rule-based recommendation ->
QE validation / override -> Plant Head approve / reject / override -> Execution -> Outcome -> Knowledge base -> Recovery & ESG.
