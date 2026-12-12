# NIRS course: operational status

Page state, URLs, production progress, next actions. Strategy lives in
`nirs-course-framework.md`. Update this file as things ship. The framework
changes only when a decision changes.

The canonical copies are in `site/` (git-tracked, pushed to the yousulipages
repo). The repo-root copies are a working mirror kept identical. Read the
site/ history for diffs.

## Log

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
  al., MSSE 2026, PMID 41121574). The other is the visual running
  breakpoints that failed against ventilatory thresholds (Fernández-Jarillo
  et al., EJAP 2026).
  Defines settled, sliding, unreadable and artefact. Fixes the grid across
  repeat tests. The candidate is one upper anchor, not a zone system.
- Module 7: corrects the "both show up as a low number" physiology, labels
  the cases teaching patterns, and adds a multi-site SmO2/tHb section.
- Module 8: drops the FIT merger recommendation. The merger is
  sequential-only and carries no sensor fields. In its place: record at
  source, then check alignment.

The draft ends with four working sections: revision notes for the
interactive plan (applied), a table of 12 real traces (T1 to T12) and 5
protocol cards the paid modules need, 14 numbered items for Fred, and a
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
| 3 | Strap tension: wrong, wrong, right | Three live traces side by side. The money shot for the module |
| 3 | The 60-second ritual, real time | One unbroken take, filmed before a real session. Now includes the both-channels check on the head unit (2026-12-12) |
| 4 | The baseline session, ridden | The 30-minute protocol at fixed watts, power visible. The references pointed out live with their averaging windows (2026-12-12) |
| 4 | Two sessions side by side | One meaningful comparison, one deliberately meaningless one |
| 5 | A refill trial, ridden | Two filming days since 2026-12-12. First an observe session under planned rests, then a trial session with rests run to the flattening under a pre-set five-minute alert. Show the next rep's power as the thing that decides. Keep a cap-without-flattening in the edit if one happens. Note-to-self: film on a day the drift shows, do not fake it |
| 5 | Two sets, two goals | Quality set with level tops against a fatigue-tolerance set with deliberate drift. Reuse both traces as module 7 case material |
| 6 | The step test, ridden | Grid card in shot. Settling against sliding judged on the last two minutes of each stage. An unreadable stage left unresolved on camera. Fred's real breakpoint stays in even if unflattering (2026-12-12) |
| 6 | Two tests and a verdict | Same grid, repeatability side by side, laid against existing power zones. Closes on a real lab chart with the result as it came out (permissioned data only, never mock) |
| 7 | Reading two real sets, out loud | Reuses module 5's two traces. For each: what it suggests, then two alternatives, ending on the next test. Note-to-self: say "I do not know yet" at least once and mean it |
| 8 | The whole workflow, end to end | Ritual with both channels, key session, file check, alignment check at the first hard effort, log row. The FIT merge step is gone (2026-12-12). Under four minutes and deliberately boring |
| 8 | A season, in one screen | A real log across a block with the protocol version column. One material change judged against the spread of matched repeats, one inside-the-noise change. Includes a period where numbers went nowhere and training was still correct |

Beyond the videos, the draft lists 12 real traces (T1 to T12) and 5 protocol
cards (recording setup, baseline session, refill trial, step test,
hypothesis) that the paid modules need before release. Three cards can be
drafted now. The recording card waits on Fred's route. The baseline card
waits on his confirmation of the reference definitions.

## Review state

- Fred: full course review pending, now that all eight modules exist. Since
  2026-12-12 the thing to review is the revised draft
  (`nirs-course-full-text.md`), not the pages. Its "Unresolved, for Fred"
  list has 14 items. The recording route (item 4) and the reference
  definitions (item 6) block the most downstream work.
- Codex: full review delivered 2026-12-11, 15 findings, all addressed in
  the draft. The findings map is at the end of the draft.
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

1. Fred reviews the revised draft and answers its 14 open items (the
   recording route and the reference definitions first).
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
