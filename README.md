# LeadLedger

LeadLedger is a lightweight, local-first, open-source prospect auditing and CSV cleaning toolkit for freelancers, small teams and researchers. It separates email deliverability evidence from owner identity evidence so that an active-looking address is never mistaken for a confirmed decision-maker.

## Quick start

1. Download or clone the repository.
2. Open `index.html` in a modern browser. No installation, server, or API key is required.
3. Import a CSV or add a prospect. A fictional sample is available in `examples/sample.csv`.
4. Filter results, edit evidence, and export a clean CSV. Browser storage is device-specific; keep backups.

For reliable mobile use or browsers that restrict local-file storage, serve the folder locally with `python3 -m http.server 8000` and open http://localhost:8000.

## Features

- CSV parsing with quoted fields, common column aliases and duplicate detection.
- Practical, conservative email-format checking and Gmail alias normalization.
- Separate user-supplied email-verifier outcomes and owner identity status.
- US state/region filters, Gmail-only view, and qualified, pending, excluded and duplicate stages.
- Editable records, local browser persistence, safe CSV exports and backup workflow.

## Input format

`business,email,state,owner,source,verification,owner_status,notes`

Email is mandatory for CSV import; other fields may be left empty. Verification values are Not checked, Deliverable, Undeliverable, or Uncertain. The owner status is Pending or Confirmed. Only mark these statuses with adequate evidence. Record the source or verification context in the source/notes fields.

## Limitations and privacy

This software validates common email syntax, not mailbox existence. It does not perform SMTP probes, DNS lookups, identity searches or send mail. Deliverability outcomes must come from your own reliable verifier, and an owner's identity must be independently checked. Gmail alias normalization is used only to identify potential duplicate contacts. The first occurrence is retained as the primary record; review duplicates rather than blindly removing them.

All records are processed in the browser and saved using its local storage when available. Browser storage is not encrypted by this application and may be cleared by the browser. Never commit actual customer or prospect data, API keys, or sensitive information to a public repository. Use only data you are authorized to process.

## Development

Requires Node.js 18+ for tests only. Run:
```sh
node --test tests/core.test.js
```
The browser application uses plain HTML, CSS and JavaScript and has no runtime dependencies.

## Contributing

Open an issue describing a real bug or improvement. Good first contributions include additional CSV header aliases, more test cases, accessibility improvements, documentation translations, and optional verifier adapters that preserve user privacy. Keep examples fictional and avoid submitting real prospect lists.

## Project status

Early release (v0.1.0). No adoption statistics or external contributors are claimed. Planned improvements include explicit import column mapping, an audit trail, and additional evidence-import formats.

MIT licensed.
