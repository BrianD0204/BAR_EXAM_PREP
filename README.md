# Bar Study Studio — New questions from MEE Rule Statements

**Added 116 original study questions based on the uploaded MEE Rule Statements PDF.** The existing 280 MBE questions remain untouched: the total is **396**. The new questions cover all ten subjects in the uploaded PDF and include a link to the original source page. Questions and explanations were written as supplemental exercises based on the notes, not reproduced as official exam questions. The notes themselves may contain errors, shorthand, or jurisdiction-specific generalizations, so verify legal statements using your bar prep materials.

## Access the new questions

Open **Question Bank → Question source → MEE rule notes (116)**. Or use **Overview → Practice MEE questions** or **MEE Rules → Practice 116 questions**. You can also choose Both banks to mix them. Study/exam modes, timed sessions, flags, missed-question review, and saved progress apply to the new questions. Flashcards have the same source selector.

**Preserving progress:** The site still uses the existing localStorage key `bar-study-studio-bd-2026-v1`. Answer IDs for the original 280 questions are unchanged. Old sessions and stored work should continue if hosted under the same origin.

## GitHub Pages update

Unzip the package and upload the **contents** of `bar-study-studio/` to the root of the same GitHub repository. In addition to replacing `index.html`, `script.js`, `style.css`, and `README.md`, you **must add `mee-questions.js`**. Keep `questions.js`, `mee-notes.js`, and `MEE_Rule_Statements_Source.pdf` in the repo. The JSON file is editable backup; the browser actually loads `mee-questions.js`. No changes are needed in Namecheap.

---

# Bar Study Studio — MEE Rule Statements update

**New in this version:** The **MEE Rules** navigation tab includes the text of the supplied **132-page MEE Rule Statements PDF** in a search-friendly reader. It has 128 text-bearing pages across 10 subject categories; four original pages are blank. The complete original PDF is also included as `MEE_Rule_Statements_Source.pdf`.

Features: search within notes; subject filter; save/bookmark pages; mark reviewed; view original PDF for every page; links to related subject notes from the Essay & MPT Lab; works on phones, tablets and desktop; light/dark theme.

**Study progress:** This update keeps the same localStorage key as the previous version (`bar-study-studio-bd-2026-v1`). Existing question answers, writing drafts, flags, planner tasks, and exam countdown settings should remain intact when files are replaced on the same domain and path, in the same browser. The MEE page bookmarks and reviewed status are also stored locally and do not sync across devices.

**Source text:** Notes are extracted from the user's uploaded PDF as written, without independently verifying legal accuracy. Source wording, shorthand, and typos have not been edited. PDF-view links let you refer back to the original pages.

**To update GitHub Pages:** Unzip, open the `bar-study-studio` folder, and upload its **contents** to the root of the existing repository, replacing matching files. Upload the **two new files** `mee-notes.js` and `MEE_Rule_Statements_Source.pdf` in addition to the updated `index.html`, `script.js`, `style.css`. Keep existing `questions.js` in place. Commit and wait for Pages deployment; no Namecheap DNS changes are needed.

---

# Bar Study Studio

A static, editable study website for the **New York Bar Exam** in a gray light/dark theme. This is a **recreated version** of the study site, not a direct export of the original published project's source files.

## Open locally

1. Download and extract the ZIP.
2. Open `index.html` in Chrome, Edge, or Firefox.
3. Practice! No installation, server, account, API key, or subscription is needed.

For reliable saved progress across visits and computers, publish the files to GitHub Pages or another static host. Browser storage is tied to the specific site/browser; using a different address or clearing site data can reset progress. Back up any writing with the writing lab's **Save answer as .txt** button.

## Publish using GitHub Pages

1. Create a new GitHub repository, e.g. `bar-study-studio`.
2. Upload `index.html`, `style.css`, `script.js`, `questions.js`, `favicon.svg` to the repository's root (the `.tsv` and `.py` files are optional, intended for editing).
3. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. The site will be hosted at a URL resembling `https://YOUR_USERNAME.github.io/bar-study-studio/`.

## What the site includes

- 280 original, supplemental MBE practice prompts, spanning 7 subjects: Civil Procedure, Constitutional Law, Contracts, Criminal Law and Procedure, Evidence, Real Property, Torts.
- A set of **140 legal concepts** with two complementary questions each: an application scenario and a rule-recognition question.
- 10, 25, 50, 100, and 200-question practice sessions, configurable study/exam answer feedback, and editable countdown timers.
- Missed/unanswered/flagged filters, answer review, progress dashboard and per-subject coverage.
- 140 topic flashcards, eight essay prompts, two abbreviated MPT-style skills drills, a writing editor with saved drafts, timer, word counter, and text export.
- **Prominent dashboard countdown to February 23–24, 2027**, displayed as days remaining (automatically updated daily), with a date picker under Study Planner if a different administration is needed.
- Editable study plan and daily practice goal.
- Persisted gray light/dark mode; saved answer history and flags using browser localStorage.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Website structure |
| `style.css` | Responsive gray themes and layouts |
| `script.js` | App interactions, timers, sessions, saved progress |
| `questions.js` | Loadable practice question bank |
| `questions.json` | Readable editable bank of 280 questions |
| `concepts.tsv` | 140 concepts and scenarios used to generate the bank |
| `generate_questions.py` | Rebuild `questions.js` and `questions.json` from `concepts.tsv` (run `python generate_questions.py`) |
| `favicon.svg` | Minimal site icon |

## Important content and exam note

**This question bank is independently drafted, introductory educational material—not official NCBE questions, not licensed or vetted by NCBE, and not a replacement for authoritative bar-preparation materials.** The fact patterns and rule-recognition items are intentionally concise. Professional bar preparation requires more complex, realistic fact patterns and official practice sets.

As of November 2026, New York plans to administer the legacy Uniform Bar Examination through **February 2028**, then transition to the **NextGen Bar Exam beginning July 2028**. The traditional MBE comprises **200 multiple-choice questions, 175 scored and 25 unscored**, in two three-hour sessions, while the UBE also includes essay and performance tests. Confirm the exam rules for your administration with:

- [National Conference of Bar Examiners](https://www.ncbex.org/exams/mbe/preparing-mbe)
- [New York State Board of Law Examiners](https://www.nybarexam.org/)
- [NCBE — New York jurisdiction](https://www.ncbex.org/jurisdictions/NY)

## How to customize

- **Colors:** change CSS variables at the beginning of `style.css` (`:root` and `:root[data-theme="dark"]`).
- **Site name:** change text in `index.html`.
- **Questions:** edit `concepts.tsv` and run `python generate_questions.py` or edit `questions.json` and regenerate `questions.js` manually. For new subjects or a different concept count, update validation in the generator.
- **Essay writing prompts:** edit the `PROMPTS` list near the beginning of `script.js`.
- **Data and privacy:** data does not leave the browser. No analytics, registration, paid API, or backend included.

Happy studying!

### Custom heart icon
The sidebar logo uses `♥` in `index.html`, and the browser-tab icon is defined in `favicon.svg`. Change either file to customize the heart.

### Exam countdown customization

The dashboard countdown defaults to the first day of the **February 23–24, 2027** exam. It uses the visitor's local calendar date (so daylight-saving time does not change the number of days). To choose a different date, open **Study Planner → Target exam date**. The selection is saved to that browser and shown on the dashboard.

To change the default for new visitors, edit `DEFAULT_EXAM_DATE = '2027-02-23'` near the top of `script.js`. For another two-day exam, also change the special two-day date label in `examCountdown()`. Changing only the JavaScript and CSS files on GitHub Pages does not erase saved practice progress.


## Pixel dog study companion (new)
A tiny original pixel-art dog walks around the screen edges and along the tops of visible study cards. It periodically rests and shows a tiny heart. The **Dog: On / Dog: Off** toggle next to the theme button remembers the preference in this browser. The dog never intercepts clicks or keyboard input. In reduced-motion mode it sits quietly in the lower-right corner.

Upload `pixel-dog.js` and all four `pixel-dog-*.png` sprites along with `index.html` and `style.css` to your GitHub repository root. No external APIs or services are required. The existing study-progress storage key and questions are untouched.

### Personal browser tab title

The browser tab title is **I love you ❤️ — Bar Study Studio**. Change the `<title>` element in `index.html` to customize it. This is separate from the little heart favicon and the personal notes on the dashboard/footer.
