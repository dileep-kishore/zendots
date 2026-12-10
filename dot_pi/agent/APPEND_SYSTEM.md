# Managed Pi configuration

Edit managed Pi files in `~/zendots/dot_pi/` and shared agent files in
`~/zendots/dot_agents/`. For skills, edit `~/.agents/skills/<name>/` and run
`agent-skills.sh sync`. Install through `agent-skills.sh`.

For deployment, follow “Applying changes (agent rules)” in
`~/zendots/CLAUDE.md`. Preview with `chezmoi diff -r <destination-paths>`
and apply only those paths on each reachable host. Ask for approval when the
diff meets a risk condition in that section.
