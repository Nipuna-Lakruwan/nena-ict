# Nena · A/L ICT practice

A free, installable web app for GCE A/L ICT students in Sri Lanka: practice questions with clear explanations that
teach the *why*, weak-topic tracking, and full offline support. No login, no ads, works on any phone.

**Live:** https://nipuna-lakruwan.github.io/nena-ict/

![Nena A/L ICT](assets/preview.png)

## Why it exists

Most A/L ICT "past paper" apps are just PDF dumps of copyrighted papers. Nena is different:

- **Original questions, written to the syllabus.** Nothing is scraped from the Department of Examinations. The bank is
  authored and curated for correctness, so it is clean to distribute and reliable to learn from.
- **Explanations, not just answers.** Every question tells you *why* the answer is right and why the common wrong
  choices are wrong.
- **Learn your weak spots.** Progress is tracked per topic (accuracy, rounds) so you know what to revise.
- **Works offline, installs like an app.** It is a PWA: open it once, add to home screen, and it runs with no data.

## Features

- 55+ questions across 11 syllabus topics (Concepts, Data Representation, Logic Gates, Computer Systems, OS,
  Networking, Databases, Programming, Web, Systems Analysis, New Trends).
- Quick 10 mixed rounds, full-set practice, or topic-by-topic.
- Shuffled options, instant feedback, per-topic score breakdown, a progress dashboard.
- Light and dark themes. Zero backend, zero running cost.

## Tech

Plain HTML, CSS and vanilla JavaScript. Questions live in a single `data/questions.json`, so adding or editing content
needs no build step. A service worker caches the app shell and question bank for offline use.

```
nena-ict/
  index.html            app shell
  css/style.css         styling (light/dark)
  js/app.js             quiz logic + progress (localStorage)
  data/questions.json   the question bank
  sw.js                 offline service worker
  manifest.webmanifest  PWA manifest
  icons/                app icons
```

## Run locally

```bash
cd nena-ict
python3 -m http.server 8000
# open http://127.0.0.1:8000
```

## Roadmap

- More subjects (Combined Maths, Science, Commerce) on the same engine.
- A "paste any question, get it explained" AI tutor (premium).
- Timed mock exams and spaced-repetition review.

## License

Code: MIT. Question content: © Nipuna Lakruwan, all rights reserved (original work, not past papers).
