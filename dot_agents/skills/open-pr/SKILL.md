---
name: open-pr
description: Use when finished work on a branch should become a pull request — "open a PR", "create a PR", "make a PR", "put this up for review", "ship this". Not for answering review on a PR that already exists.
---

# Open PR

A description written from the diff states what changed. The session knows why:
what the user asked for, which constraint shaped the code, what was left out on
purpose. This skill spends that context before it is lost, then commits,
pushes, and opens the PR without stopping: asking for a PR authorizes those
steps.

The description exists for one reader: a reviewer with the diff open, and later
someone running `git blame`. It states the problem, the solution, and the
context that reader needs to review the change. Nothing else.

Answering review on an existing PR is a different job: use `babysit-pr`.

## 1. Survey

```bash
base=$(gh repo view --json defaultBranchRef -q .defaultBranchRef.name)
git status --short
git branch --show-current
git log --oneline "origin/$base"..HEAD
gh pr view --json number,url,state,title,body 2>/dev/null
```

A PR already open for this branch means updating its title and description, not
creating a second one. Its live body may hold text others added since it
was written, such as a reviewer's migration note or a linked issue. Compare
it with the full base-to-head diff: rewrite the sentences the branch now
contradicts, and keep everything else, unless the user asked for a rewrite.
Read the body again just before `gh pr edit`; if it changed since the
survey, merge those edits too.

`base` is the branch this work forked from, not always the default: an open
PR's base, or the base a calling workflow already settled, wins over the
default above. Use it for every
`origin/$base`, the survey's `git log` included, and pass it to
`gh pr create --base`.

On the default branch or a detached HEAD, branch before committing:
`git switch -c <type>/<name>`. A T3 Code worktree (under `~/.t3/worktrees`)
keeps the branch T3 created; if HEAD is detached there, stop and report it
instead, because T3 does not notice a new branch.

Steps 2–5 plan and draft; step 6 checks for the few reasons to stop, and
step 7 carries the plan out.

## 2. Plan commits for pending work

Group pending changes into self-contained commits: one complete logical change
each, carrying its own tests and docs, not split by file or by the order the
work happened. Draft the subjects.

## 3. Plan a regroup only when it persists

```bash
gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed
```

Squash-merge only: skip this step, say so in one line, and spend the effort on
the description instead, since it becomes the merge commit message.

Otherwise scan for commits that cannot stand alone: subjects like `wip`, `fix
typo`, `oops`, `address feedback`, lint-only changes, or several commits
touching the same files for one purpose. Ten commits that each do one complete
thing need no regrouping. Three where two repair the first do.

Draft the exact fold:

```
3 commits → 2
  a1b2c3  feat(auth): add token refresh
  d4e5f6  fix typo               fold into a1b2c3
  g7h8i9  fix(auth): expiry      keep
```

Plan to rewrite only commits absent from the remote. A pushed commit stays as
it is; say so rather than rewriting shared history.

## 4. Harvest the description

The commits give the what. The session supplies the rest, and each fact earns
its place by one test: it changes how the reviewer reads the diff, or what they
check. What passes:

- the problem or request that started the work
- a constraint from the user that shaped the code
- a rejected alternative, only when the reviewer would otherwise propose it:
  name it and why it lost, in one sentence
- what was deliberately left out, and why
- a risk the diff does not show: a cache that will not invalidate, a manual
  step after merge, a licence or trademark question

Describe the result as it stands on the branch, in the present tense. How the
work got there is the session's, and stays there: tools and mockups used,
options considered along the way, drafts, bugs found and fixed before the final
commit, counts of things that changed, opinions on taste.

A verification claim needs a command that actually ran in this session with
visible output. No run, no claim, and never "tests pass" from memory. When
nothing ran this session, run the project's checks against the working tree
now, rather than leaving Verification empty; a failure is a finding to fix or
report, not something to omit.

When the session lacks the why (resumed, handed off, invoked cold), build what
the commits support, leave the motivation out rather than invent one, and say
in the report that it is missing.

## 5. Compose

A repository template at `.github/PULL_REQUEST_TEMPLATE.md` or
`.github/pull_request_template.md` wins: fill it instead of using the body
structure below, then apply the final writing pass in this step.

Title names the main change, in the style of the commits, under 70 characters.
Prefer what the change achieves over how it does it, with a number only when
the session measured it:

```
perf(server): negotiate permessage-deflate on the websocket   # mechanism
perf(server): cut websocket frame size by 70% with deflate     # outcome
```

Body, in order:

1. **Problem** — one to three sentences on what was wrong or missing.
2. **Solution** — one short paragraph per logical change, in commit order: what
   it does and the one decision the reviewer needs. The diff shows the detail;
   the paragraph says what it achieves.
3. **Verification** — one line per command that ran: the command and its
   result. When `independent-review` ran on this change, add its
   `Independent review,` score line, and name each P0 to P2 finding its
   ledger leaves `open`. When the global instructions require a review of
   the change and none ran, run `independent-review` before opening the PR.
   When the user said to skip the review, write "Independent review: skipped
   at the owner's request." A change that needs only a self-check gets no
   review line.

Then, only when real, one sentence each: what was left out and why, a risk the
diff does not show, a related issue, and how to undo the change when
`git revert` alone would not (state applied on another host, deleted files, a
migration, external state). Never an empty section. Never a
file-by-file summary.

A request to open a PR covers evidence made for its reviewers. Choose the
format without another approval round. Follow the user's scope and the
repository's publication rules. Skip the artifact if the description alone
answers the review question.

- For a small UI change, use a Markdown artifact with captioned screenshots.
- For a substantial UI change, build an interactive HTML comparison of the
  same screens before and after. Focus on what reviewers need to judge.
- For a complex architecture change or large refactor, use an HTML
  walkthrough when a diagram, trade-offs or review order will help.

Keep personal drafts local. Follow [PR evidence](references/pr-images.md)
for preparation, privacy checks, publication and native inline attachments
when requested or when artifacts are unavailable. Leave placeholder links
out of the body.

Keep it to what a reviewer can read before opening the diff. A PR with more
logical changes gets more Solution paragraphs, not longer ones. Under three
paragraphs, prose with no headings; past that, headings.

Read the body once more as the reviewer and cut every sentence that does not
change how they read the diff or what they check. Then check the title and
body against [references/pr-prose.md](references/pr-prose.md), including its
scan for secrets and private details.

When the branch carries someone else's commits, keep their authorship and
trailers, and credit them in the description, as `modernize` step 5
describes.

## 6. Stop only for these

Proceed without asking unless one of these holds; then show the plan and the
reason, and wait:

- the user asked to see it first ("draft it", "let me check before you push")
- a pending file looks like a secret, credential, or large generated artifact
- a change you cannot place in any planned commit, which may be someone
  else's in-progress work
- the fold would rewrite a commit that is already on the remote

One more stop runs a skill instead. When the missing-file check in
[review-rules](../independent-review/references/review-rules.md) prints
`missing`, switch to the work branch (step 1) and run `write-review-md`
before step 7. Its commit joins the PR, so the review bots read the file on
their first round; add one Solution sentence for it.

## 7. Commit, fold, push, open

Make the planned commits. If a hook rejects or rewrites one, fix it and
commit again; do not skip hooks. Then fold with a scripted todo, since the
harness cannot open the rebase editor. Before the push, in every repo, scan
the branch name, the outgoing commits and the lines they add, and the draft
title and body (written to a file) for Linear issue IDs and links; Linear is
the user's private tracker. Push only when the scan exits 0, as
`linear-track`'s opening section says.

```bash
GIT_SEQUENCE_EDITOR="sed -i.bak -e 's/^pick d4e5f6/fixup d4e5f6/'" git rebase -i "origin/$base"
~/.agents/skills/linear-track/scripts/repo-link.sh scan --base "origin/$base" --text <draft file> || exit 1
date -u +%Y-%m-%dT%H:%M:%SZ   # note it: the push time for step 8
git push -u origin HEAD
gh pr create --base "$base" --title "<title>" --body "<body>"   # existing PR: gh pr edit
```

`gh pr create` uses GraphQL. When that rate limit is spent, open the PR
through REST instead:
`gh api repos/<owner>/<repo>/pulls -f title=<title> -f head=<branch> -f base="$base" -F body=@<file>`.

When the work has a Linear issue (named in the request, or tracked in a
linked repo), move it to In Review with the PR link, as `linear-track` step 4
says.

Once the PR exists, publish and verify the prepared evidence against its
tested head and add the direct links per [PR evidence](references/pr-images.md).
Skip this step when there is no evidence to share.

Tell the user the URL, what the PR changes for them, each `REVIEW.md` Human
review path it touches, any commits you folded, and anything skipped:
regrouping declined, verification or evidence missing, motivation the session
lacked, a `REVIEW.md` interview skipped or declined. The commit list and
artifact links are in the PR, so leave them out.

## 8. Hand over to review

Unless the user asked only to open the PR, continue with `babysit-pr` from its
step 1, passing that push time as `--since`. When this run will still stack
another PR on this one, report the URL and build the next PR instead: fixes
to a lower PR restart checks on every PR above it. Once the top of the stack
is open, babysit each PR from the bottom up. It waits for the review bots this
push triggered, and stops about three minutes after the push when none
appear.
