# Contributing to Nena

Thanks for helping Sri Lankan students. The most valuable contribution is **good questions**: accurate, syllabus-aligned,
with a short explanation that teaches the *why*. You do not need to know JavaScript. Everything lives in simple JSON files
under `data/`.

## Ground rules

- **Original or openly licensed only.** Do not paste questions copied from Department of Examinations past papers or from
  copyrighted books. Write questions in your own words, aligned to the syllabus. This keeps Nena legal to share.
- **One clearly correct answer.** Each question has exactly four options and one correct answer.
- **Explain, do not just state.** The explanation should say why the answer is right (and ideally why a common wrong
  choice is wrong).
- **Keep it accurate.** If you are not sure a fact is correct, do not add it. For A/L subjects, prefer a contributor who
  studies or teaches that subject.

## Add questions to an existing subject

1. Open the subject file in `data/` (for example `data/al-ict.json` or `data/ol-ict.json`).
2. Add a question object to the `questions` array. Format:

```json
{
  "id": "q96",
  "topic": "networking",
  "difficulty": "medium",
  "q": "Which protocol resolves a domain name to an IP address?",
  "options": ["HTTP", "DNS", "FTP", "SMTP"],
  "answer": 1,
  "explanation": "DNS maps human-readable domain names to IP addresses."
}
```

- `id`: any unique id within the file (e.g. the next `q...` or `o...` number).
- `topic`: must match one of the `id`s in that file's `topics` list.
- `difficulty`: `easy`, `medium` or `hard`.
- `options`: exactly four.
- `answer`: the index of the correct option, counting from 0 (so 1 means the second option).
- `explanation`: one or two sentences.

That is all. The app loads the JSON directly, so there is no build step.

## Add a new topic

Add an entry to the `topics` array in that subject file, then use its `id` on your questions:

```json
{ "id": "security", "name": "Information Security" }
```

## Add a whole new subject (including university modules)

1. Create `data/<your-subject>.json` with the same shape as `data/al-ict.json` (a `subject` name, a `topics` list, and a
   `questions` array).
2. Register it in `data/subjects.json`:

```json
{ "id": "ol-maths", "name": "O/L Maths", "level": "GCE Ordinary Level", "file": "ol-maths.json" }
```

University modules are welcome too: add them as new subjects (for example `"level": "University"`).

## Check your work

From the project folder:

```bash
python3 scripts/validate.py
```

This checks that every file is valid JSON, every question has four options, the `answer` index is in range, and every
`topic` exists. Then open the app locally (`python3 -m http.server 8000`) and try your questions.

## Send it in

Open a pull request with a short note on the subject and roughly how many questions you added. For anything larger than a
few questions, opening an issue first to claim a subject or topic avoids two people writing the same thing.
