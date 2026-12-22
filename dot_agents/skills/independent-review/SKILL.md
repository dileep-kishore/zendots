---
name: independent-review
description: Use when independently reviewing a PR, branch, or working changes, auditing a repository or folder, or when the user asks for a total, deep, or council review or project instructions require an independent review.
---

# Independent review

Coordinate a fresh, read-only review without passing along this conversation or
your conclusions. Finders hunt for bugs, a fresh verifier tries to refute each
finding against the code, and you triage what survives. You own scope,
briefing, completion, and triage.

## Choose the review

Use the user's target, reviewer, and intent. Infer routine missing details from
the checkout, PR, or spec and state the assumptions. Ask only when ambiguity
would materially change the review.

Finders fill the seats of a tier from the ranked roster in
[references/reviewers.md](references/reviewers.md), which skips the model
family that wrote the change and gives each reviewer's launch route.

- **Tier 1**, the default: one finder, GPT-6.3 Astra when Claude wrote the
  change and Claude Opus 5.6 when Codex wrote it.
- **Tier 2**: two cross-family finders, adding Gemini 4 Neon, plus Claude
  Sonnet 5.5 when Claude wrote the change. The Gemini seat tries Neon on the
  work account, Neon on the personal account, Carbon on the work account,
  then Carbon on the personal account, and skips the personal steps while
  Antigravity is work only.
  Move up to it without asking
  when the change is large (roughly 1,000+ changed lines) or touches
  authentication, authorization, persistent data or migrations, money, or
  concurrency; for a standalone design review; and when the user asks for a
  dual, total, pair, or deep review.
- **Tier 3**, the council: three finders, adding Grok 4.7 to tier 2's
  cross-family pair, with the same Gemini fallback order. Only
  when the user asks for a council, and for every spec review `plan-feature`
  starts.

Shape is separate from tier. Each finder reviews the whole scope by default.
**Deep** review instead gives each finder one lens from
[references/lenses.md](references/lenses.md), split across the tier's
reviewers; use it when size or risk moved the review to tier 2, or when the
user asks for deep. A **design review** of a spec or design document before
planning follows [references/design-review.md](references/design-review.md).
State the tier, shape, and reason.

Wait and triage by default. If the user requests a background handoff, return
the run handles, brief/report paths, and how to retrieve results, then stop.

A reviewer or model the user names takes the seat over the roster. Do not
silently substitute it: if it is unavailable, explain the limitation and ask
whether the available alternative is acceptable. An unnamed seat follows the
roster's fallback rule. Two agents using the same model are independent
contexts, not a cross-model review.

## Pin the scope

Distinguish a change review from an explicitly requested repository or folder
audit. Record that kind in the intent supplied to finders and verifiers. For an
audit, use [references/repository-audit.md](references/repository-audit.md).
An audit can report existing defects in its named scope, even on a clean tree.
A design review is a third kind; its finding and verifier gates replace the
code-centred ones, as [references/design-review.md](references/design-review.md)
describes.

Settle the target's checkout first, as the bullets below describe. Then run
the missing-file check in [references/review-rules.md](references/review-rules.md)
in that checkout, before recording HEAD, since it can add a `REVIEW.md`
commit. A PR checkout whose only commit past the PR head is that
approval-marker commit still matches the head.

Record the absolute checkout path, HEAD, target, and relevant project standards.
Respect explicit file or staged-only scopes rather than widening them.

When the change was built from a spec (`plan-feature`), copy the spec's
decisions and done checks into the intent as requirements, with the spec's
path, so finders check the build against what the user asked for.

- **Working changes:** inspect staged and unstaged changes with `git diff HEAD`
  and untracked files with `git status --short --untracked-files=all`. Untracked
  files count even when the tracked diff is empty. For an unborn HEAD, inspect
  the index and working files directly.
- **Branch:** resolve the requested base and HEAD to commit IDs, compute their
  merge base, and review the diff from that merge base to the pinned head.
  Infer the base from PR/default-branch metadata, not a hard-coded branch name.
- **PR:** read its base, head SHA, and intent. The intent includes the
  issues it closes (`gh pr view <number> --json closingIssuesReferences`,
  then `gh issue view` on each): copy their requirements and acceptance
  criteria into the intent. An issue the PR body only mentions is a
  candidate: include it only when its text describes this change, and say
  which you included. Confirm the checkout matches that
  head before reviewing. If it does not, prepare an isolated checkout when
  authorized or ask; never switch the user's checkout without authorization.
  Resolve the PR base from its repository, accounting for forked PRs.
- **Repository or folder audit:** pin the current tree and named scope as
  [references/repository-audit.md](references/repository-audit.md) describes.
  A diff or last commit does not define this target.
- **Design document:** pin the spec, its intent file, and the rules, earlier
  specs and code it touches, as
  [references/design-review.md](references/design-review.md) describes.

A repeat review of a branch or PR target already reviewed in this session
covers only the commits since the previously pinned HEAD, unless the user
asks for a full review. Working-change targets always get a full review:
their fixes are usually uncommitted, so a commit range from an unchanged HEAD
would be empty. A force-push, a changed base, or changed review rules break
the commit range, so they get a full review too, with one exception: after a
rebase with no conflict edits, when
`git diff <old-base> <old-head> | git patch-id --stable` matches the same
command on the new base and head, and `git diff <old-base> <new-base>`
touches no reviewed file and no caller of a symbol the change adds, alters,
or deletes, the earlier review still covers the patch. Say so, carry the
ledger forward, and review only commits added since. When either check is in
doubt, review in full. Every repeat review
reconciles the findings ledger, as described under Verify findings.

For committed branch/PR reviews, check for pre-existing dirty files even when
HEAD matches. Use a clean isolated checkout or read all surrounding context
from the pinned commits; do not mix local edits into a committed review.

For unspecified "current work" in a change review, use dirty changes if present,
otherwise the current PR or branch comparison. Stop for an empty scope only
after checking untracked files where applicable. Repeat audits cover the full
named scope unless the user limits them.

Collect standards and review rules as
[references/review-rules.md](references/review-rules.md) describes, including
any `REVIEW.md`, from the revision the change starts from.

Keep the reviewed state stable until finders and verifiers finish. Record the
diff and untracked file contents or hashes outside the checkout, then compare
them and HEAD before triage. If they changed, identify the stale coverage and
rerun the affected review or report it as incomplete. A clean status alone
cannot detect commits made during review. Do not copy secrets into briefs or
artifacts; record hashes, or redact, for files that hold credentials.

## Brief and launch finders

Create a private temporary directory outside the checkout with `mktemp -d`.
Finders and verifiers never delete their scratch files, so remove this
directory yourself once the review and its repeat reviews are done.
Fill [references/review-brief.md](references/review-brief.md) with the intent,
pinned scope, standards, and a per-finder report path and completion token.
`{LENS}` is the finder's lens for deep review; otherwise "Full review: cover
every step of the process." A design review fills `{LENS}` and the finding
and verifier gates from its reference. `{SAVED_INPUTS}` lists the saved
command output a finder without shell access reads instead, and is empty
otherwise. Append a user-requested focus verbatim. Every
finder gets the same substantive brief apart from its lens. Do not include
your suspected findings, preferred solution, implementation chat, or another
reviewer's report.

Launch each finder by the route
[references/reviewers.md](references/reviewers.md) gives for the current host:

- **T3 Code:** `delegate_task` with the roster's target, one task per finder,
  Gemini finders included. Gemini finders always get the context bundle,
  and fall back to the `agy` CLI as the roster's Gemini section says. Codex
  seats start on the work account and move to the personal account, and
  Antigravity seats stay on the work account, as the roster's Accounts
  section says.
- **Native subagents:** for a seat in the coordinator's own family, except a
  Astra seat, which launches on a chosen account as the roster's Verifiers
  section says. Start with
  no inherited conversation, supplying only the brief and checkout. Use
  read-only permissions when supported. Reviewers should perform their own
  review without recursively launching reviewers.
- **External processes:** the roster's CLI command, after checking the
  installed CLI's help. Use a fresh noninteractive invocation, explicit cwd,
  and read-only controls where available. Pass the brief through a file,
  not shell-interpolated user text. Do not resume an implementation session or
  disable permission checks to get a review running. Launch Claude as
  `env -u ANTHROPIC_API_KEY claude -p ...`: with that variable set, the CLI
  bills the API key instead of the claude.ai subscription.
- **Installed provider helpers:** use their documented public entrypoints only
  when their scope, context isolation, and output contract fit this request.
  The Codex plugin's review commands and built-in `/code-review` skills use
  their own briefs and output rules, so they cannot replace the finder brief
  here. Do not call the Codex plugin's private rescue runtime from another
  context.

Use whichever native tools or installed CLIs are actually available. If no
independent launcher is available, report that blocker rather than presenting
your own review as independent.

## Wait for completion

Keep a handle and separate raw output for each finder and verifier. Use native
task/process completion plus its final report when available. For interactive
sessions, require the brief's unique completion token as the report's last
line; terminal idle or a nonempty file alone does not mean the review finished.

Set a deadline appropriate to the review size, normally up to an hour. Native
subagents and harness-tracked background tasks notify on completion; do not poll
them. Start external CLIs in the background or with a timeout well under the
shell tool's cap, since a killed shell call kills the reviewer mid-run. Then
poll: wait a bounded interval, check the report for the token, repeat until it
appears or the deadline passes. At the deadline, report incomplete work and its
handles. Do not silently abandon owned processes; stop them when cancellation
is authorized, or explicitly hand them off. Preserve reports for inspection.

Wait for every finder before verification. If one fails, label the review
partial and name the lens or reviewer whose coverage is missing.

## Ground citations

Before merging anything, check every path, line range, and quote each
finder report cites, as [references/grounding.md](references/grounding.md)
describes. A report with 2 or more ungrounded citations is quarantined: its
findings still go to verification, its coverage and score do not count, and
its seat relaunches by the roster's fallback at once. A grounding miss never
refutes a finding.

## Verify findings

You wrote or own the change, so do not judge findings yourself. First merge
duplicates by underlying failure: two findings on one line with different
failures stay separate, and one failure reported from two places is one
finding that keeps both attributions and each source's grounding result. A
failure raised by both Astra and Sonnet is verified per source first, as the
roster's verifier rule says.
Then verify each finding in a fresh context with
[references/verify-brief.md](references/verify-brief.md):

- One verifier per P0–P2 finding, in parallel; P3 findings share one verifier,
  which receives that batch and no other findings. A finder report's
  findings whose citations are all ungrounded also share one verifier.
- Fill the verify brief's `{GROUNDING}` with each grounding miss for its
  finding, with the command and its output, or `None`.
- Launch verifiers like finders, with no inherited conversation. Pick each
  one by the roster's verifier rule: never from the finding reviewer's family,
  and never a finder-only model.
- Give each verifier its finding verbatim with the scope, intent, rules, a
  report path and completion token, and its own scratch directory inside the
  private temporary directory, not other findings, other reports, or your
  opinion.
- A verifier that fails or misses the deadline leaves its finding UNVERIFIED,
  never refuted. Rerun the verifier once for an UNVERIFIED P0 to P2 finding
  before triage.
- Check each REFUTED verdict's refuting citation by the same rules. An
  ungrounded one makes the verdict UNVERIFIED; rerun that verifier once,
  whatever the severity.

### Findings ledger

A repeat review must not lose an unfixed finding because the new commits are
clean. After the first triage on a target, write `ledger.md` in that run's
private directory, and reuse it for every later review of the target in this
session. One row per finding: ID, location, title, verdict, state, the
evidence for that state, the base of the comparison it was found in, and the
HEAD it was last checked at. CONFIRMED,
PLAUSIBLE, and UNVERIFIED findings start `open`. REFUTED ones start
`dismissed` with the refuting file:line, or `dismissed (ungrounded)` when
the only failing gate was a missing citation, and a finding the user
dismisses records the user's reason. Triage moves a finding the fix bar
declines to `declined` with its reason.

Never give the ledger to finders: they review unseeded. Reconcile it after
they finish, while merging duplicates:

- An open finding whose code the reviewed change touched goes to a fresh
  verifier. Its brief pins the current HEAD but diffs from the finding's
  recorded base, so the introduction gate judges it against the change it
  was found in, not only the new commits. CONFIRMED or PLAUSIBLE keeps it
  open. REFUTED marks it `fixed` only when the refuting file:line is a guard
  or fix in the current code. A refutation on scope alone keeps it open. A
  commit message saying it is fixed is not evidence.
- An open finding whose code did not change stays open, without
  reverification, and the report lists it as carried forward.
- A new finding with the same failure as an open one is that ledger finding,
  verified once, keeping its ID.
- A new finding with the same failure as a dismissed or declined one is not
  raised again unless the new code makes it worse or a changed intent now
  covers its trigger. List a dismissed one with REFUTED findings as
  previously dismissed, with the reason; a declined one stays once in the
  follow-ups as previously declined. A `dismissed (ungrounded)` finding
  suppresses nothing: a new grounded finding of that failure is verified as
  new.

Update the ledger after triage.

## Triage and report

Read every report and verdict in full. Overrule a verdict only with code
evidence and say so. Agreement between finders raises rank, not certainty; a
finding from one finder may be the most serious. Apply the verification
trigger in [references/grounding.md](references/grounding.md), then take
coverage, Requirements marks, and scores only from reports that are not
quarantined.

For a change review, name the fact or facts the change is safe because of,
such as "this call only drops cache entries that are already dead". For each,
give the `verify-this` evidence level it reached and the check behind it,
running a cheap check yourself when one exists, or mark it unproven. An
unproven safety fact is a coverage gap and refutes no finding.

When this review ran as a step of your own build, keep the account below in a
private report file. Tell the user the verdict in a sentence, what you fixed in
a sentence, each finding left open or declined and why, and any seat that
failed, fell back or needs a sign-in. When the user asked for the review, the
findings are the answer, so present them.

Present a one-line verdict, then the safety facts, then CONFIRMED findings,
then PLAUSIBLE and UNVERIFIED ones labeled with the step left unproven, most
severe first. Declined findings appear only in the follow-ups. Give
each its location, trigger, evidence and its method (source trace, executed
reproduction, or both), repro, smallest fix, and finder and verifier
attribution. On a repeat review, list ledger findings carried
forward or newly fixed after them. List REFUTED findings one line each with
the refuting file:line, and declined findings one line each as follow-ups
with the fix bar's reason. Then coverage: the tier and shape, each seat's
reviewer and route, any seat that fell back or was quarantined and why, the
ungrounded citations per report, the concern map, lenses run or skipped, what no one
could verify, whether the approved `REVIEW.md` override applied, and each
Human review path the change touches or the audit includes. Link the unchanged raw reports; show them verbatim if
requested. Do not impose a finding quota or manufacture findings for balance.
End with the score line and append the calibration rows, both as
[references/reviewers.md](references/reviewers.md) describes.

When a refuted or user-dismissed finding's reason, or a confirmed finding's
mistake, has come up before in this repository, propose a precedent or a
source fix as [references/review-rules.md](references/review-rules.md)
describes. A source fix stops the next agent repeating the mistake: prefer
removing the wrong path, then a type, then a lint or CI check, then a test,
and fall back to a written rule only with the reason. Write it only after
the user approves.

A review request does not authorize fixes, commits, or pushes; without one,
present the findings for decision. When fixes were requested, or the global
instructions run this review after a build, the fix round runs without asking
the user which findings to take: apply the fix bar below and report what was
fixed and what was declined. A design review of a spec fixes as
[references/design-review.md](references/design-review.md) says instead.

### Fix bar

A verifier settles whether a finding is real, not whether it is worth code,
and reviewers pull toward edge cases. Fix a CONFIRMED or PLAUSIBLE finding
when one of these holds:

- it is P0 or P1;
- it is P2 and its trigger is reachable in the use the intent describes;
- its smallest fix deletes or narrows code, or changes about 10 lines or
  fewer in one file.

Decline the rest: P3 findings, triggers outside the intended use (extreme
sizes, input the intent does not accept, interleavings no real caller
produces), and requests for extra tests, guards, compatibility work, or
refactors. Set each to `declined` in the ledger with a one-line reason and
list it under follow-ups in the report. A PLAUSIBLE P0 or P1 left unfixed
stays `open`, and so does a P0 to P2 finding that stays UNVERIFIED; the report
names them.

Count added lines as the insertions in `git diff --shortstat` against the
base, limited to the review's paths, plus the lines of the untracked files
the review covers. Fix in severity order. P0, P1, and intended-use P2
findings are always fixed. A finding fixed only because its fix is small (the
third condition) is fixed only while the round's fixes add at most a quarter
of the reviewed change's added lines or 40 lines, whichever is larger; past
that, decline it with the reason "fix budget" unless the fix only deletes
code. Make each fix the smallest change that resolves the verified failure,
preferring one that deletes or narrows code.

When the fix for a CONFIRMED finding touches more than one file, send it to a
fresh verifier as a fix check
([references/verify-brief.md](references/verify-brief.md)). A defect a fix
check reports goes through the same bar, without another fix check or review
round; a further full review needs the user's request or a concrete new
concern. After each fix, update the finding's ledger row: `fixed` with the
fix's file:line and the check or verdict that proves it, or still `open`.

Locally maintained. Inspired by the neutral reviewer briefs in
[gpt-review](https://github.com/davidondrej/skills/blob/main/skills/gpt-review/SKILL.md)
and [fable-review](https://github.com/davidondrej/skills/blob/main/skills/fable-review/SKILL.md),
and the dual-review workflow in
[total-review](https://github.com/davidondrej/skills/blob/main/skills/total-review/SKILL.md).
The bug bar follows the OpenAI Codex review rubric; find-then-refute follows
Anthropic's code-review plugin, Juror, and Trail of Bits' fp-check.
