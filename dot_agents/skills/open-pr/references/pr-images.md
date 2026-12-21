# PR evidence

Keep screenshots out of Git. Leave `pr-assets`, older image branches and
historical links intact. Use T3's PR tools where available, including
`pull_request_read` with `artifacts` and `pull_request_update` for body edits.
Use the CLI for operations the host lacks, such as uploading files.

## Prepare

Record the full tested commit ID. For visual evidence, use real captures
of that build, label the baseline and retake captures if the result changed.
Keep files in ignored storage.

- For a small change or a large gallery, write a short Markdown report with
  the review question and captioned screenshots. Keep the images beside
  the report and use meaningful alt text, such as `![Previous layout](./before.png)`.
- For an interactive comparison or walkthrough, follow
  [html-artifact's GitHub export](../../html-artifact/SKILL.md). Build a
  separate page from verified facts and selected visuals, even when a local
  summary exists. Publishing a personal draft requires explicit approval.
  Never upload the draft folder.
- For an explicit request for inline screenshots, use the Inline command
  after the same privacy and revision checks.

Before each write, follow [PR prose](pr-prose.md). Inspect every image,
embedded asset and its metadata for sensitive content. Strip private details
or recapture. Run `~/.agents/skills/linear-track/scripts/repo-link.sh scan
--text FILE` separately on each outgoing document, the final PR text and a
list of artifact names, attachment paths and alt text. Proceed only on exit
0. An upload itself publishes data, even if a later step fails.

## Publish after the PR exists

Set `pr` to the PR URL and `sha` to the full tested commit ID. Confirm the
live head matches before publishing and again before linking. If it moved,
recheck the evidence against the new head first. For updates, find existing
reports across commits with `gh pr-artifact list "$pr" --commit all`. Check
the author, name, type and latest contents before replacing your own report.
Reuse its name and type for a new version. Preserve others' edits.
Keep the complete report and all intended images on each refresh.

Use the applicable command from the report directory. The extension is
`github/gh-pr-artifact`. Repeat `--attach` for each Markdown attachment.
HTML embeds its assets.

```bash
gh pr-artifact publish "$pr" --commit "$sha" --name "Visual comparison" \
  --body-file report.md --attach ./before.png --attach ./after.png
```

```bash
gh pr-artifact publish "$pr" --commit "$sha" 'review.html#Implementation walkthrough'
```

Read the published artifact by number. If needed use
`gh pr-artifact view "$pr" "$number"`. Verify the author, name, type, commit,
full body and every attachment URL. A truncated preview cannot establish completeness.
Check the rendered result when available and report any unverified rendering.
Link the verified artifact at `$pr/artifacts/$number` with a short prompt
under the relevant Solution paragraph.

## Inline

When requested or when the reviewer cannot use artifacts, place the local
Markdown references in the PR body under the relevant paragraph. Save the
merged body beside the images, then use native GitHub attachments.

```bash
gh pr edit "$pr" --body-file body.md --attach ./before.png --attach ./after.png
```

## Preserve the PR

Immediately before any body edit, reread the live body, merge others' edits
and repeat the privacy check. Keep all template sections, especially
`## Check in the UI` and its release steps. Replace affected links in place.
Read back the result and check that every local image reference became a
GitHub attachment and unrelated text survived.

A nonzero exit can mean a partial upload. Inspect saved state before retrying,
repair missing media and avoid duplicate uploads. If artifacts are unavailable,
use Inline for approved screenshots unless the user ruled it out. If HTML or
media cannot be published, keep the files local, flag any stale references
and report the gap. Never fall back to an image branch.
