// Floating OmniWM shortcut panel. `~/.local/bin/omniwm-cheatsheet` compiles this
// file and toggles the panel; Karabiner runs that launcher on Hyper+/.
import Cocoa

struct Row {
    let keys: String
    let label: String
}

let sections = ["Workspaces", "Focus and move", "Column size", "Windows", "Tools", "Other"]

// Keyed by OmniWM hotkey id with any numeric suffix removed.
let labels: [String: (String, String)] = [
    "switchWorkspace": ("Workspaces", "Switch to workspace"),
    "moveToWorkspace": ("Workspaces", "Move window to workspace"),
    "workspaceBackAndForth": ("Workspaces", "Previous workspace"),
    "focus.left": ("Focus and move", "Focus left"),
    "focus.right": ("Focus and move", "Focus right"),
    "focusWindowOrWorkspaceDown": ("Focus and move", "Focus down, or next workspace"),
    "focusWindowOrWorkspaceUp": ("Focus and move", "Focus up, or previous workspace"),
    "move.left": ("Focus and move", "Move window left"),
    "move.right": ("Focus and move", "Move window right"),
    "move.up": ("Focus and move", "Move window up"),
    "move.down": ("Focus and move", "Move window down"),
    "centerColumn": ("Column size", "Center the column"),
    "cycleSizeForward": ("Column size", "Next width preset"),
    "cycleSizeBackward": ("Column size", "Previous width preset"),
    "resizeContainerPrimarySpan.grow": ("Column size", "Widen by 5%"),
    "resizeContainerPrimarySpan.shrink": ("Column size", "Narrow by 5%"),
    "toggleColumnTabbed": ("Column size", "Toggle tabbed column"),
    "toggleFocusedWindowFloating": ("Windows", "Toggle floating"),
    "toggleFloatingFocus": ("Windows", "Jump between floating and tiled"),
    "setWindowMark": ("Windows", "Mark the window"),
    "removeWindowMark": ("Windows", "Remove the mark"),
    "toggleOverview": ("Tools", "Overview"),
    "openCommandPalette": ("Tools", "Command palette"),
    "toggleQuakeTerminal": ("Tools", "Quake terminal"),
]

// Shortcuts that Karabiner, Tinycast, or other apps own rather than OmniWM.
let external = [
    Row(keys: "Hyper+/", label: "This cheatsheet (Esc hides it)"),
    Row(keys: "Hyper+Space", label: "Tinycast launcher"),
    Row(keys: "Hyper+Z", label: "Wispr Flow dictation"),
]

let keyNames = [
    "Left Arrow": "←", "Right Arrow": "→", "Up Arrow": "↑", "Down Arrow": "↓",
    "Comma": ",", "Period": ".", "Slash": "/",
]

func prettyKeys(_ binding: String) -> String {
    binding.split(separator: "+").map { keyNames[String($0)] ?? String($0) }.joined(separator: " + ")
}

/// Bound (binding, id) pairs from the [[hotkeys]] tables of OmniWM's settings.toml.
func boundHotkeys(path: String) -> [(String, String)] {
    guard let text = try? String(contentsOfFile: path, encoding: .utf8) else { return [] }
    var result: [(String, String)] = []
    var binding: String?
    var id: String?
    var inHotkey = false
    func flush() {
        if inHotkey, let b = binding, let i = id, b != "Unassigned" { result.append((b, i)) }
        binding = nil
        id = nil
    }
    for raw in text.split(separator: "\n", omittingEmptySubsequences: false) {
        let line = raw.trimmingCharacters(in: .whitespaces)
        if line.hasPrefix("[") {
            flush()
            inHotkey = line == "[[hotkeys]]"
            continue
        }
        guard inHotkey, let eq = line.firstIndex(of: "=") else { continue }
        let key = line[..<eq].trimmingCharacters(in: .whitespaces)
        let value = line[line.index(after: eq)...].trimmingCharacters(in: .whitespaces)
            .trimmingCharacters(in: CharacterSet(charactersIn: "\""))
        if key == "binding" { binding = value } else if key == "id" { id = value }
    }
    flush()
    return result
}

/// Groups hotkeys by section; numbered ids such as switchWorkspace.0 … .8 collapse into one 1–9 row.
func buildRows(_ hotkeys: [(String, String)]) -> [String: [Row]] {
    var order: [String] = []
    var bindings: [String: [String]] = [:]
    var numbered = Set<String>()
    for (binding, id) in hotkeys {
        var base = id
        if let dot = id.lastIndex(of: "."), Int(id[id.index(after: dot)...]) != nil {
            base = String(id[..<dot])
            numbered.insert(base)
        }
        if bindings[base] == nil { order.append(base) }
        bindings[base, default: []].append(binding)
    }
    var rows: [String: [Row]] = [:]
    for base in order {
        let list = bindings[base]!
        var keys = list[0]
        if numbered.contains(base), list.count > 1,
           let first = list.first?.split(separator: "+").last,
           let last = list.last?.split(separator: "+").last {
            keys = String(list[0].dropLast(first.count)) + "\(first)–\(last)"
        }
        let (section, label) = labels[base] ?? ("Other", base)
        rows[section, default: []].append(Row(keys: prettyKeys(keys), label: label))
    }
    rows["Tools", default: []].append(contentsOf: external.map { Row(keys: prettyKeys($0.keys), label: $0.label) })
    return rows
}

// Catppuccin Mocha.
func hex(_ value: Int) -> NSColor {
    NSColor(srgbRed: CGFloat((value >> 16) & 0xFF) / 255, green: CGFloat((value >> 8) & 0xFF) / 255,
            blue: CGFloat(value & 0xFF) / 255, alpha: 1)
}
let base = hex(0x1E1E2E), text = hex(0xCDD6F4), subtext = hex(0xA6ADC8), mauve = hex(0xCBA6F7), surface = hex(0x45475A)

func render(_ rows: [String: [Row]], width: CGFloat) -> NSAttributedString {
    let out = NSMutableAttributedString()
    let mono = NSFont.monospacedSystemFont(ofSize: 15, weight: .regular)
    let body = NSFont.systemFont(ofSize: 15)
    let keyColumn = min(230, width * 0.45)
    let rowStyle = NSMutableParagraphStyle()
    rowStyle.tabStops = [NSTextTab(textAlignment: .left, location: keyColumn)]
    rowStyle.headIndent = keyColumn
    rowStyle.paragraphSpacing = 3
    let headStyle = NSMutableParagraphStyle()
    headStyle.paragraphSpacingBefore = 10
    headStyle.paragraphSpacing = 4
    out.append(NSAttributedString(string: "OmniWM shortcuts\n", attributes: [
        .font: NSFont.systemFont(ofSize: 20, weight: .semibold), .foregroundColor: text,
    ]))
    for section in sections {
        guard let list = rows[section], !list.isEmpty else { continue }
        out.append(NSAttributedString(string: section + "\n", attributes: [
            .font: NSFont.systemFont(ofSize: 15, weight: .bold), .foregroundColor: mauve, .paragraphStyle: headStyle,
        ]))
        for row in list {
            out.append(NSAttributedString(string: row.keys, attributes: [
                .font: mono, .foregroundColor: text, .paragraphStyle: rowStyle,
            ]))
            out.append(NSAttributedString(string: "\t" + row.label + "\n", attributes: [
                .font: body, .foregroundColor: subtext, .paragraphStyle: rowStyle,
            ]))
        }
    }
    return out
}

final class Panel: NSPanel {
    override var canBecomeKey: Bool { true }
    override func cancelOperation(_ sender: Any?) { NSApp.terminate(nil) }
}

let app = NSApplication.shared
app.setActivationPolicy(.accessory)

let mouse = NSEvent.mouseLocation
let screen = NSScreen.screens.first { NSMouseInRect(mouse, $0.frame, false) } ?? NSScreen.main!
let visible = screen.visibleFrame
let margin: CGFloat = 12
let size = NSSize(width: (visible.width * 0.2).rounded(), height: (visible.height * 0.5).rounded())
let frame = NSRect(x: visible.maxX - size.width - margin, y: visible.minY + margin,
                   width: size.width, height: size.height)

let panel = Panel(contentRect: frame, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
panel.level = .floating
panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle]
panel.isOpaque = false
panel.backgroundColor = .clear
panel.hasShadow = true

let container = NSView(frame: NSRect(origin: .zero, size: size))
container.wantsLayer = true
container.layer?.backgroundColor = base.cgColor
container.layer?.cornerRadius = 12
container.layer?.borderWidth = 1
container.layer?.borderColor = surface.cgColor

let scroll = NSScrollView(frame: container.bounds.insetBy(dx: 14, dy: 14))
scroll.drawsBackground = false
scroll.hasVerticalScroller = true
scroll.autohidesScrollers = true
let textView = NSTextView(frame: scroll.bounds)
textView.isEditable = false
textView.isSelectable = false
textView.drawsBackground = false
textView.textContainerInset = .zero
textView.textContainer?.lineFragmentPadding = 0
let settings = NSString(string: "~/.config/omniwm/settings.toml").expandingTildeInPath
textView.textStorage?.setAttributedString(render(buildRows(boundHotkeys(path: settings)), width: scroll.bounds.width))
scroll.documentView = textView
container.addSubview(scroll)
panel.contentView = container

panel.makeKeyAndOrderFront(nil)
app.run()
