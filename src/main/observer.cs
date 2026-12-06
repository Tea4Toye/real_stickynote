// Real Sticky Note window observer.
// A tiny replacement for the PowerShell observer: it reports the foreground app, the Alt key (only while a ghost
// note exists) and microphone use (only while "Hide notes while your mic is on" is enabled) as JSON lines.
// On request it also lists the installed apps (with icons) for "Pin to app".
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
    [StructLayout(LayoutKind.Sequential)] struct SIZE { public int cx, cy; }
    [ComImport, Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IShellItemImageFactory { [PreserveSig] int GetImage(SIZE size, int flags, out IntPtr bitmap); }
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
    [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int max);
    delegate bool EnumProc(IntPtr hWnd, IntPtr data);
    [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr parent, EnumProc callback, IntPtr data);
    [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(uint access, bool inherit, uint pid);
    [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr handle);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool QueryFullProcessImageName(IntPtr process, int flags, StringBuilder name, ref int size);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern int GetPackageFamilyName(IntPtr process, ref uint length, StringBuilder name);
    [DllImport("shell32.dll", CharSet = CharSet.Unicode)] static extern int SHCreateItemFromParsingName(string path, IntPtr context, ref Guid iid, out IShellItemImageFactory item);
    [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr handle);

    static volatile bool watchAlt, watchMic, wantLibrary, running = true;
    // Per process: [exe path, package family name ("" for ordinary desktop apps)].
    static readonly Dictionary<uint, string[]> processes = new Dictionary<uint, string[]>();
    static readonly Dictionary<string, string> labels = new Dictionary<string, string>();

    static void Main() {
        try { SetProcessDPIAware(); } catch {}
        var reader = new Thread(() => {
            try {
                string line;
                while ((line = Console.In.ReadLine()) != null) {
                    bool on = line.Contains("\"on\":true");
                    if (line.Contains("\"type\":\"library\"")) wantLibrary = true;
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
        uint pid = 0; string name = "", family = "", label = "", title = ""; RECT rect = new RECT();
        var clock = System.Diagnostics.Stopwatch.StartNew();
        while (running) {
            if (wantLibrary) {
                wantLibrary = false;
                // Listing every app takes a few seconds; do it on the side so notes keep following their apps.
                var worker = new Thread(() => {
                    string library = "{\"library\":[]}";
                    try { library = BuildLibrary(); } catch {}
                    lock (output) { try { output.WriteLine(library); output.Flush(); } catch {} }
                });
                worker.SetApartmentState(ApartmentState.STA); // the Shell objects want a single-threaded apartment
                worker.IsBackground = true;
                worker.Start();
            }
            long now = clock.ElapsedMilliseconds;
            if (now - lastWindow >= 200) {
                lastWindow = now;
                IntPtr hwnd = GetForegroundWindow();
                pid = 0; name = ""; family = ""; label = ""; title = ""; rect = new RECT();
                if (hwnd != IntPtr.Zero) {
                    GetWindowThreadProcessId(hwnd, out pid);
                    name = ProcessName(pid);
                    // Store apps like Settings and Calculator draw inside ApplicationFrameHost; report the app itself.
                    if (string.Equals(name, "ApplicationFrameHost", StringComparison.OrdinalIgnoreCase)) {
                        uint host = pid, inner = 0;
                        EnumChildWindows(hwnd, (child, data) => {
                            uint owner; GetWindowThreadProcessId(child, out owner);
                            if (owner != 0 && owner != host) { inner = owner; return false; }
                            return true;
                        }, IntPtr.Zero);
                        if (inner != 0) { pid = inner; name = ProcessName(pid); }
                    }
                    string[] info = Process(pid);
                    family = info[1];
                    label = Label(info[0], name);
                    var text = new StringBuilder(512);
                    GetWindowText(hwnd, text, text.Capacity);
                    title = text.ToString();
                    GetWindowRect(hwnd, out rect);
                }
            }
            if (watchMic && now - lastMic >= 2000) { lastMic = now; mic = MicrophoneInUse(); }
            if (!watchMic) mic = false;
            alt = watchAlt && (GetAsyncKeyState(0x12) & 0x8000) != 0;

            string json = "{\"pid\":" + pid + ",\"name\":" + Quote(name) + ",\"family\":" + Quote(family) +
                ",\"label\":" + Quote(label) + ",\"title\":" + Quote(title) +
                ",\"x\":" + rect.Left + ",\"y\":" + rect.Top + ",\"width\":" + Math.Max(0, rect.Right - rect.Left) +
                ",\"height\":" + Math.Max(0, rect.Bottom - rect.Top) + ",\"alt\":" + (alt ? "true" : "false") +
                ",\"microphone\":" + (mic ? "true" : "false") + "}";
            if (json != previous) {
                previous = json;
                lock (output) { try { output.WriteLine(json); output.Flush(); } catch { return; } }
            }
            // Alt needs a quick sample only while a ghost note exists; otherwise the observer is nearly idle.
            Thread.Sleep(watchAlt ? 25 : 200);
        }
    }

    // Every app in the Start menu's "All apps" list (the shell's AppsFolder), with its icon, for "Pin to app".
    // Desktop apps are matched by their exe name, Store apps (WhatsApp, Claude, Settings...) by package family.
    static readonly System.Text.RegularExpressions.Regex junk = new System.Text.RegularExpressions.Regex(
        @"(^uninst|\buninstall|\bread ?me\b|\bdocumentation\b|\brelease notes\b|\blicen[cs]e\b|\bmanual\b|\bwebsite\b|\bhelp\b|\bsupport\b|reset preferences)",
        System.Text.RegularExpressions.RegexOptions.IgnoreCase);

    static string BuildLibrary() {
        object shell = Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application"));
        object folder = Call(shell, "NameSpace", "shell:::{4234d49b-0245-4df3-b780-3893943456e1}");
        object items = Call(folder, "Items");
        int count = (int)Get(items, "Count");
        var entries = new SortedDictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        for (int i = 0; i < count; i++) {
            try {
                object item = Call(items, "Item", i);
                string label = Convert.ToString(Get(item, "Name")).Trim(), id = Convert.ToString(Get(item, "Path"));
                string target = Convert.ToString(Call(item, "ExtendedProperty", "System.Link.TargetParsingPath") ?? "");
                string family = Convert.ToString(Call(item, "ExtendedProperty", "System.AppUserModel.PackageFamilyName") ?? "");
                string exe = target.EndsWith(".exe", StringComparison.OrdinalIgnoreCase) ? target
                    : id.EndsWith(".exe", StringComparison.OrdinalIgnoreCase) ? id : "";
                if (exe.Length == 0 && family.Length == 0) continue; // web links, documents, control panel pages
                if (label.Length == 0 || junk.IsMatch(label) || entries.ContainsKey(label)) continue;
                string name = exe.Contains("\\") ? System.IO.Path.GetFileNameWithoutExtension(exe) : "";
                if ((name.Length == 0 && family.Length == 0) || junk.IsMatch(name)) continue;
                entries[label] = "{\"label\":" + Quote(label) + ",\"name\":" + Quote(name) + ",\"family\":" + Quote(family) +
                    ",\"icon\":" + Quote(ShellIcon(id)) + "}";
                Marshal.ReleaseComObject(item);
            } catch {}
        }
        return "{\"library\":[" + string.Join(",", entries.Values) + "]}";
    }

    static object Call(object target, string method, params object[] args) {
        return target.GetType().InvokeMember(method, System.Reflection.BindingFlags.InvokeMethod, null, target, args);
    }
    static object Get(object target, string property) {
        return target.GetType().InvokeMember(property, System.Reflection.BindingFlags.GetProperty, null, target, null);
    }

    // The icon the Start menu shows for the app, as a PNG data URL, transparency kept.
    static string ShellIcon(string id) {
        IShellItemImageFactory factory;
        Guid iid = typeof(IShellItemImageFactory).GUID;
        if (SHCreateItemFromParsingName(@"shell:AppsFolder\" + id, IntPtr.Zero, ref iid, out factory) != 0 || factory == null) return "";
        IntPtr bitmap = IntPtr.Zero;
        try {
            if (factory.GetImage(new SIZE { cx = 32, cy = 32 }, 0x4, out bitmap) != 0 || bitmap == IntPtr.Zero) return ""; // 0x4: icon only
            using (var image = ToImage(bitmap))
            using (var png = new System.IO.MemoryStream()) {
                image.Save(png, System.Drawing.Imaging.ImageFormat.Png);
                return "data:image/png;base64," + Convert.ToBase64String(png.ToArray());
            }
        } catch { return ""; }
        finally {
            if (bitmap != IntPtr.Zero) DeleteObject(bitmap);
            Marshal.ReleaseComObject(factory);
        }
    }

    // Image.FromHbitmap drops the alpha channel, so read the 32-bit pixels and keep their alpha when there is any.
    static System.Drawing.Bitmap ToImage(IntPtr handle) {
        using (var plain = System.Drawing.Image.FromHbitmap(handle)) {
            var bounds = new System.Drawing.Rectangle(0, 0, plain.Width, plain.Height);
            var data = plain.LockBits(bounds, System.Drawing.Imaging.ImageLockMode.ReadOnly, plain.PixelFormat);
            try {
                bool hasAlpha = false;
                if (System.Drawing.Image.GetPixelFormatSize(plain.PixelFormat) == 32) {
                    for (int y = 0; y < data.Height && !hasAlpha; y++)
                        for (int x = 0; x < data.Width; x++) {
                            int a = (Marshal.ReadInt32(data.Scan0, data.Stride * y + 4 * x) >> 24) & 0xff;
                            if (a > 0 && a < 255) { hasAlpha = true; break; }
                        }
                }
                if (!hasAlpha) return new System.Drawing.Bitmap(plain);
                using (var view = new System.Drawing.Bitmap(data.Width, data.Height, data.Stride, System.Drawing.Imaging.PixelFormat.Format32bppArgb, data.Scan0))
                    return new System.Drawing.Bitmap(view);
            } finally { plain.UnlockBits(data); }
        }
    }

    // The app's own display name ("Google Chrome" rather than "chrome"), from its version info.
    static string Label(string file, string name) {
        if (file.Length == 0) return name;
        string cached;
        if (labels.TryGetValue(file, out cached)) return cached;
        string result = name;
        try {
            var info = System.Diagnostics.FileVersionInfo.GetVersionInfo(file);
            string description = (info.FileDescription ?? "").Trim();
            if (description.Length == 0) description = (info.ProductName ?? "").Trim();
            foreach (var cut in new[] { " \u2014 ", " \u2013 ", " - ", ": " }) {
                int at = description.IndexOf(cut, StringComparison.Ordinal);
                if (at > 0) description = description.Substring(0, at);
            }
            if (description.Length > 0 && description.Length <= 40) result = description;
        } catch {}
        if (labels.Count > 256) labels.Clear();
        labels[file] = result;
        return result;
    }

    static string ProcessName(uint pid) { return System.IO.Path.GetFileNameWithoutExtension(Process(pid)[0]); }

    static string[] Process(uint pid) {
        if (pid == 0) return new[] { "", "" };
        string[] cached;
        if (processes.TryGetValue(pid, out cached)) return cached;
        string path = "", family = "";
        IntPtr process = OpenProcess(0x1000, false, pid); // PROCESS_QUERY_LIMITED_INFORMATION
        if (process != IntPtr.Zero) {
            try {
                var buffer = new StringBuilder(1024); int size = buffer.Capacity;
                if (QueryFullProcessImageName(process, 0, buffer, ref size)) path = buffer.ToString();
                uint length = 256; var packaged = new StringBuilder((int)length);
                if (GetPackageFamilyName(process, ref length, packaged) == 0) family = packaged.ToString();
            } catch {} finally { CloseHandle(process); }
        }
        if (processes.Count > 256) processes.Clear();
        var result = new[] { path, family };
        processes[pid] = result;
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
