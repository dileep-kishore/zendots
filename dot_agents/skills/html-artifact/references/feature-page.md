# Feature page

The one page the user reads for a feature, instead of its spec and plan. Write
it when the build is done, or once the spec is settled when the user asked only
for a spec, and update that same page in place if a build follows. Its job is
the design at a glance: what the feature is, how it works, what was decided
and by whom, and how anyone will know it is done. It leaves out the details
the spec holds.

Put it at `docs/drafts/<date>-<feature>/summary.html`, which the global
gitignore covers, or in the project's established ignored artifact folder,
with its diagram specs beside it. Link the spec and plan by path in the meta
line; never copy them in.

## Core sections, always in this order

The `id`s and short TOC labels are fixed, so every feature page reads the same
way. Headings stay claims about this feature, per [writing.md](writing.md).

| # | `id` and `data-toc` | Content | Visual |
|---|---|---|---|
| 0 | header | Title is the feature's name. Meta line: `date · Design \| In build \| Built · spec path`. Lead: what it does, for whom, and why now, in three sentences | `.tiles`: stage, done checks passing (`n of m`), open decisions, spec changes during the build |
| 1 | `decide` "Waiting on you" | Only what needs the user's call, each with its recommendation; the delivering reply repeats the same numbers | Numbered open decisions ([components.md](components.md#open-decisions)), or one sentence: "Nothing waits on you." |
| 2 | `how` "How it works" | The architecture, or for science and algorithm work the data and algorithm flow. Two or three sentences only | A graph-spec diagram ([diagrams.md](diagrams.md)), required, the first figure on the page |
| 3 | `decisions` "Key decisions" | The choices that shape the build: decision, chosen option, the alternative rejected, why, and who chose it | Table; `who` is a tag: `you` (blue), `agent default` (peach), `review` (mauve). Choices made after the user's answers come first, each with how to switch, then undiscussed agent defaults. At most 8 rows; the rest go in an evidence disclosure |
| 4 | `done` "Done checks" | The spec's done checks: check, kind (known answer, reference, property, real-data run, degenerate input, or app run from empty state), the command, status, evidence. Evidence keeps the observed answer in a few words ("12 of 12 rows match") beside the revision checked, so it survives cleanup of logs | Table with `.status` dots: `planned`, `pass` (good), `fail` (bad); evidence names the revision checked |
| 5 | `not-doing` "Not doing" | What is out of scope, and why when it is not obvious | `.not-doing` list |

Add `risks` "Risks and review" between Done checks and Not doing only when a
design review ran or a real risk exists: the review's verdict in one line,
then the two or three risks that matter, each with its mitigation, in one
`.callout`, with full findings in an evidence disclosure.

After the build, add What changed. It sits right after Done checks, beside the
results it explains:

| # | `id` and `data-toc` | Content | Visual |
|---|---|---|---|
| 6 | `changes` "What changed from the design" | Each spec amendment made during planning and the build, with its reason; corrections to a done check or to the user's requests first | Status ledger (`done`, `changed`, `dropped`, `deferred`) |

## Optional sections

Add one only when the feature needs it, placed after the core section it
supports: a UI mockup after How it works; one results chart per question for
science work after Done checks; interfaces or data shapes as a code block in
an evidence disclosure under Decisions; duration lanes after What changed when
measured times exist.

## Detail

The core fits about two screens at 1400x900. Everything that supports a
claim without being the claim (interfaces, file lists, full review findings,
raw check output) goes in `details.evidence` blocks. Numbers go in tiles and
tables, not prose. A section with nothing to say keeps its heading and one
sentence saying so; it is never padded.

## Updating a spec-only page after a build

Edit `<main>` in place. Change the stage in the meta line and the tiles, fill
each done check's status and evidence with the revision checked, add What
changed, and refresh Waiting on you, and Risks when the page has it. Do this
after the last review fixes and before any workspace cleanup deletes the
ledger the amendments came from.

[`assets/feature-example.html`](../assets/feature-example.html) is a complete
page at the Built stage.
