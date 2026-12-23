# NIRS course: operational status

Page state, URLs, production progress, next actions. Strategy lives in
`nirs-course-framework.md`. Update this file as things ship. The framework
changes only when a decision changes.

The canonical copies are in `site/` (git-tracked, pushed to the yousulipages
repo). The repo-root copies are a working mirror kept identical. Read the
site/ history for diffs.

## Log

### 2026-12-23: questions 10, 12, 13 and 14 answered

The course draft now has:

- Running: use a muscle that tires quickly. That is often the calf. The
  outer thigh still works. The attachment advice now puts tape or adhesive
  before a tighter strap.
- Several sensors: Fred's own setup of up to four. Both outer thighs, a
  deltoid or triceps as a comparison, and sometimes one calf. The page says
  that the arm muscle also reacts in hard cycling (PMID 35431982).
- Strange traces: Fred confirmed the checklist. Four more causes come from
  Moxy's own support answers.
- Smoothing: a Moxy 5 averages over ten seconds by default. This makes a
  fast refill look slower. The reference record now has the setting.
- Sensor depth: pages 3 to 12 of the 21-page owner's manual give no figure.
  The rest could not be read. The published source stays.

Half-recovery time will be added to Grepiac. The course uses a marked
screenshot until then.

Fred records with four Moxys in January 2027.

Later the same day, questions 7 and 11 closed:

- Module 7: Fred has seen cases 2 and 3. Cases 1 and 4 are labelled as built
  examples.
- Module 4 has a new section on finding a warm-up, because SmO2 can take a
  long time to climb at low intensity.
- Module 5: a refill that no longer comes back is a reason to stop.
- Module 5: the sentence "I have not found a study" was wrong and is gone. A
  2021 study tested individual rests in 16 cyclists (PMID 33848976). Longer
  rests gave no more power.
- Same targets at a lower effort "may indicate progress".

Fred has done the three protocols on foot many times, so no running note says
"untested". He agreed to the warm-up comparison: ten to twenty minutes, closer
to twenty for athletes over 40.

Fred also set the rule for empty-and-refill sessions: start the next rep when
SmO2 is near its peak and level, and stop when it no longer gets there. Power
sessions keep their planned rests. For running he uses a sleeve, and an
adhesive patch on harder muscles.

Course buyers pay for Grepiac separately. The landing page draft has a new
"What you need" section that says so before they buy.

Still open: the smoothing setting on his sensors.

### 2026-12-23: framework brought in line with the draft

`nirs-course-framework.md` now matches the course draft and is rewritten in
plainer language. What changed in it:

- Module 5 no longer describes rest by readiness. Module 8 no longer uses
  the FIT merger.
- Modules 4 and 6 carry the new rules: repeat before calling a change, and
  no best of three.
- It no longer lists lactate as something the lab does. That line was
  missed on 13 November.
- The smallest change that stands clear of test error is corrected to 12 to
  18 percentage points of SmO2 (PMID 37601168). The old text said "low-to-mid
  teens of percent".
- It lists what Fred has agreed.

### 2026-12-23: Fred answers questions 1 to 9

Questions 1 to 9 are answered and in the draft:

- The recording route is Moxy, RideHC to record, Grepiac to read the file.
  The route was checked in the code of both apps, not on a ride. It still
  needs one test ride with one sensor and one with several.
- Neither app gives half-recovery time yet. The course uses a marked
  screenshot until one does.
- Agreed: the module 5 rest rule, the baseline schedule, the skinfold
  guideline on the free page, the name "start-up ritual" and the advice
  tables.
- Module 5 now says what a pattern "may indicate". Module 7 says to check
  placement and repeat, on a day without poor sleep, fatigue or stress when
  possible.
- The health lines are stronger: stop immediately, get medical help, get a
  check-up.
- The bike is used because the environment is easier to control. The rules
  apply to any endurance sport.

Still open: two small points in question 7, questions 10 to 14, and the test
ride. The live pages are unchanged.

### 2026-12-22: Astra and Opus 5.6 reviews, draft and quiz plan revised

Two reviews of the 12 December draft: `nirs-course-review-astra.md` and
`nirs-course-review-opus-2026-12-22.md`. `nirs-course-full-text.md` and
`nirs-course-interactive.md` now follow both. The versions before this
revision are beside them, ending in `.pre-astra-opus-2026-12-22.bak.md`.

Not changed that day: any page in `yousuli-web/`, the framework, access
control and the deploy. The live pages still carry the 2026-09-01 text plus
the two November fixes below.

Main changes, by module:

- Landing page: a health callout before the hard sessions.
- Module 1: a skinfold guideline of 12.5 mm for a Moxy, with its source.
- Module 2: corrected warm-up dip and jagged-line explanations.
- Module 3: the ritual is now "the start-up ritual". The strap video keeps
  the same watts, and the tight take stays under a minute.
- Module 4: five baselines in the first month, at watts that stay the same.
  A number has changed only when a second session confirms it. The refill
  is now half-recovery time and SmO2 at sixty seconds.
- Module 5: a flat curve is never a reason to cut a planned rest on a
  quality day. The trial has three stages, and most athletes should finish
  at stage one.
- Module 6: stages are judged from two short averages. Clear rules for
  unreadable stages and for two tests that differ. No best of three.
- Module 7: everything from one sensor counts as one signal.
- Module 8: SmO2 is never moved to match power. Files from two devices are
  lined up with something both recorded.

Still open: the recording route needs a real test ride.

Correction: the 12 December entry said the draft had 14 items for Fred. It
had 12. The 14 were in the quiz plan.

### 2026-12-12: whole-draft revision against the Codex review

Codex reviewed the course on 2026-12-11 and returned 15 findings
(`nirs-course-review-codex-2026-12-11.md`). Two files changed in response.
`nirs-course-full-text.md` is now the target text for the pages, not an
extraction of them. `nirs-course-interactive.md` took 46 edits, each marked
`rev 2026-12-12`.

Not changed: any page in `yousuli-web/`, the framework, access control and
the deploy. The live pages still carry the 2026-09-01 text plus the two
November fixes below. This status file was mirrored to `site/` and committed
the same day.

Main changes in the draft, by module:

- Landing page: scope narrowed to cycling-led, with running notes.
- Module 1: adds myoglobin, the limits of the saturation estimate, and
  Moxy's 12.5 / 25 mm detector spacing.
- Module 3: gains a recording-route section (device facts left for Fred)
  and a note on running attachment.
- Module 4: fixes the baseline by workload, defines the averaging windows,
  adds protocol versions and grows the log row.
- Module 5: now an observe-then-trial method with a pre-set five-minute
  alert and a fixed recovery workload. "Rest by readiness" is gone.
- Module 6: separates the by-eye settle-or-slide convention from two
  research methods. One is the zero-slope regression method (Hudgins et
  al., MSSE 2026, PMID 41121574). The other is running breakpoints picked
  by eye, which agreed poorly to moderately with ventilatory thresholds
  (Fernández-Jarillo et al., EJAP 2026).
  Defines settled, sliding, unreadable and artefact. Fixes the grid across
  repeat tests. The candidate is one upper anchor, not a zone system.
- Module 7: corrects the "both show up as a low number" physiology, labels
  the cases teaching patterns, and adds a multi-site SmO2/tHb section.
- Module 8: drops the FIT merger recommendation. The merger is
  sequential-only and carries no sensor fields. In its place: record at
  source, then check alignment.

The draft ends with four working sections: revision notes for the
interactive plan (applied), a table of 12 real traces (T1 to T12) and 5
protocol cards the paid modules need, 12 numbered items for Fred, and a
findings map.

The previous versions of both files are in the session scratchpad only, not
on the Hub. Sources were checked through the PubMed API, Crossref and the
Moxy introduction ebook (pages 6 to 11). The PubMed and Springer pages
themselves were behind cookie or login walls.

### 2026-11-13: lactate removed as something the lab does

Removed across the site and in three lines of `nirs-course-full-text.md`.
Teaching text about lactate stays. See `lab-lactate-hidden-2026-11-13.md`.

### 2026-11-08: tHb line in module 1 replaced

Module 1's "tHb is the supporting actor" line went, on Fred's correction:
"it is actually pretty useful especially when more than one Moxy is being
used". The new text: with one sensor, SmO2 carries the reading. With two or
three sensors, or left against right, tHb shows where the blood is and how
that shifts under load. Same change in `nirs-course-full-text.md`. Not yet
deployed at the time of writing. Still to check: whether modules 3 and 7
should say the same where they discuss multi-site placement.

### 2026-09-01: whole-course pass (Fable full review, Sol concurrence)

The free modules and landing page predated the evidence discipline and
promised more than the paid arc delivers. Fixed in place, with voice and
structure preserved.

Module 2: "refill" introduced as the course's shorthand for post-effort
reoxygenation. It is framed as an experimental local cue read alongside
output and feel (was "the single most useful thing on the screen"). "Floor"
redefined as a low plateau with the settled-versus-sliding distinction that
module 6 depends on (was "you cannot hold it long"). The "visible long
before your legs" predictive claim removed.

Module 1: the "is the muscle actually recovering, or does it just feel like
it" promise softened to a local signal beside power, heart rate and feel.
A small reader action added: inspect an existing trace (which muscle, did it
stay put, what can it be compared with).

Landing: the module 6 blurb now promises a candidate breakpoint, not
VT1/VT2/lactate alignment. The module 4 blurb says baseline protocol, not
ramp. Two paid-module phrases tightened: module 5's "a debt is accumulating"
and module 6's "something better and rarer". Forward navigation added
between private modules 3 to 7.

### Before that: Fable review of modules 7-8 (after Sol round six)

Five fixes. Module 7's opening promise now reads "the next test that could
prove it wrong" instead of "that would confirm it", which contradicted the
module's own falsification thesis. Two stray uses of "finding" removed from
cases 2 and 4, per the round-six standard. Module 8's endcard record row
made conditional ("any refill-gated session you run"). Module 5's "promising
fitness signal" softened to "promising sign", so it cannot be read against
module 8's "not a fitness score". Whole-arc check: no module promises what a
later one walks back.

### Before that: Sol round six

Module 7's four corrections applied. Case 1 no longer contradicts module 3's
attenuation teaching. The warm-up verdict is no longer binary. Case 3
describes only what was observed instead of importing module 5's old
overclaim. Exploratory hypotheses are legitimate but must be tested
prospectively on new data. "Only way to answer" softened to complementary
signals improving confidence.

Module 8's refill series demoted from preferred season metric to a
conditional experimental series alongside repeat output and feel. Seven
smaller certainty-language fixes. The framework gains explicit propagation
clauses: the module-5 and meaningful-change boundaries bind module 8's
season tracking.

**All eight modules are drafted.** The paid arc (3-8) is complete and behind
auth. It awaits Fred's full course review plus Sol and Fable passes on
modules 7-8.

### Before that: Sol round five

The round-four status claim about the 2025 citations was wrong. Two
framework patches had silently no-opped (replace without assert) while the
status doc claimed them done. Root cause fixed: all doc patches now assert.
The citations, the module-5 evidence boundary, the module-6 row and the
audience wording are now verifiably in the framework.

Round five also applied five more changes. Module 5's full evidence pass
(experimental cue framing throughout, not just in the callout). Module 6's
protocol honesty block (coaching convention, candidate upper anchor, not
validated VT1/VT2/LT/CP). Soft-language fixes in modules 3-4.
Meaningful-change teaching. The ops-details scrub from this public doc.

## Page state

| # | Module | State | URL (new.yousuli.co) |
|---|---|---|---|
|   | Landing / sales page | Public | `/nirs-course` |
| 1 | What the sensor sees | Public, free | `/nirs-course/what-the-sensor-sees` |
| 2 | Reading a trace | Public, free | `/nirs-course/reading-a-trace` |
| 3 | Placement, repeatability, signal quality | Private draft | `/nirs-course/placement` |
| 4 | Your personal baseline | Private draft | `/nirs-course/personal-baseline` |
| 5 | Intervals by reoxygenation | Private draft | `/nirs-course/intervals-by-reoxygenation` |
| 6 | Breakpoints and zones | Private draft | `/nirs-course/breakpoints-and-zones` |
| 7 | Limiter case studies | Private draft | `/nirs-course/limiter-case-studies` |
| 8 | Routine and season tracking | Private draft | `/nirs-course/routine-and-season` |

Private means three layers. Page-level noindex, which survives the beta
cutover, so paid content stays out of search permanently. No link from the
landing page, which shows modules 3-8 as "In build". And HTTP basic auth at
the proxy, because noindex controls indexing, not access. Credentials are
stored outside git. Retrieval and proxy configuration live in the private
ops runbook, not in this public document. The auth matcher covers all six
draft paths (3-8). Extend it only if new private pages are added.

## Video production (Fred on camera)

Placeholder blocks in the drafts carry shot lists and private notes-to-self.
Each is swapped for a real player when footage exists. Recorded so far: none.
Outstanding shot lists: twelve.

| Module | Video | Core of the take |
|---|---|---|
| 3 | Finding the vastus lateralis | Landmarking, belly vs IT band, the two common mistakes |
| 3 | Strap tension: wrong, wrong, right | Three live traces side by side at the same easy watts. The tight take stays under a minute, with a warning not to copy it (2026-12-22) |
| 3 | The start-up ritual, real time | One unbroken take, however long it runs, filmed before a real session. Includes the both-channels check on the head unit (2026-12-22) |
| 4 | The baseline session, ridden | The 30-minute protocol at fixed watts, power visible. The references pointed out live with their averaging windows (2026-12-12) |
| 4 | Two sessions side by side | One meaningful comparison, one deliberately meaningless one |
| 5 | A refill trial, ridden | One filming day (2026-12-22). Stage one with normal planned rests: where the curve went flat and how much rest was left, then the next rep's power. Film stage two only if stage one calls for it. Do not pick a day because drift is expected |
| 5 | Two sets, two goals | Quality set with full planned rests against a fatigue-tolerance set with short rests, with rep powers. Reuse both traces in module 7 |
| 6 | The step test, ridden | Grid card in shot. Stages judged from the two short averages, against the easy stages of the same test. A borderline stage stays unreadable on camera, and the extra stage confirms the slide (2026-12-22) |
| 6 | Two tests and a verdict | Same grid, the two-test rule applied out loud, laid against existing power zones. Closes on a real lab chart with the result as it came out (permissioned data only, never mock) |
| 7 | Reading two real sets, out loud | Reuses module 5's two traces. For each: what it suggests, then two alternatives, ending on the next test. Note-to-self: say "I do not know yet" at least once and mean it |
| 8 | The whole workflow, end to end | Ritual with both channels, key session, file check, timestamps checked for gaps, log row. SmO2 falling after the power step is left alone (2026-12-22). Under four minutes |
| 8 | A season, in one screen | A real log with the first five baselines and their range: one number outside with its repeat, one inside. Includes a period where numbers went nowhere and training was still correct (2026-12-22) |

Beyond the videos, the draft lists 12 real traces (T1 to T12) and 5 protocol
cards (recording setup, baseline session, refill trial, step test,
hypothesis) that the paid modules need before release. Three cards can be
drafted now. The recording card waits on Fred's route. The baseline card
waits on his confirmation of the reference definitions.

## Review state

- Fred: full course review pending. The thing to review is the draft as
  revised on 2026-12-22 (`nirs-course-full-text.md`), not the pages. It ends
  with 14 questions for Fred. He answered 1 to 9 on 2026-12-23, apart from
  two small points in question 7.
- Astra and Opus 5.6: reviews delivered 2026-12-22 and worked into the
  draft. The findings map is at the end of the draft. The recording route
  stays open until Fred tests it.
- Codex: full review delivered 2026-12-11, 15 findings, all addressed in
  the draft. That findings map is in the 2026-12-22 backup.
- Modules 7-8: reviewed by Sol (round six, all corrections applied and
  verified live) and by Fable (five consistency fixes, applied). They await
  Fred's complete course review.
- Sol, round one applied: positioning, order, baseline module, limiter
  reframe, softened stance.
- Sol, round two applied: drift fixed by clean rewrite, framework/status
  split, spine qualifier, audience declaration, module 6 evidence boundary.
- Sol, round three applied: module 5 evidence pass. Plateau means the
  trace levelled, not that the muscle is proven full. Refill is framed as a
  useful but noisy cue with a conspicuous uncertainty callout.
  "Resistance" renamed "fatigue-tolerance". Module 2's zones line carries the
  candidate-threshold caveat now. Module 3 fold wording made optically
  honest. Module 4's single-trace claim reconciled with the free tier, and
  its once/twice contradiction fixed. Refresh cadence labelled a coaching
  convention. Draft pages moved behind real access control (basic auth),
  since noindex controls indexing, not access.
- Sol, round four applied: see the 2026-09-01 entry in the log.
- Sol's protected-prose review runs without the credential entering chat.
  The authenticated HTML of all six draft modules (3-8) is exported to
  `../nirs-review-export/` (repo root, not in site/, so it is never pushed
  to the public pages repo). Fred hands those files to Sol directly and can
  delete the folder afterwards.

## Release definition (per module, before paid beta)

1. Evidence pass done (claims within the framework's boundaries).
2. Editorial pass done (Fred's voice, guardrails clean).
3. Videos recorded and placeholders swapped. "Note to self" blocks removed.
4. Protocol card / worksheet exists (Programs-page format bar).
5. Access control verified for the tier it ships in.
6. Fred sign-off.

## Next actions

1. Fred records one 4 x 3-minute session with normal planned rests, on the
   chosen route (Moxy, RideHC, Grepiac), then one with all four
   sensors (January 2027). Then he answers what is left of the questions and
   reviews the draft.
2. Apply the approved draft to the ten pages in `yousuli-web/`. Then run
   `scripts/check-course.py nirs --summary` (course-voice pass) before
   deploying. Then re-check the interactive plan against the pages.
3. Record the twelve videos listed above. Collect the 12 traces and 5 cards
   from the draft's table. Swap placeholders as footage lands. Then decide
   the free/paid cutover mechanics.
4. Payment link and bundling, once the paid arc is complete enough to sell.

## Cutover checklist (the day modules 3-8 go public)

Everything here is correct while the course is private and wrong the moment
it is not. Do none of it piecemeal.

- [ ] Landing page: the eight module rows say "In build" for 3-8 and the
      intro says "The rest are in build". Flip to the real state.
- [ ] Landing page: the "Want the rest" callout says "No payment, no signup
      form". Replace with the actual purchase route (Wix, per Fred).
- [ ] Landing page and the Wix payment page: say that a Grepiac account is
      separate and not included in the price.
- [ ] Module 2's forward link goes to the course index. Point it at module 3
      (marked with a CUTOVER comment in the source). Modules 3-7 already link
      forward. Module 8 links back to the index by design.
- [ ] Module eyebrows say "private draft" on 3-8. Remove.
- [ ] Caddy: drop the `@nirsDrafts` basic-auth matcher, or replace it with
      whatever gates paid access. Page-level noindex on 3-8 stays until the
      paid-access mechanism is decided, then is revisited on purpose.
- [ ] Landing page links to modules 3-8 (currently unlinked while private).
- [ ] Re-run the whole-course text extraction and read it once end to end
      after all of the above. The free pages will then be read in sequence
      with the paid ones for the first time.
