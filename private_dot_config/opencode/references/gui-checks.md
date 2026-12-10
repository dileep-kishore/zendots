# Browser and desktop checks

For browser work in T3 Code, call `preview_status` first. If it returns
`available: false` and `tabId: null`, call `preview_open` without a tab ID.
Pass `open: true` when the user wants to watch. For a local server on the
thread’s host, use `target: {kind: "environment-port", port}`.

Run desktop capture and GUI tools from the logged-in macOS GUI session.
Before capturing on a headless Mac, check the console lock with
`ioreg -n Root -d1 | grep CGSSessionScreenIsLocked`. No match means unlocked.
If the display is asleep, run `caffeinate -u -t 2` and recheck. Stop and
report a screen that stays locked.
