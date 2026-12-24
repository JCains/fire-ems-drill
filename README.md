# Fire & EMS Run Cards

> **UH protocols only.** The EMS content follows the University Hospitals (UH) EMS Prehospital Protocols, 2026 R1.11. If you work under a different agency or medical director, consult your own protocols and guidelines: doses, scope and steps may differ. This is an unofficial study aid, not affiliated with University Hospitals.

Scenario practice to keep fire and EMS skills current between calls. One HTML file, no install, no account. Progress stays in your browser.

Pick your EMS level (EMT, AEMT or Paramedic) and your fire level (36-hour Volunteer, Firefighter I or Firefighter II) when the app first opens (you can change them any time in **Settings**), then choose **EMS calls**, **Fire calls** or a **Mixed shift** that alternates between them.

<p>
  <img src="docs/screenshots/home.jpg" width="250" alt="Home screen with AEMT and Firefighter II selected">
  <img src="docs/screenshots/ems-call.jpg" width="250" alt="Cardiac arrest call with the monitor showing VF">
  <img src="docs/screenshots/ems-debrief.jpg" width="250" alt="Call debrief listing what to remember, tagged by level">
</p>
<p>
  <img src="docs/screenshots/fire-call.jpg" width="250" alt="Structure fire call with the scene strip and a smoke-reading question">
  <img src="docs/screenshots/triage.jpg" width="250" alt="START triage patient with tag buttons">
  <img src="docs/screenshots/pump.jpg" width="250" alt="Pump discharge pressure problem with the worked answer">
</p>

## Levels

Each level includes everything below it. AEMT practises every EMT item; Paramedic gets EMT and AEMT. Firefighter II includes 36-hour and Firefighter I. Progress, accuracy and the review list are kept separately for each level.

## EMS track

Built from the **UH EMS Prehospital Protocols, 2026 R1.11**. Every answer cites its protocol page, and steps are coloured by scope the same way the protocol is: EMT amber, AEMT green, Paramedic navy, Online Medical Control red.

- **Run a call:** 49 calls on a live, animated monitor: cardiac (including PEA arrest and field termination), respiratory, medical (including syncope, hypertensive emergency, a cardiotoxic overdose and cyanide), OB (including eclampsia, abnormal births and postpartum hemorrhage), 10 trauma calls (including abdominal, maxillofacial, trauma arrest, burns, chest, crush, drowning and amputation) and 11 pediatric calls (croup, asthma, anaphylaxis, seizure, bike vs car, scald burn, asystole/PEA, bradycardia, choking infant, SVT, septic shock).
- **Protocol pages in the review:** the end-of-call debrief shows that call's protocol page and its key points page, rendered from the PDF (the `protocol/` folder). Tap a page to open it full size. Where the answer depends on certification, you get a scope check answered as your lower-level partner.
- **Dose drill:** 84 dose and scope questions.
- **Recall cards:** 34 cards to say out loud, then flip.
- **MCI triage:** START triage against the clock, ten patients a round, with the protocol's MCI notification steps. Your county MCI plan sets the triage system.

## Fire track

General firefighter training material: fire behavior, UL FSRI research, the 2024 Emergency Response Guidebook, OSHA two-in/two-out. Steps are tagged 36-hour, FFI or FFII by where the skill is usually taught.

- **Run a call:** 20 fireground calls with a scene strip instead of a monitor: child trapped, Mayday, car fire, grass fire by the tracks, CO alarm and kitchen fire, tanker rollover, extrication, strip mall, apartment search, natural gas leak, wires down on a car, ice rescue, chimney fire, EV fire in a garage, restaurant hood fire, basement fire, propane cylinder fire, dumpster fire against a building, trench collapse, and an interstate crash.
- **Knowledge drill:** 45 questions.
- **Recall cards:** 18 cards.
- **Pump ops:** pump discharge pressure problems for 1¾ in and 2½ in lines, with the worked answer.

## On every call

The call ends with a debrief: what to remember on that type of call, a step-by-step rundown of how the call runs on a real call in protocol order (steps above your level are dimmed), the protocol page, and what you missed. Finished calls get a green check and move to the end of the list. Missed items go to **Review misses** and come back until you get them right three times in a row.

## Run it

Open `index.html` in any browser, or host it anywhere that serves static files (GitHub Pages works: Settings → Pages → Deploy from a branch → `main`, `/ (root)`).

On iPhone, open the site in Safari, tap **Share**, then **Add to Home Screen**. It gets its own icon and opens full screen. The page carries a `noindex` tag so search engines skip it.

## Tests

`node tests/new-calls.js` (needs Node and Playwright) plays the newest EMS calls at the EMT, AEMT and Paramedic levels and checks each one reaches its debrief with no page errors. Pass call ids to test others, for example `node tests/new-calls.js chf ana`.

## Run the Call shorts

`shorts/` holds 10 vertical videos (1080×1920, under 60 seconds) for YouTube Shorts, TikTok, Reels and Facebook: 8 EMS calls and 2 fire calls, each with a live monitor or scene strip, a question with four choices, a 5-second countdown and the answer. Captions (`.srt`), voiceover lines and post text are in [`shorts/SCRIPTS.md`](shorts/SCRIPTS.md). The scripts stick to national standards rather than UH-specific doses, and every video says to follow local protocols.

To change one, edit `tools/shorts.js` and run `node tools/make-shorts.js 4` (needs Node, Playwright and ffmpeg).

## Scope

Unofficial study aid. It is not affiliated with or endorsed by University Hospitals, and it does not replace your current protocols, your agency medical director, Online Medical Control or your department's SOGs.

## License

The code is MIT. See [LICENSE](LICENSE).

The MIT license does not cover third-party material in this repo:

- **Protocol pages** (`protocol/`) are rendered from the UH EMS Prehospital Protocols, 2026 R1.11, published by University Hospitals. They remain UH's material and are included for reference.
