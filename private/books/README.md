# Buchdatei (nicht öffentlich)

Lege das bezahlte Buch hier ab:

```
private/books/sternzeichen-in-balance.pdf
```

Die Datei darf **nicht** unter `public/` liegen und nicht ins öffentliche
GitHub-Repo. Download nur über den signierten Link nach einer bezahlten
Stripe-Session.

Production: Die Datei liegt in einem **privaten** Vercel-Blob-Speicher, der mit
dem Projekt verbunden ist. Dateiname: `sternzeichen-in-balance.pdf`. So bleibt
sie bei jedem Deploy erhalten. Alternativ `BOOK_PDF_URL` setzen.
