-- Since OmniWM 0.9, only a full-width bar at Overlapping Menu Bar auto-hides
-- the macOS menu bar, which hides third-party menu bar icons.
return {
    profile = "default",
    profiles = {
        default = {
            center = {},
            leading = {
                "omniwm",
                "workspaces",
                "scratchpads",
            },
            theme = "catppuccin",
            trailing = {},
            workspaceBar = {
                backgroundOpacity = 1.0,
                barFill = "surface",
                fullWidth = false,
                height = 32.0,
                notchMode = "off",
                position = "left",
                reserveLayoutSpace = true,
                windowLevel = "status",
            },
            -- Full-width top layout from 2026-11-08; it auto-hides the menu
            -- bar. To use it, replace the lanes above with these, then set
            -- fullWidth = true and position = "overlappingMenuBar".
            -- leading = { "apple-menu", "app-menu", "omniwm", "workspaces", "scratchpads" },
            -- center = {},
            -- trailing = { "media", "notifications", "volume", "wifi", "battery-details", "control-center", "system-stats", "clock" },
        },
    },
}
