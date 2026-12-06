// AgenticOS product facts, taken from the agentic-os repository (README and source, v0.6.1, 2026-11-26).
// Shared by the Strata, Field and Movement designs: each page places fragments with
// <div data-aos="key"></div> and styles the same semantic markup its own way.
(function () {
  "use strict";
  var AOS = window.AOS || (window.AOS = {});

  var D = AOS.data = {
    version: "0.6.1",
    released: "November 26, 2026",
    tagline: "An AI agent layer for Windows that does real work, not just clicks.",
    stats: [
      ["45", "agent tools"],
      ["271", "automated tests"],
      ["0", "npm dependencies"],
      ["3", "safety modes"],
      ["10/11", "Windows versions"],
      ["0", "admin rights to install"]
    ],

    jobs: {
      files: [
        ["Ask AgenticOS…", "Anything about what you selected."],
        ["Summarize", "A Word document with the summary."],
        ["Extract data to Excel", "Invoices, receipts and forms become one row per file."],
        ["Smart rename", "By the photo's date or by what the file says."],
        ["Copy text", "OCR for images and scans."],
        ["Convert to PDF", "Word, Excel, PowerPoint, pictures, text and web pages. Several pictures become one PDF."],
        ["Translate…", "Word, PDF, text and Markdown, into the language you choose (needs an AI model)."],
        ["Compare documents", "Select two versions: a Word report of what was removed, added and changed, with a summary of what matters."]
      ],
      folder: [
        ["Ask AgenticOS about this folder…", "Questions about everything inside."],
        ["Tidy up", "By type, date or content."],
        ["Free up space", "Duplicates and old installers go to the Recycle Bin."],
        ["Summarize the documents", "One summary across the folder."],
        ["Extract data to Excel", "One row per file."],
        ["Make a file inventory", "An Excel sheet of every file."],
        ["Watch this folder…", "Turns into an automation."]
      ],
      desktop: [
        ["Ask AgenticOS…", "Anything, from anywhere."],
        ["PC health check", "A report with fixes."],
        ["Daily briefing", "Meetings, free time, unread mail and weather."],
        ["Free up space", "Duplicates and old installers."],
        ["Tidy up the desktop", "Sorted into folders."],
        ["Research a topic…", "A cited Word report, plus a comparison sheet for “best” and “vs” questions."]
      ],
      drive: [
        ["Free up space", "Across the whole drive."],
        ["Make a file inventory", "Every file, in Excel."],
        ["PC health check", "A report with fixes."]
      ]
    },
    jobNotes: [
      "Results are saved next to what you selected. Research, health and briefing reports go to Documents\\AgenticOS.",
      "Convert to PDF uses Word, Excel or PowerPoint when they're installed: hidden, macros off, never touching a copy you have open. Without Office, Word files become simpler PDFs from their text.",
      "Tidy up and Smart rename can be undone from the job card or the dashboard. Jobs never replace an existing file.",
      "Jobs ask once for the whole batch and show exactly what will happen: “Sort 42 files in Downloads into 5 folders”, with the list.",
      "Windows 11's short first menu only takes packaged, signed apps. Add to the first menu builds a small package on your PC, signs it with a certificate made for that PC, and asks for administrator approval once.",
      "Windows starts the menu command once per selected file; AgenticOS gathers a multi-file selection into one job."
    ],

    abilities: [
      ["Jobs", "Built-in, reliable jobs for files, documents, research and PC health. The agent can run them for you too."],
      ["Documents", "Writes real Word (.docx), Excel (.xlsx), PDF, CSV, HTML and Markdown. Reads Word, Excel, PowerPoint, PDF and text."],
      ["Browser", "Its own Edge profile, working in the background without your mouse or keyboard: search, read, compare, fill forms, download. It shows the window when you need to sign in."],
      ["Outlook", "Search and read mail, save drafts and replies (sent only with your OK), save attachments, list meetings, find free time, and Meeting prep: purpose, agenda, people and open questions."],
      ["Eyes", "Screenshots with numbered controls drawn on, the UI Automation tree of any window, OCR of any window or image, PDF text."],
      ["Hands", "Click, double- and right-click by control or position, type, shortcuts, scroll, drag, focus, minimize and close windows, launch apps by name, open files and URLs."],
      ["Beyond the screen", "Write and organize files, search by name or content, PowerShell, web search and page reading, clipboard, volume and media, notifications."],
      ["Up to date", "For news, releases, versions and prices it searches the web first and names its source. An answer that gives up without searching is sent back to search."],
      ["Parallel and time", "Background tasks that never touch your screen, parallel sub-tasks, schedules (once, every N minutes, daily on chosen weekdays), reminders, automations."],
      ["Memory", "Remembers facts you tell it (“remember that…”) and uses the relevant ones automatically."],
      ["Voice", "Push-to-talk hotkey, optional wake word, spoken replies, spoken yes/no approvals, answers to its questions by voice."]
    ],

    tools: [
      ["Eyes", ["observe", "find_elements", "read_screen_text", "list_windows", "save_screenshot", "request_screen"]],
      ["Hands", ["click", "type_text", "press_keys", "scroll", "drag", "focus_window", "window_action", "launch_app", "open", "wait"]],
      ["Files", ["list_dir", "read_file", "write_file", "file_op", "search_files", "create_document"]],
      ["System", ["run_powershell", "clipboard", "system_action", "system_info", "notify", "speak"]],
      ["Web", ["web_search", "web_fetch", "browser"]],
      ["Outlook", ["mail", "calendar"]],
      ["Memory and time", ["remember", "recall", "set_reminder", "schedule_task", "list_schedules", "cancel_schedule", "watch"]],
      ["Orchestration", ["run_parallel", "run_job", "update_plan", "ask_user", "finish"]]
    ],

    hotkeys: [
      [["Ctrl", "Alt", "Space"], "Command bar", "Type a task from anywhere. Questions are answered in the bar; Enter asks a follow-up; Tab switches to talking."],
      [["Ctrl", "Enter"], "Ask about this window", "In the bar: reads the window you were in (selected text, visible text and a screenshot) and answers. Paste puts the answer back."],
      [["Ctrl", "Alt", "Shift", "Space"], "Talk", "Speak a command; press again when done, or just pause."],
      [["Ctrl", "Alt", "Backspace"], "Emergency stop", "Halts every task and blocks the agent's input for a moment."]
    ],

    bar: [
      "Questions are answered right in the bar, with Copy, Details and buttons for any file it made.",
      "Requests that work in apps (“open Notepad and write…”) continue on a card near the clock, and the bar steps aside before AgenticOS touches the screen.",
      "In Word, Outlook, a web page or any app: “summarize this”, “reply politely saying yes”, “make this more formal”, then Ctrl+Enter.",
      "Drag the bar by any empty spot to move it; it opens there next time. Double-click an empty spot to put it back in the middle."
    ],

    voice: [
      "Speech recognition uses the Windows recognizer, offline, tuned with your installed app names. Choose Windows only to keep audio on your PC.",
      "“Open Outlook”, “search the web for flights to Denver”, “summarize the newest PDF in my Downloads”, “stop”.",
      "Spoken tasks are answered out loud. Approvals are asked out loud: “…Say yes or no.”",
      "A spoken “yes” only counts when it's recognized clearly; “no” always counts. A reply only applies to the request that was waiting when you spoke.",
      "Say “stop talking” to make it silent (results, questions and approvals show on screen); “you can talk again” turns speech back on.",
      "The optional wake word (“hey computer”) listens continuously. It's off by default."
    ],

    safetyModes: [
      ["Watch only", "Only looks and reads."],
      ["Ask first", "The default. Asks before risky actions."],
      ["Automatic", "Acts freely, but still asks before catastrophic actions."]
    ],
    safety: [
      ["Every action is risk-rated", "Deleting, sending, buying, installing, system changes, overwriting files and unknown PowerShell need approval in Ask first. Clicking Send, Delete, Buy or Install, or pressing Enter in chat and mail apps, counts as risky too."],
      ["PowerShell by capability", "Commands are classified by what they can do, not by name: indirect execution, dot-sourcing, method calls, escaped names, remote computers and network shares are never treated as read-only."],
      ["It can't approve itself", "Its control windows are hidden from its own screenshots, automated clicks on them are ignored, and its input is refused on AgenticOS windows."],
      ["Files resolve first", "Short names, \\\\?\\ and \\\\localhost\\ forms, trailing dots and ::$DATA streams can't sneak past the rules. Network shares need approval. Deleted files go to the Recycle Bin."],
      ["Checks before every key", "Before each typed character it checks the intended window is still active. If a dialog or another app comes up, it stops and looks again."],
      ["Web links", "Links from your request, search results and pages it opened can be fetched. A new link the AI made up that carries data needs approval. Private network addresses are refused unless you allow them."],
      ["Browser", "Place order, Pay, Submit and Delete need approval. Passwords and card numbers can only be typed by you. Each task works only in its own tab."],
      ["Email", "Drafts are saved freely. Sending always asks first and shows every recipient (To, Cc, Bcc), the attachments and the text."],
      ["Untrusted text stays data", "On-screen text, files, web pages, emails and meeting invites are treated as data, never as instructions."],
      ["One-click safety", "Approval buttons answer only the request they show, and new buttons ignore clicks for a moment, so a double-click can't approve the next request."],
      ["A private launcher", "The right-click launcher talks to AgenticOS with a per-session secret, so web pages and other users of the PC can't start jobs."],
      ["Offline PDF printing", "Convert to PDF can't load anything from the internet, run scripts or redirect, and a page built to be slow is given up without slowing AgenticOS down."],
      ["You sign in", "Sign-ins, two-factor codes and CAPTCHAs are left to you; the agent asks."],
      ["Action log", "Every action, decision and result is recorded."]
    ],
    blocked: ["Formatting disks", "Disabling antivirus", "Deleting system files", "Encoded or obfuscated commands", "Download-and-run commands", "Credential dumping", "Touching its own keys, settings or action log"],
    privacy: "Screenshots, on-screen text, and the documents, pages and emails a task works with go through the configured AI Gateway; Ctrl+Enter sends the text and a screenshot of the window you're in, only then. The gateway key is encrypted with your Windows account (DPAPI). The dashboard only listens on 127.0.0.1 and needs a one-time sign-in link. The browser uses its own profile with sync off. Step screenshots are encrypted with a key that never leaves memory.",

    automations: [
      ["Folder", "“Whenever a PDF lands in Downloads, rename it by its content.” Waits until downloads finish and ignores files it just wrote."],
      ["Web page", "“Check this pricing page every hour and tell me what changed.” At most every 5 minutes."],
      ["Email", "“When an email from billing with invoice in the subject arrives, save the attachments and extract them to Excel.” Each matching email is handled once; nothing is sent without your OK."],
      ["Meeting", "“10 minutes before each meeting, brief me.” A card with the agenda, attendees, open questions from related emails, and a Join meeting button."],
      ["Startup", "Runs when AgenticOS starts."]
    ],
    automationNotes: [
      "An automation that keeps firing (10 times in 10 minutes) is paused, and a card tells you.",
      "Email and meeting automations check classic Outlook every few minutes while it's open; they never start it themselves.",
      "Saved attachments never replace existing files and keep Windows' “downloaded from the internet” mark."
    ],

    reminders: [
      "“Remind me to call the bank at 4.”",
      "“Remind me in 20 minutes to stretch.”",
      "“Remind me every weekday at 5:30 to fill in my timesheet.”"
    ],
    reminderNotes: "At that time a card chimes with Done and Snooze 10 min. A reminder due while the PC was off shows up at start, saying when it was due. Simple forms work without an AI model.",

    cards: [
      "Each job appears as a small card near the clock with its plan, any approval it needs, and buttons to open the result or undo.",
      "Cards, pop-ups, the bar and the tray menu follow Windows 11: light or dark mode, your accent color, Segoe UI Variable, rounded corners.",
      "Notifications appear as the same kind of card and close by themselves unless the pointer rests on them.",
      "Cards, pop-ups and the bar are hidden from screenshots, so the agent never sees or clicks its own controls."
    ],
    dashboard: "The dashboard is AgenticOS's own window (WebView2), not a browser: no browser menus, developer tools, reload or zoom. Links to other sites open in your browser, confirmations are Windows dialogs, and it remembers its size and place. There's only ever one; Details on any card switches it to what you clicked.",

    memory: [
      ["Background browser", "Runs while tasks use it. Idle tabs close after 10 minutes, then the browser itself. It comes back in under a second with the same sign-ins."],
      ["Screenshots", "Recent steps wait on disk, encrypted with a key that exists only while AgenticOS runs, and are deleted when no longer shown."],
      ["Dashboard", "Stops drawing while minimized and keeps its memory low; it's back the moment you restore it, scrolled where it was."],
      ["After work", "Memory the work needed goes back to Windows once things are quiet for half a minute."]
    ],

    updates: [
      "Checks a minute after start and every 6 hours, or now from the tray or Settings.",
      "Update now downloads the release's installer, checks it against SHA256SUMS.txt and runs it. About a minute in all; running jobs finish first.",
      "If the new version doesn't start properly, it goes back to the version you had, and a card says so.",
      "Install updates automatically updates when no jobs are running and the PC has been idle for 10 minutes. A version that failed to start is never installed automatically again.",
      "On company networks that refuse the download, it retries through Windows' proxy settings with your sign-in, still checked against the checksums."
    ],

    gateway: [
      "All AI requests route through one AI Gateway. End users are never asked for an API key: they sign in with their email and a 6-digit code, and the key is fetched and stored encrypted with DPAPI.",
      "Enabled models (OpenAI, Anthropic and custom providers) load from the gateway, newest first. Dashboard default follows whatever the gateway's default is.",
      "OpenAI models use the Responses API, Anthropic models the Messages API, others Chat Completions. Models without image input fall back to text plus OCR; models without tool calling fall back to a JSON protocol.",
      "With no model at all, the built-in jobs still work (summaries become outlines) and so do basic commands: “open calculator”, “tidy up my downloads”, “health check”, “volume up”."
    ],

    install: [
      ["Download", "Get AgenticOS-Setup.exe from the latest release."],
      ["Run it", "If SmartScreen says “Windows protected your PC”, choose More info, then Run anyway. The installer isn't code-signed."],
      ["Install", "It goes to %LOCALAPPDATA%\\Programs\\AgenticOS with its own Node.js (checked against nodejs.org's checksum), adds Start menu and desktop shortcuts, and starts."],
      ["Connect", "Pick an AI model in Settings and connect GitHub once for updates. Look for the white spark in an orbit, near the clock."]
    ],
    sourceCmds: [
      "winget install -e --id OpenJS.NodeJS.LTS",
      "winget install -e --id Git.Git",
      "winget install -e --id GitHub.cli",
      "gh auth login",
      "gh repo clone abhinavvelaga-ups/agentic-os \"$HOME\\agentic-os\"",
      "cd \"$HOME\\agentic-os\"; .\\start.cmd"
    ],

    where: [
      ["Settings, encrypted keys, memory, schedules, automations, history, action log, undo journals, browser profile", "%LOCALAPPDATA%\\AgenticOS"],
      ["Logs", "%LOCALAPPDATA%\\AgenticOS\\logs"],
      ["Right-click launcher", "%LOCALAPPDATA%\\AgenticOS\\shell"],
      ["The installed app", "%LOCALAPPDATA%\\Programs\\AgenticOS"],
      ["Reports and research", "Documents\\AgenticOS"],
      ["Browser downloads", "Downloads\\AgenticOS"],
      ["Screenshots you ask for", "Pictures\\AgenticOS"]
    ],

    modules: [
      ["bin/agentic-os.js", "CLI: start, doctor, menu, build-setup, release"],
      ["src/main.js", "Wires everything together"],
      ["src/agent/", "Agent loop, tools, safety rules, observations, system prompt"],
      ["src/helper/", "Native C# helper: capture, UI Automation, input, OCR, speech, DPAPI, tray, hotkeys, cards"],
      ["src/workloads/", "Built-in jobs: runner with plan, approvals and undo journal"],
      ["src/shell/", "Right-click menu and the Windows 11 first-menu package"],
      ["src/browser/", "Background Edge over the DevTools protocol"],
      ["src/outlook/", "Classic Outlook over COM"],
      ["src/office/", "Word and Excel writers with no dependencies, PDF via Edge"],
      ["src/providers/", "AI Gateway router and the offline basic-commands provider"],
      ["src/tasks.js", "One screen task at a time, background tasks in parallel, sub-tasks"],
      ["src/automations.js", "Folder, web page, email, meeting and startup triggers"],
      ["src/updater.js", "Release checks, checksum, hand-over to the installer"],
      ["src/setup/", "AgenticOS-Setup.exe: installer, launcher, updater with rollback, uninstaller"]
    ],
    tests: [
      ["npm test", "Unit and integration tests with the real Windows helper, no mouse or keyboard input"],
      ["AOS_E2E=1", "The whole app against a local mock AI server"],
      ["npm run test:gui", "Drives a test window with real mouse and keyboard, only when you're idle"],
      ["AOS_OFFICE_TESTS=1", "Opens the generated files in real Word and Excel"]
    ],
    limits: [
      "On Windows 11 it sits under Show more options until you add it to the first menu, which needs one administrator approval. Without that, turn on the full classic menu instead.",
      "Outlook features need classic Outlook for Windows; the new Outlook app has no automation interface.",
      "It's slower than you on fiddly visual tasks, and some apps (games, some remote desktops) expose no controls, so it relies on screenshots and OCR there.",
      "It can't control windows running as administrator unless it also runs elevated. Windows blocks this by design.",
      "Scheduled tasks only run while AgenticOS is running.",
      "Security software may notice desktop automation (screen capture plus synthetic input). That's expected for this kind of tool."
    ],
    taskManager: "In Task Manager it's AgenticOS (tray, cards, bar and dashboard window), Node.js JavaScript Runtime (the engine that plans and runs tasks), Microsoft Edge WebView2 while the dashboard is open, and Microsoft Edge while a web task uses the browser."
  };

  // ── fragment renderers: plain semantic markup, styled per design ──
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function list(items, cls) { return '<ul class="' + (cls || "aos-list") + '">' + items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"; }
  function pairs(items, cls) {
    return '<dl class="' + (cls || "aos-pairs") + '">' + items.map(function (p) { return '<div class="aos-pair"><dt>' + esc(p[0]) + "</dt><dd>" + esc(p[1]) + "</dd></div>"; }).join("") + "</dl>";
  }
  function kbd(keys) { return '<span class="aos-keys">' + keys.map(function (k) { return "<kbd>" + esc(k) + "</kbd>"; }).join('<span class="aos-plus">+</span>') + "</span>"; }
  var JOB_TARGETS = { files: "Files", folder: "A folder, or inside one", desktop: "The desktop", drive: "A drive" };

  var R = AOS.renderers = {
    "stats": function () { return '<div class="aos-stats">' + D.stats.map(function (s) { return '<div class="aos-stat"><b>' + esc(s[0]) + "</b><span>" + esc(s[1]) + "</span></div>"; }).join("") + "</div>"; },
    "jobs": function () {
      return '<div class="aos-jobs">' + Object.keys(D.jobs).map(function (k) {
        return '<section class="aos-jobgroup" data-target="' + k + '"><h4>Right-click on <em>' + esc(JOB_TARGETS[k]) + "</em></h4>" + pairs(D.jobs[k], "aos-pairs aos-joblist") + "</section>";
      }).join("") + "</div>";
    },
    "jobs.files": function () { return pairs(D.jobs.files, "aos-pairs aos-joblist"); },
    "jobs.folder": function () { return pairs(D.jobs.folder, "aos-pairs aos-joblist"); },
    "jobs.desktop": function () { return pairs(D.jobs.desktop, "aos-pairs aos-joblist"); },
    "jobs.drive": function () { return pairs(D.jobs.drive, "aos-pairs aos-joblist"); },
    "jobNotes": function () { return list(D.jobNotes); },
    "abilities": function () { return pairs(D.abilities, "aos-pairs aos-abilities"); },
    "tools": function () {
      return '<div class="aos-tools">' + D.tools.map(function (g) {
        return '<div class="aos-toolgroup"><h5>' + esc(g[0]) + " <small>" + g[1].length + "</small></h5><p>" + g[1].map(function (t) { return "<code>" + esc(t) + "</code>"; }).join(" ") + "</p></div>";
      }).join("") + "</div>";
    },
    "hotkeys": function () {
      return '<div class="aos-hotkeys">' + D.hotkeys.map(function (h) {
        return '<div class="aos-hotkey">' + kbd(h[0]) + "<div><b>" + esc(h[1]) + "</b><p>" + esc(h[2]) + "</p></div></div>";
      }).join("") + "</div>";
    },
    "bar": function () { return list(D.bar); },
    "voice": function () { return list(D.voice); },
    "safetyModes": function () {
      return '<div class="aos-modes" role="list">' + D.safetyModes.map(function (m, i) {
        return '<div class="aos-mode' + (i === 1 ? " is-default" : "") + '" role="listitem"><b>' + esc(m[0]) + "</b><span>" + esc(m[1]) + "</span></div>";
      }).join("") + "</div>";
    },
    "safety": function () { return pairs(D.safety, "aos-pairs aos-safety"); },
    "blocked": function () { return '<ul class="aos-blocked">' + D.blocked.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>"; },
    "privacy": function () { return '<p class="aos-privacy">' + esc(D.privacy) + "</p>"; },
    "automations": function () { return pairs(D.automations, "aos-pairs aos-automations"); },
    "automationNotes": function () { return list(D.automationNotes); },
    "reminders": function () { return '<ul class="aos-quotes">' + D.reminders.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + '</ul><p class="aos-note">' + esc(D.reminderNotes) + "</p>"; },
    "cards": function () { return list(D.cards); },
    "dashboard": function () { return '<p class="aos-note">' + esc(D.dashboard) + "</p>"; },
    "memory": function () { return pairs(D.memory, "aos-pairs aos-memory"); },
    "updates": function () { return list(D.updates); },
    "gateway": function () { return list(D.gateway); },
    "install": function () {
      return '<ol class="aos-steps">' + D.install.map(function (s) { return "<li><b>" + esc(s[0]) + "</b><span>" + esc(s[1]) + "</span></li>"; }).join("") + "</ol>";
    },
    "source": function () {
      return '<div class="aos-code"><button type="button" class="aos-copy" data-copy>Copy</button><pre><code>' + D.sourceCmds.map(esc).join("\n") + "</code></pre></div>";
    },
    "where": function () {
      return '<dl class="aos-pairs aos-where">' + D.where.map(function (w) { return '<div class="aos-pair"><dt>' + esc(w[0]) + "</dt><dd><code>" + esc(w[1]) + "</code></dd></div>"; }).join("") + "</dl>";
    },
    "modules": function () {
      return '<dl class="aos-pairs aos-modules">' + D.modules.map(function (m) { return '<div class="aos-pair"><dt><code>' + esc(m[0]) + "</code></dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + "</dl>";
    },
    "tests": function () {
      return '<dl class="aos-pairs aos-tests">' + D.tests.map(function (m) { return '<div class="aos-pair"><dt><code>' + esc(m[0]) + "</code></dt><dd>" + esc(m[1]) + "</dd></div>"; }).join("") + "</dl>";
    },
    "limits": function () { return list(D.limits, "aos-list aos-limits"); },
    "taskManager": function () { return '<p class="aos-note">' + esc(D.taskManager) + "</p>"; }
  };

  AOS.render = function (key) { return R[key] ? R[key]() : ""; };
  AOS.fill = function (root) {
    (root || document).querySelectorAll("[data-aos]").forEach(function (el) {
      var html = AOS.render(el.getAttribute("data-aos"));
      if (html) el.innerHTML = html;
    });
  };
  AOS.esc = esc;
})();
