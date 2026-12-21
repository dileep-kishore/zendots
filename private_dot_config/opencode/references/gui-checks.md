# Browser and desktop checks

## Opening a dev server

Start the project's dev services in the current thread's worktree and
environment, or confirm the running services belong to this checkout.
Wait for readiness. Use the actual UI port and path prefix.

1. Honor an explicit browser or URL. For server-only requests or API-only
   services, report the verified endpoint and skip the browser.
2. In T3 Code, show the UI in this thread. When I view a Mac mini thread
   on a MacBook, run the server on the mini and target its port. Let T3
   handle the connection. Keep loopback binding and avoid manual tunnels.
3. Outside T3, use the available browser on the server's machine if I can see
   it. If a shared preview is unavailable, report the host, port and limitation.

## T3 Code browser

Call `preview_status` first. If there is no tab, still try `preview_open`.
For a dev server, pass `open: true` and
`target: {kind: "environment-port", port}` to `preview_open`. Include `path`
and `protocol` in the target when needed. Reuse a matching tab you control.
Otherwise omit `tabId` and set `reuseExistingTab: false` to preserve other tabs.
Check the page loaded and the tab is visible. If testing, exercise the
requested workflow with representative data. Leave a requested preview open.

## macOS capture

Run desktop capture and GUI tools from the logged-in macOS GUI session.
Before capturing on a headless Mac, check the console lock with
`ioreg -n Root -d1 | grep CGSSessionScreenIsLocked`. No match means unlocked.
If the display is asleep, run `caffeinate -u -t 2` and recheck. Stop and
report a screen that stays locked.
