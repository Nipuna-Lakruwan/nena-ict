# Nena · O/L & A/L exam practice

A free, installable web app for Sri Lankan GCE **O/L and A/L** students (ICT and Maths to start): practice questions with
clear explanations that teach the *why*, weak-topic tracking, and full offline support. No login, no ads, works on any phone.

**Open to contributions.** Anyone can add questions, topics, or whole new subjects (school or university). See
[CONTRIBUTING.md](CONTRIBUTING.md). The goal is to grow this into a shared, free study resource for Sri Lankan students.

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

- **200 questions across three subjects** (A/L ICT: 95; O/L ICT: 55; O/L Maths: 50), with a subject switcher. More
  subjects welcome via contributions.
- Quick 10 mixed rounds, full-set practice, or topic-by-topic.
- Shuffled options, instant feedback, per-topic score breakdown, and a per-subject progress dashboard.
- Light and dark themes. Zero backend, zero running cost.

## Tech

Plain HTML, CSS and vanilla JavaScript. Each subject is one JSON file under `data/`, listed in `data/subjects.json`, so
adding or editing content needs no build step. A service worker caches the app shell and question banks for offline use.

```
nena-ict/
  index.html            app shell
  css/style.css         styling (light/dark)
  js/app.js             quiz logic + progress (localStorage)
  data/subjects.json    the list of subjects
  data/al-ict.json      A/L ICT question bank
  data/ol-ict.json      O/L ICT question bank
  data/ol-maths.json    O/L Maths question bank
  scripts/validate.py   checks the data is well-formed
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

- More school subjects on the same engine (Combined Maths, Science, Commerce), driven by contributions.
- University modules, so the same tool helps undergraduates revise.
- A "paste any question, get it explained" AI tutor.
- Timed mock exams and spaced-repetition review.

## Contributing

Contributions are open and the easiest way to help is to add questions. You do not need to code: the content is plain
JSON. See [CONTRIBUTING.md](CONTRIBUTING.md) for the format and `python3 scripts/validate.py` to check your additions.
If you want to own a subject or topic, open an issue first so efforts do not overlap.

## License

Code: MIT. Question content: © Nipuna Lakruwan, all rights reserved (original work, not past papers).
