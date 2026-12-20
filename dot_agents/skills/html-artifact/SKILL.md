---
name: html-artifact
description: Use when the user asks for an HTML artifact or HTML page of a plan, workflow, analysis, comparison, or results, to visualise one as a web page, or for an interactive figure or explorer, in a page or inline in a T3 thread. Produces one concise, visual, house-styled HTML file from the template; not for Markdown documents.
---

# HTML artifact

One self-contained page in the house style: a sticky table of contents on the
left, a lead paragraph, and sections that show their point with a diagram,
chart, table, or tiles before they say it in prose. The template is fixed; you
supply content and visuals only. A figure may be interactive: sliders, toggles
and hover readouts drawn by the template's own runtime, or a declared row
widget whose controls move its counts, chart and table. Interactivity is
one-way: the reader explores the page and answers in chat.

## 1. Collect

Read every source the ask names (plan, spec, results, transcript) in full.
Done when you can state the page's single claim in one sentence.

## 2. Outline

The title names the subject. One lead paragraph. Each h2 is a TOC entry and a
claim, not a topic. Pick the section shape for the ask from
[references/writing.md](references/writing.md). A feature's summary page,
before or after its build, uses the fixed sections in
[references/feature-page.md](references/feature-page.md). To tell one finding as a story, read
[references/story.md](references/story.md). Done when the outline fits the
ask with no section you could cut.

## 3. Choose visuals first

For each section pick the one visual that shows the point, using the table in
[references/visuals.md](references/visuals.md), or none when a sentence is
faster. Done when every section has a visual decision written down.

When the point is how a result responds to an input, or the reader needs exact
values across series, make the figure interactive following
[references/interactive.md](references/interactive.md). When the reader
filters or thresholds real rows, declare a row widget from that file instead
of writing a script. For what changed, what
became of each planned item, the evidence behind a claim, how a mechanism
works step by step, when work ran, or what the reader must decide, use the
components in [references/components.md](references/components.md); it is a
guide, not a checklist.

Diagrams are written as a short JSON spec and laid out by the bundled command
in [references/diagrams.md](references/diagrams.md); never place coordinates
by hand. Besides the `graph` kind for parts and flows, it draws a `sequence`
of calls between actors, a `swimlane` of who does what, a `layers` stack, and
a `quadrant` of options on two axes, each with optional callouts and, except
the quadrant, icons. Its output is inline SVG on the page's own tokens. It
refuses a new-kind drawing whose labels collide, and warns for a graph. A
schedule goes in `.timeline` or duration lanes, and a step-by-step mechanism
in a stepper over inline SVG
([references/components.md](references/components.md)). Before keeping a
figure, apply the remove test in `references/visuals.md`. For a huge diagram
you may offer hand-drawn Mermaid, and use it only when the user explicitly
chooses it. The diagram command installs locked packages outside the skill
and repository; do not reconstruct the setup or vendor dependencies.

## 4. Write concisely

Follow `references/writing.md`. Prose covers only what the visual cannot.
Read the sibling skill `../humanizer/SKILL.md` (it is manual-only, so read the
file rather than invoking it) and apply its rules to the finished text. Done
when no paragraph restates its neighbouring figure.

## 5. Fill the template

Copy `assets/template.html` to the destination, replace every
`<!-- SLOT: ... -->`, and leave the tokens, layout CSS, and scripts untouched.
Fill the favicon slot with the line `scripts/favicon.py --dir <project>` prints.
It hashes the repository name into a dot pattern and accent, so pages from
one project share a tab icon; pass `--project` outside a repository. When the
user wants a specific look for a project, pin it once with
`git config zendots.favicon "<accent> <pattern>"` (either part may be left
out); every worktree reads it. Pass `--color` or `--pattern` only for a
one-off page.
Give each h2 an id. Every visual sits in a `<figure>` with a manuscript-style
caption (tables in `<figure class="table">`, caption first); the template
numbers them. Paste a diagram fragment as `references/visuals.md` describes.
User-chosen Mermaid goes in `<pre class="mermaid">`, a Vega-Lite spec in
`<div class="vega"><script type="application/json">`, an interactive figure's
`<div class="viz" id="...">` fragment or a row widget's
`<div class="widget" id="...">` before its `<figcaption>`. A diff view
is the output of `scripts/diff.py`, pasted as it stands. `assets/example.html`
is a component catalogue, not a model for length. It includes a graph
diagram, one figure of each other diagram kind, the chart recipes, and a
hand-drawn Mermaid example explicitly labelled as opt-in.

To update an existing page, edit its `<main>` in place and leave its copied
CSS and script alone; regenerate from the template only when the user asks
for the current house style.

## 6. Check

```bash
python3 <skill-dir>/scripts/check.py <file>
bun <skill-dir>/scripts/audit.ts <file>
```

Fix every `ERROR`. The checker reads the file and never renders it; the audit
opens it in Playwright at 390 and 1280 px in both themes and lists errors,
figures that drew nothing, clipped text and page overflow. Done when the
checker prints `OK` and the audit exits 0. Then look at the page in T3's
built-in browser when available, for what neither measures: labels, arrow
bindings, both themes. Drive every interactive figure as
`references/interactive.md` describes. If the audit could not run, say so in
the delivery rather than treating the checker as visual proof.

## GitHub review export (optional)

For a PR walkthrough or a review to revisit later, keep the local page and
its runtime intact. Build a separate edition from selected public-facing
facts. Use this mode instead of the template steps above for that copy only.
Preparing a copy does not authorize publishing a personal artifact.

Write `review.json` in the ignored feature folder. Use plain text. Lead with
the decision a reviewer should make. Include what changed, trade-offs,
remaining risks and the evidence you actually checked for that revision.

```json
{
  "title": "Session controls",
  "lead": "Can you still find Stop beside the model picker?",
  "sections": [{
    "heading": "The active session",
    "body": "Compare the placement of Stop while a reply streams.",
    "before": {"file": "before.png", "alt": "Stop below the input"},
    "after": {"file": "after.png", "alt": "Stop beside the picker"},
    "caption": "The same session during a reply.",
    "evidence": "Describe the check, result and any limits here."
  }]
}
```

Each section needs a heading and body. A section with images also requires
a nonempty `caption`. Evidence expands on demand. For one visual use
`image` instead of the pair, with the same file and alt fields.
Omit images and caption for text alone. Render diagrams or charts locally
and capture their useful states first. Use only inspected PNG, JPEG or WebP
files within the manifest directory. Check text, pixels and metadata for
private details. No scripts, remote fonts or sibling files travel with the page.

```bash
skill=~/.agents/skills/html-artifact
bun "$skill/scripts/github.ts" review.json review.html "$tested_sha"
python3 "$skill/scripts/check.py" review.html
bun "$skill/scripts/audit.ts" review.html
```

Supply the full reviewed commit and a fresh output path. The exporter
never overwrites a file. Verify offline that every image loads, Before
and After switch with mouse and keyboard, and Evidence opens. Keep large
galleries in Markdown. For an authorized upload follow
[PR evidence](../open-pr/references/pr-images.md), including its privacy
scan, revision check and verification of the published result.

## 7. Deliver

Use the project's established ignored artifact folder, otherwise
`docs/drafts/<slug>/<slug>.html`; the global gitignore covers `docs/drafts/`.
When `git check-ignore` says a path there is not ignored, add `/docs/drafts/`
to Git's local exclude file, located by `git rev-parse --git-path info/exclude`.
Change tracked `.gitignore` rules only when the project or user requests it.
Keep required local assets and diagram sources together in that folder;
check each path with `git check-ignore <path>`. Personal artifacts stay out
of commits. Preserve maintained published documentation and product HTML;
publishing a personal artifact on GitHub requires explicit user approval.
Honor an explicit destination, ensuring personal output there stays ignored.

When working in a worktree, report the paths needed to preserve a useful
feature-summary HTML before worktree removal. Merge cleanup copies it and
its required dependencies to an ignored folder in the main checkout; this
does not put it on the main branch. Completed test screenshots, raw reports,
and logs are disposable even when earlier messages linked them.

Report the absolute HTML path, say what the page shows and what you
assumed, and leave out any claim that it works. For a visual the user wants in the conversation, wrap
the fragment with `scripts/render.py` and show it with T3's `html_render`, as
`references/interactive.md` describes. Publish only
when the user asks for a link and the harness has an artifact tool, following
the publishing note in `references/writing.md`.

Locally maintained. Draws on Claude's artifact-design and dataviz guidance,
[nicobailon/visual-explainer](https://github.com/nicobailon/visual-explainer)
for the navigation and Mermaid theming, Theo Browne's html-communication
skill for density, and
[cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design)
for the diagram kinds, chart types, semantic patterns and remove test. Node
icons are from [Tabler Icons](https://github.com/tabler/tabler-icons) (MIT).
