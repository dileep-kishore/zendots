---
name: catch-up
description: Use when the user says "catch up" or "catch me up" on the work in the current thread or branch, to learn whether it is still needed and where it stands.
disable-model-invocation: true
---

# Catch up

Gets the user back into an old thread's work with a brief they can read in
15 seconds, or proposes clearing the work out when it is no longer needed.
It covers this thread's own branch, PRs, and issues. For work that lives only
in past session transcripts, use `recall` instead. `modernize` owns rebasing
and PR disposition; this skill hands off to it.

Asking to catch up authorizes fetching, reading GitHub, a rebase in a
disposable worktree, and focused checks. Force-pushing, closing a PR or
issue, posting a comment, and settling the thread each need the user's
approval. Gather them into one question at the end rather than asking
step by step.

## 1. Pin the work

Find this thread's branch, PRs, and issues from the conversation, the
checkout, and any handoff note, then fetch:

```bash
git fetch origin
git status --short --branch
gh pr list --head "$(git branch --show-current)" --state all --json number,url,state,isDraft,headRefOid,baseRefName
```

`gh pr list --head` matches by branch name only, so confirm the PR from the
conversation or its head repository. For each of this thread's PRs, run
`modernize` step 1, which pins the PR and fetches its base from the base
repository's remote, often `upstream` in a clone of a fork.

If no branch or PR carries the work, say so and suggest `recall`.

## 2. Decide whether it is still needed

Check live GitHub and the freshly fetched base branch from step 1:

- Was the PR already merged or closed?
- Does the problem still exist on the default branch, or was it fixed,
  removed, or made obsolete by newer code?
- Is someone else further along, with a merged fix or a more complete open
  PR?
- Is it still worth the user's attention?

Choose DROP only when the evidence is clear. A borderline call is CONTINUE.

## 3a. DROP: propose the cleanup

Prepare these, then ask once for approval:

- Close this thread's open PRs and the obsolete issues it opened, each with
  a one-line reason. When closing in favor of someone else's open PR, leave
  the shared issue open for their PR to close, and draft a comment on their
  PR that links ours and asks them to tell the user if theirs will not merge.
- List the processes and resources this thread started (dev servers,
  watchers, tunnels, temporary databases or branches) by their recorded
  handle: task ID, PID after checking its command line, or database or branch
  name. Never select them by port, process name, or pattern. Stopping a
  process this thread started needs no approval; deleting data does. Note
  shared data, unrecorded items, and the user's uncommitted files, and leave
  them alone.

Include settling the thread in the same question. Before posting any
comment, run the checks the global instructions require for PR comments,
such as `linear-track`'s privacy scan. Stop watching the PRs and, in T3 Code,
settle the thread with `t3_thread_organize` as the last tool call only when
the user approved settling and every approved close succeeded; then post a
short receipt. If the user keeps a PR open or any action fails, report it
and leave the thread unsettled.

## 3b. CONTINUE: bring it current

- With a PR, follow `modernize` steps 2 to 4 on the pin from step 1: check base-branch changes for
  conceptual conflicts, choose a disposition, and rebase in a disposable
  worktree with a range-diff and focused checks. A clean rebase does not
  prove the implementation still fits. On REWORK, stop before pushing and put
  the smallest credible rewrite in the brief. The force-push waits for
  approval.
- Without a PR, rebase a copy of the branch tip in a disposable worktree in
  the same way. Leave the branch and the checkout untouched; moving the
  branch to the rebased commit waits for approval. With uncommitted edits,
  say so.

Leave the thread unsettled.

## Output

For CONTINUE, a plain-English brief with no commit logs or diff
play-by-play:

- What this is: one sentence on the problem and why it still matters.
- Where it's at: PR or issue link, what is built, rebase status, and live CI
  and review state.
- What's left: one to three real blockers or remaining tasks.
- Next step: one concrete action or decision, recommendation first, including
  any push that waits on approval.

For DROP, one or two lines of evidence, then the proposed closes, comments,
cleanup, and settling as a single approval question. After they run, a receipt that
lists each action and its result.

Locally maintained. Adapted from tstack's
[catch-up](https://github.com/t3dotgg/tstack/blob/main/skills/catch-up/SKILL.md).
