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

    static volatile bool watchAlt, watchMic, running = true;
    static readonly Dictionary<uint, string> names = new Dictionary<uint, string>();

    static void Main() {
        try { SetProcessDPIAware(); } catch {}
        var reader = new Thread(() => {
            try {
                string line;
                while ((line = Console.In.ReadLine()) != null) {
                    bool on = line.Contains("\"on\":true");
                    if (line.Contains("\"type\":\"ghost\"")) watchAlt = on;
                    else if (line.Contains("\"type\":\"mic\"")) watchMic = on;
                }
            } catch {}
            running = false;
        });
        reader.IsBackground = true;
        reader.Start();

        var output = Console.Out;
        string previous = "";
        long lastWindow = -1000, lastMic = -5000;
        bool mic = false, alt = false;
        uint pid = 0; string name = "", title = ""; RECT rect = new RECT();
        var clock = System.Diagnostics.Stopwatch.StartNew();
        while (running) {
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

    static string ProcessName(uint pid) {
        if (pid == 0) return "";
        string cached;
        if (names.TryGetValue(pid, out cached)) return cached;
        string result = "";
        IntPtr process = OpenProcess(0x1000, false, pid); // PROCESS_QUERY_LIMITED_INFORMATION
        if (process != IntPtr.Zero) {
            try {
                var buffer = new StringBuilder(1024); int size = buffer.Capacity;
                if (QueryFullProcessImageName(process, 0, buffer, ref size)) {
                    result = System.IO.Path.GetFileNameWithoutExtension(buffer.ToString());
                }
            } finally { CloseHandle(process); }
        }
        if (names.Count > 256) names.Clear();
        names[pid] = result;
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
