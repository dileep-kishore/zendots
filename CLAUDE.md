# zendots

This is the chezmoi source for macmini, macbook, and tsuki. `AGENTS.md`
links here. The [README](README.md) covers layout, packages, themes,
setup, and application-specific commands.

## Applying changes (agent rules)

Edit managed config in this repository. Give the user its destination path.
Repository-only docs need no apply. Shared skills have a different source
of truth, described below.

1. Preview the changed **destination paths** with `chezmoi diff -r <paths>`.
   The `-r` matters for directories. Check `chezmoi status <paths>` even when
   the diff is empty.
2. Read the diff and apply only those paths with `chezmoi apply <paths>`.
   Never run a bare `chezmoi apply` or its unscoped `just apply` wrapper.
   Include the scoped diff in your report.
3. Repeat over SSH on every reachable host once Syncthing delivers the
   source. Verify the changed source files have matching `shasum` values,
   status shows only expected rows, and the remote diff matches the one
   you reviewed. Apply routine changes without asking.
4. Ask before a diff would discard destination edits, delete files, run a
   `run_` script, change shell startup, SSH or login config, touch secrets,
   or apply a different diff on another host.

Verify the affected tool directly. For example, reload tmux with `prefix + r`.
Add automated tests for dotfiles or shell helpers only when explicitly requested.

## Agent skills

Edit `~/.agents/skills/<name>/` on one host and run `agent-skills.sh sync`.
The wrapper copies home over `dot_agents/skills/`, silently replacing repo-side
skill edits. Use `create-skill` to author a skill. Before committing a behavior
change, run its [blind old/new comparison](dot_agents/skills/create-skill/references/compare-versions.md).

Install through `agent-skills.sh` on one machine only, never bare `npx skills`.
Check the store and enabled Claude plugins first. Skills absent from
`~/.agents/.skill-lock.json` are locally maintained. Select new names
individually to protect local adaptations. Apply the skill destinations on
the other hosts. For a new skill, run `~/.local/bin/link-agent-skills.sh`
there afterward, since scoped apply skips the link hook. Only Claude needs
store symlinks. For runtime pins, removal, and plugin-owned skills, use the
[shared skills guide](README.md#shared-agent-skills).

## Syncthing project folders

Use one host at a time for a synced checkout and wait for Syncthing to report
`Up to Date` before switching. Keep `.git/FETCH_HEAD`, worktree-local Git
state, and transient locks local. Syncthing never transfers `.stignore`.
Use the [work-sync procedures](README.md#synchronization-and-maintenance)
for ignore changes, external worktree handoffs, and conflict cleanup.

## Personal artifacts

Keep personal feature-summary HTML and required assets in the feature’s
ignored `docs/drafts/` folder. Older work may stay in `docs/superpowers/`.
Keep maintained guides, published docs, and product HTML under skills tracked.
Publishing personal artifacts on GitHub requires explicit approval.

After a successful feature merge, preserve the useful summary and its assets,
active work, and anything the user asked to keep. Copy the summary and assets
to the main checkout’s ignored folder before worktree removal if needed.
Record exact scratch paths in task notes. Stop test processes before removing
their output. Completed plans, review and verification reports, scratch data,
logs, and test screenshots are disposable even if linked in chat.
