// Real Sticky Note window observer.
// A tiny replacement for the PowerShell observer: it reports the foreground window, the Alt key (only while a ghost
// note exists) and microphone use (only while "Hide notes while your mic is on" is enabled) as JSON lines.
// It exits as soon as the app closes its stdin, so it can never outlive the app.
// Built by scripts/build-observer.cjs with the C# compiler that ships with Windows (.NET Framework 4).
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using Microsoft.Win32;

static class Observer {
    [StructLayout(LayoutKind.Sequential)] struct RECT { public int Left, Top, Right, Bottom; }
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
    [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int max);
    [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(uint access, bool inherit, uint pid);
    [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr handle);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool QueryFullProcessImageName(IntPtr process, int flags, StringBuilder name, ref int size);
    delegate bool EnumProc(IntPtr hWnd, IntPtr data);
    [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc callback, IntPtr data);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr hWnd, uint command);
    [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr hWnd, int index);
    [DllImport("user32.dll")] static extern int GetWindowTextLength(IntPtr hWnd);
    [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr hWnd, int attribute, out int value, int size);

    static volatile bool watchAlt, watchMic, wantApps, running = true;
    static readonly Dictionary<uint, string> paths = new Dictionary<uint, string>();
    static readonly Dictionary<string, string> labels = new Dictionary<string, string>();
    static readonly Dictionary<string, string> icons = new Dictionary<string, string>();

    static void Main() {
        try { SetProcessDPIAware(); } catch {}
        var reader = new Thread(() => {
            try {
                string line;
                while ((line = Console.In.ReadLine()) != null) {
                    bool on = line.Contains("\"on\":true");
                    if (line.Contains("\"type\":\"apps\"")) wantApps = true;
                    else if (line.Contains("\"type\":\"ghost\"")) watchAlt = on;
                    else if (line.Contains("\"type\":\"mic\"")) watchMic = on;
                }
            } catch {}
            running = false;
        });
        reader.IsBackground = true;
        reader.Start();

        // UTF-8, so window titles and app names with dashes or accents reach the app intact.
        var output = new System.IO.StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false));
        string previous = "";
        long lastWindow = -1000, lastMic = -5000;
        bool mic = false, alt = false;
        uint pid = 0; string name = "", title = ""; RECT rect = new RECT();
        var clock = System.Diagnostics.Stopwatch.StartNew();
        while (running) {
            if (wantApps) {
                wantApps = false;
                try { output.WriteLine(OpenApps()); output.Flush(); } catch { return; }
            }
            long now = clock.ElapsedMilliseconds;
            if (now - lastWindow >= 200) {
                lastWindow = now;
                IntPtr hwnd = GetForegroundWindow();
                pid = 0; name = ""; title = ""; rect = new RECT();
                if (hwnd != IntPtr.Zero) {
                    GetWindowThreadProcessId(hwnd, out pid);
                    name = ProcessName(pid);
                    var text = new StringBuilder(512);
                    GetWindowText(hwnd, text, text.Capacity);
                    title = text.ToString();
                    GetWindowRect(hwnd, out rect);
                }
            }
            if (watchMic && now - lastMic >= 2000) { lastMic = now; mic = MicrophoneInUse(); }
            if (!watchMic) mic = false;
            alt = watchAlt && (GetAsyncKeyState(0x12) & 0x8000) != 0;

            string json = "{\"pid\":" + pid + ",\"name\":" + Quote(name) + ",\"title\":" + Quote(title) +
                ",\"x\":" + rect.Left + ",\"y\":" + rect.Top + ",\"width\":" + Math.Max(0, rect.Right - rect.Left) +
                ",\"height\":" + Math.Max(0, rect.Bottom - rect.Top) + ",\"alt\":" + (alt ? "true" : "false") +
                ",\"microphone\":" + (mic ? "true" : "false") + "}";
            if (json != previous) {
                previous = json;
                try { output.WriteLine(json); output.Flush(); } catch { return; }
            }
            // Alt needs a quick sample only while a ghost note exists; otherwise the observer is nearly idle.
            Thread.Sleep(watchAlt ? 25 : 200);
        }
    }

    // Apps with a normal window on screen (or minimised), front-most first, one entry per app, for "Pin to an app".
    static string OpenApps() {
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var sb = new StringBuilder("{\"apps\":[");
        EnumWindows((hWnd, data) => {
            if (!IsWindowVisible(hWnd) || GetWindow(hWnd, 4) != IntPtr.Zero || GetWindowTextLength(hWnd) == 0) return true; // 4 = GW_OWNER
            int ex = GetWindowLong(hWnd, -20); // GWL_EXSTYLE
            if ((ex & 0x80) != 0 || ((ex & 0x08000000) != 0 && (ex & 0x40000) == 0)) return true; // tool windows, no-activate overlays
            int cloaked;
            if (DwmGetWindowAttribute(hWnd, 14, out cloaked, 4) == 0 && cloaked != 0) return true; // DWMWA_CLOAKED: hidden store apps, other desktops
            uint pid; GetWindowThreadProcessId(hWnd, out pid);
            string file = ProcessPath(pid), name = System.IO.Path.GetFileNameWithoutExtension(file);
            if (name.Length == 0 || !seen.Add(name)) return true;
            var text = new StringBuilder(512); GetWindowText(hWnd, text, text.Capacity);
            if (seen.Count > 1) sb.Append(',');
            sb.Append("{\"pid\":" + pid + ",\"name\":" + Quote(name) + ",\"label\":" + Quote(Label(file, name)) + ",\"path\":" + Quote(file) + ",\"title\":" + Quote(text.ToString()) + ",\"icon\":" + Quote(Icon(file)) + "}");
            return seen.Count < 40;
        }, IntPtr.Zero);
        return sb.Append("]}").ToString();
    }

    // The app's own display name ("Google Chrome" rather than "chrome"), from its version info.
    static string Label(string file, string name) {
        string cached;
        if (labels.TryGetValue(file, out cached)) return cached;
        string result = name;
        try {
            var info = System.Diagnostics.FileVersionInfo.GetVersionInfo(file);
            string description = (info.FileDescription ?? "").Trim();
            if (description.Length == 0) description = (info.ProductName ?? "").Trim();
            foreach (var cut in new[] { " — ", " – ", " - ", ": " }) {
                int at = description.IndexOf(cut, StringComparison.Ordinal);
                if (at > 0) description = description.Substring(0, at);
            }
            if (description.Length > 0 && description.Length <= 40) result = description;
        } catch {}
        if (labels.Count > 256) labels.Clear();
        labels[file] = result;
        return result;
    }

    // The exe's own icon as a PNG data URL. (Electron's getFileIcon returns a generic icon for many apps.)
    static string Icon(string file) {
        string cached;
        if (icons.TryGetValue(file, out cached)) return cached;
        string result = "";
        try {
            using (var icon = System.Drawing.Icon.ExtractAssociatedIcon(file))
            using (var bitmap = icon.ToBitmap())
            using (var png = new System.IO.MemoryStream()) {
                bitmap.Save(png, System.Drawing.Imaging.ImageFormat.Png);
                result = "data:image/png;base64," + Convert.ToBase64String(png.ToArray());
            }
        } catch {}
        if (icons.Count > 64) icons.Clear();
        icons[file] = result;
        return result;
    }

    static string ProcessName(uint pid) { return System.IO.Path.GetFileNameWithoutExtension(ProcessPath(pid)); }

    static string ProcessPath(uint pid) {
        if (pid == 0) return "";
        string cached;
        if (paths.TryGetValue(pid, out cached)) return cached;
        string result = "";
        IntPtr process = OpenProcess(0x1000, false, pid); // PROCESS_QUERY_LIMITED_INFORMATION
        if (process != IntPtr.Zero) {
            try {
                var buffer = new StringBuilder(1024); int size = buffer.Capacity;
                if (QueryFullProcessImageName(process, 0, buffer, ref size)) {
                    result = buffer.ToString();
                }
            } finally { CloseHandle(process); }
        }
        if (paths.Count > 256) paths.Clear();
        paths[pid] = result;
        return result;
    }

    static bool MicrophoneInUse() {
        try {
            using (var root = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\microphone")) {
                if (root == null) return false;
                foreach (var sub in root.GetSubKeyNames()) {
                    if (sub == "NonPackaged") {
                        using (var group = root.OpenSubKey(sub)) {
                            if (group == null) continue;
                            foreach (var app in group.GetSubKeyNames()) if (InUse(group, app)) return true;
                        }
                    } else if (InUse(root, sub)) return true;
                }
            }
        } catch {}
        return false;
    }

    static bool InUse(RegistryKey parent, string name) {
        using (var key = parent.OpenSubKey(name)) {
            if (key == null) return false;
            long start, stop;
            long.TryParse(Convert.ToString(key.GetValue("LastUsedTimeStart", 0)), out start);
            long.TryParse(Convert.ToString(key.GetValue("LastUsedTimeStop", 0)), out stop);
            return start > 0 && stop == 0;
        }
    }

    static string Quote(string value) {
        var sb = new StringBuilder("\"");
        foreach (char c in value ?? "") {
            if (c == '"' || c == '\\') sb.Append('\\').Append(c);
            else if (c < 0x20) sb.AppendFormat("\\u{0:x4}", (int)c);
            else sb.Append(c);
        }
        return sb.Append('"').ToString();
    }
}
