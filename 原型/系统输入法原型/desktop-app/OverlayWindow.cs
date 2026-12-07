using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace UnicodeImeOverlay;

internal sealed class OverlayWindow : Form
{
    private const string Host = "unicode-ime.local";
    private const string Page = "https://" + Host + "/overlay.html";
    private const int HotkeyId = 1;
    private const int WmHotkey = 0x0312;
    private const int WmNcLButtonDown = 0x00A1;
    private const int WmEnterSizeMove = 0x0231;
    private const int WmExitSizeMove = 0x0232;
    private const int HtCaption = 2;
    private static readonly JsonSerializerOptions MessageJson = new(JsonSerializerDefaults.Web);
    private readonly string configPath = Path.Combine(AppContext.BaseDirectory, "config.json");
    private readonly string userDataPath = Path.Combine(AppContext.BaseDirectory, "user-data.json");
    private readonly WebView2 web = new() { Dock = DockStyle.Fill };
    private readonly NotifyIcon tray;
    private readonly ToolStripMenuItem pinItem = new();
    private readonly ToolStripMenuItem outputItem = new();
    private readonly ToolStripMenuItem opacityItem = new();
    private readonly bool checkWeb;
    private OverlayConfig config = new();
    private UserData userData = new();
    private bool hasUserDataFile;
    private TargetWindow? target;
    private bool englishPassthrough;
    private string? outputWarning;
    private bool registered, ready, committing, exiting, configReadable = true, userDataReadable = true;
    private bool peeking, pointerInside = true;
    private string? pendingNotice;
    private bool movingWindow;
    private int contentHeight = 160;
    public int ExitCode { get; private set; }

    public OverlayWindow(bool checkWeb)
    {
        this.checkWeb = checkWeb;
        Text = "Unicode v7-A1 悬浮输入器";
        FormBorderStyle = FormBorderStyle.None;
        ShowInTaskbar = false;
        TopMost = true;
        StartPosition = FormStartPosition.Manual;
        AutoScaleMode = AutoScaleMode.Dpi;
        Controls.Add(web);

        var menu = new ContextMenuStrip();
        menu.Items.Add("呼出/隐藏", null, (_, _) => Toggle());
        menu.Items.Add(pinItem);
        menu.Items.Add(outputItem);
        menu.Items.Add(opacityItem);
        menu.Items.Add("打开配置目录", null, (_, _) =>
            Process.Start(new ProcessStartInfo(AppContext.BaseDirectory) { UseShellExecute = true }));
        menu.Items.Add("退出", null, (_, _) => RequestExit());
        pinItem.Click += (_, _) => ChangeConfig(config with { Pinned = !config.Pinned });
        foreach (string mode in new[] { OutputPolicy.Auto, OutputPolicy.SendInput, OutputPolicy.Clipboard })
        {
            var item = new ToolStripMenuItem(OutputPolicy.Label(mode)) { Tag = mode };
            item.Click += (_, _) => ChangeConfig(config with { OutputMode = mode });
            outputItem.DropDownItems.Add(item);
        }
        foreach (var (label, alpha) in new[] { ("清晰 96%", 0.96), ("通透 88%", 0.88), ("轻透 74%", 0.74), ("幽灵 58%", 0.58) })
        {
            var item = new ToolStripMenuItem(label) { Tag = alpha };
            item.Click += (_, _) => ChangeConfig(config with { Opacity = alpha });
            opacityItem.DropDownItems.Add(item);
        }
        tray = new NotifyIcon
        {
            Text = Text, Icon = SystemIcons.Application, ContextMenuStrip = menu, Visible = !checkWeb
        };
        tray.MouseDown += (_, _) => { if (!Visible) CaptureTarget(); };
        tray.MouseDoubleClick += (_, e) => { if (e.Button == MouseButtons.Left) Toggle(); };

        if (!checkWeb)
        {
            try
            {
                if (File.Exists(configPath)) config = OverlayConfig.Load(configPath);
                else config.Save(configPath);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException)
            {
                configReadable = false;
                pendingNotice = "无法读取或创建 config.json，已使用默认值。修正文件后重启。";
            }

            try
            {
                hasUserDataFile = File.Exists(userDataPath);
                if (hasUserDataFile) userData = UserData.Load(userDataPath);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException)
            {
                userDataReadable = false;
                pendingNotice ??= "无法读取 user-data.json，当前会话收藏仅作临时展示。";
            }
        }

        ApplyThemeChrome();
        ApplyOpacity();
        RefreshMenu();
        _ = Handle;
        _ = web.Handle;
        if (!checkWeb) RegisterShortcut();
        BeginInvoke(new Action(InitializeWeb));
        if (checkWeb)
        {
            var timeout = new System.Windows.Forms.Timer { Interval = 15000 };
            timeout.Tick += (_, _) =>
            {
                timeout.Dispose();
                if (!exiting) FinishCheck(1, $"资源检查超时（网页 ready={ready}，WebView2 初始化={web.CoreWebView2 is not null}）。");
            };
            timeout.Start();
        }
    }

    private void ApplyThemeChrome()
    {
        var (bg, webBg, dark, borderBgr) = config.Theme switch
        {
            "paper" => (Color.FromArgb(246, 244, 236), Color.FromArgb(246, 244, 236), false, 0x00bcc7bfu),
            "obsidian" => (Color.FromArgb(17, 16, 27), Color.FromArgb(17, 16, 27), true, 0x00543a40u),
            _ => (Color.FromArgb(12, 22, 20), Color.FromArgb(12, 22, 20), true, 0x00445734u)
        };
        BackColor = bg;
        web.DefaultBackgroundColor = webBg;
        NativeInput.ApplyWindowChrome(Handle, dark, borderBgr);
    }

    private void ApplyOpacity()
    {
        double targetAlpha = peeking
            ? 0.18
            : config.AutoGhost && !pointerInside
                ? Math.Min(config.Opacity, 0.56)
                : config.Opacity;
        Opacity = Math.Clamp(targetAlpha, 0.18, 1.0);
    }

    private void RegisterShortcut()
    {
        if (!Hotkey.TryParse(config.Hotkey, out var hotkey))
        {
            Notify("config.json 中的热键无效。修改并重启，或用托盘呼出。");
            return;
        }
        registered = NativeInput.RegisterHotKey(Handle, HotkeyId, hotkey.Modifiers, hotkey.Key);
        if (!registered)
        {
            int error = Marshal.GetLastWin32Error();
            Notify(error == 1409
                ? $"热键 {config.Hotkey} 已被占用。可用托盘呼出。"
                : $"无法注册 {config.Hotkey}（Windows 错误 {error}）。可用托盘呼出。");
        }
    }

    private async void InitializeWeb()
    {
        try
        {
            string folder = Path.Combine(AppContext.BaseDirectory, "web");
            if (!File.Exists(Path.Combine(folder, "overlay.html")))
                throw new FileNotFoundException("程序同级 web/ 缺少 overlay.html。");
            string profile = Path.Combine(AppContext.BaseDirectory, "WebView2");
            var environment = await CoreWebView2Environment.CreateAsync(userDataFolder: profile);
            if (exiting) return;
            await web.EnsureCoreWebView2Async(environment);
            if (exiting) return;
            var core = web.CoreWebView2;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.SetVirtualHostNameToFolderMapping(Host, folder, CoreWebView2HostResourceAccessKind.Deny);
            core.NavigationStarting += (_, e) => e.Cancel = e.Uri != Page;
            core.NewWindowRequested += (_, e) => e.Handled = true;
            core.NavigationCompleted += (_, e) =>
            {
                if (!e.IsSuccess) WebFailed($"网页加载失败（{e.WebErrorStatus}）。");
            };
            core.ProcessFailed += (_, e) =>
            {
                if (e.ProcessFailedKind is CoreWebView2ProcessFailedKind.BrowserProcessExited
                    or CoreWebView2ProcessFailedKind.RenderProcessExited)
                {
                    ready = false;
                    if (Visible) HideAndRestore();
                    WebFailed($"WebView2 进程终止（{e.ProcessFailedKind}）。请退出后重启。");
                }
            };
            core.WebMessageReceived += ReceiveMessage;
            core.Navigate(Page);
            await Task.Delay(TimeSpan.FromSeconds(18));
            if (!checkWeb && !ready && !exiting) WebFailed("网页未完成初始化，请检查同级 web/ 资源。");
        }
        catch (Exception ex)
        {
            if (!exiting) WebFailed(ex.Message);
        }
    }

    protected override void WndProc(ref Message m)
    {
        if (m.Msg == WmHotkey && m.WParam == HotkeyId)
        {
            Toggle();
            return;
        }
        if (m.Msg == WmEnterSizeMove) movingWindow = true;
        if (m.Msg == WmExitSizeMove && movingWindow)
        {
            movingWindow = false;
            SetOverlaySize();
            if (config.X != Left || config.Y != Top) ChangeConfig(config with { X = Left, Y = Top });
        }
        base.WndProc(ref m);
    }

    private void Toggle()
    {
        if (committing || exiting) return;
        if (Visible)
        {
            if (englishPassthrough)
            {
                englishPassthrough = false;
                SendToPage(new { type = "leaveEnglish" });
                ShowOverlay();
                return;
            }
            HideAndRestore();
            return;
        }
        if (!ready)
        {
            Notify(pendingNotice ?? "网页正在初始化。");
            return;
        }
        CaptureTarget();
        ShowOverlay();
    }

    private void CaptureTarget()
    {
        nint foreground = NativeInput.GetForegroundWindow();
        if (foreground == 0 || IsShellWindow(foreground)) return;
        NativeInput.GetWindowThreadProcessId(foreground, out uint pid);
        if (pid == 0 || pid == Environment.ProcessId) return;
        var title = new System.Text.StringBuilder(512);
        NativeInput.GetWindowText(foreground, title, title.Capacity);
        string? processName = null;
        try
        {
            using var process = Process.GetProcessById((int)pid);
            processName = process.ProcessName;
        }
        catch (Exception ex) when (ex is ArgumentException or InvalidOperationException or System.ComponentModel.Win32Exception) { }
        target = new TargetWindow(foreground, pid, processName, title.ToString());
    }

    private sealed record TargetWindow(nint Handle, uint ProcessId, string? ProcessName, string Title)
    {
        public bool IsAlive => NativeInput.GetWindowThreadProcessId(Handle, out uint pid) != 0 && pid == ProcessId;
    }

    private void PublishTarget()
    {
        bool valid = target?.IsAlive == true;
        SendToPage(new
        {
            type = "target",
            app = valid ? target!.ProcessName ?? "未知应用" : "未锁定",
            title = valid ? target!.Title : "",
            method = valid ? OutputPolicy.Label(OutputPolicy.UsesClipboard(config.OutputMode, target!.ProcessName)
                ? OutputPolicy.Clipboard : OutputPolicy.SendInput) : ""
        });
    }

    private void BeginWindowMove()
    {
        if (!Visible || !NativeInput.LeftMouseDown()) return;
        NativeInput.ReleaseCapture();
        Point cursor = Cursor.Position;
        int coordinates = ((cursor.Y & 0xffff) << 16) | (cursor.X & 0xffff);
        NativeInput.SendMessage(Handle, WmNcLButtonDown, HtCaption, coordinates);
    }

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern int GetClassName(nint window, System.Text.StringBuilder name, int length);

    private static bool IsShellWindow(nint window)
    {
        var name = new System.Text.StringBuilder(128);
        GetClassName(window, name, name.Capacity);
        return name.ToString() is "Shell_TrayWnd" or "Shell_SecondaryTrayWnd" or "NotifyIconOverflowWindow"
            or "Progman" or "WorkerW" or "#32768";
    }

    private void ShowOverlay()
    {
        peeking = false;
        pointerInside = true;
        ApplyThemeChrome();
        ApplyOpacity();
        var area = config.X is int x && config.Y is int y
            ? Screen.FromPoint(new Point(x, y)).WorkingArea
            : Screen.FromHandle(target?.Handle ?? 0).WorkingArea;
        if (!Visible)
        {
            Location = new Point(config.X ?? (area.Left + area.Width * 3 / 5), config.Y ?? (area.Top + area.Height * 2 / 3));
            SetOverlaySize();
            Show();
        }
        Activate();
        NativeInput.SetForegroundWindow(Handle);
        web.Focus();
        PublishTarget();
        SendToPage(new { type = "focus" });
        if (outputWarning is not null) SendToPage(new { type = "notice", text = outputWarning });
    }

    protected override void OnDpiChanged(DpiChangedEventArgs e)
    {
        base.OnDpiChanged(e);
        if (Visible && !movingWindow) BeginInvoke(new Action(SetOverlaySize));
    }

    private void SetOverlaySize()
    {
        if (movingWindow) return;
        var area = Screen.FromPoint(Location).WorkingArea;
        double scale = DeviceDpi / 96.0;
        Size = new Size(Math.Min(area.Width, (int)Math.Ceiling(460 * scale)),
            Math.Min(area.Height, (int)Math.Ceiling(contentHeight * scale)));
        Location = new Point(Math.Clamp(Left, area.Left, area.Right - Width),
            Math.Clamp(Top, area.Top, area.Bottom - Height));
    }

    private void HideAndRestore()
    {
        peeking = false;
        pointerInside = true;
        ApplyOpacity();
        SendToPage(new { type = "reset" });
        englishPassthrough = false;
        if (target?.IsAlive == true && NativeInput.GetForegroundWindow() == Handle)
            NativeInput.SetForegroundWindow(target.Handle);
        Hide();
    }

    private async void ReceiveMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (e.Source != Page || exiting) return;
        try
        {
            using var json = JsonDocument.Parse(e.WebMessageAsJson);
            var message = json.RootElement;
            switch (message.GetProperty("type").GetString())
            {
                case "ready":
                    ready = true;
                    PublishConfig();
                    SendToPage(new { type = "userData", userData, initialized = hasUserDataFile });
                    if (pendingNotice is not null) SendToPage(new { type = "notice", text = pendingNotice });
                    if (checkWeb) await web.CoreWebView2.ExecuteScriptAsync("void window.verifyOverlayAssets()");
                    break;
                case "webCheck" when checkWeb:
                    FinishCheck(message.GetProperty("ok").GetBoolean() ? 0 : 1,
                        message.GetProperty("text").GetString() ?? "");
                    break;
                case "startupError":
                    WebFailed(message.GetProperty("text").GetString() ?? "脚本初始化失败。");
                    break;
                case "height":
                    contentHeight = Math.Clamp(message.GetProperty("value").GetInt32(), 80, 720);
                    if (Visible) SetOverlaySize();
                    break;
                case "hide" when Visible && !committing:
                    HideAndRestore();
                    break;
                case "commit" when Visible && !committing:
                    await Commit(message.GetProperty("text").GetString() ?? "",
                        message.TryGetProperty("english", out var english) && english.GetBoolean(),
                        message.TryGetProperty("bulk", out var bulk) && bulk.GetBoolean());
                    break;
                case "settings":
                    ReadSettings(message);
                    break;
                case "saveUserData":
                    SaveUserData(message);
                    break;
                case "peek" when Visible:
                    peeking = message.TryGetProperty("active", out var act) && act.GetBoolean();
                    ApplyOpacity();
                    break;
                case "hover" when Visible:
                    pointerInside = !message.TryGetProperty("inside", out var ins) || ins.GetBoolean();
                    ApplyOpacity();
                    break;
                case "readClipboard" when Visible && !committing:
                    SendToPage(new { type = "clipboard", text = Clipboard.GetText(TextDataFormat.UnicodeText) });
                    break;
                case "dragStart" when Visible && !committing:
                    BeginInvoke(new Action(BeginWindowMove));
                    break;
                case "enterEnglish" when Visible && !committing:
                    EnterEnglish();
                    break;
                case "leaveEnglish":
                    englishPassthrough = false;
                    break;
            }
        }
        catch (Exception ex) when (!exiting)
        {
            ReportOutputIssue(ex.Message);
        }
    }

    private void SaveUserData(JsonElement message)
    {
        if (!message.TryGetProperty("userData", out var raw)) return;
        var parsed = JsonSerializer.Deserialize<UserData>(raw.GetRawText(), MessageJson);
        if (parsed is null) return;
        userData = parsed.Sanitize();
        hasUserDataFile = true;
        if (!checkWeb && userDataReadable)
        {
            try { userData.Save(userDataPath); }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                ReportOutputIssue("收藏与最近记录保存失败。 " + ex.Message);
            }
        }
        SendToPage(new { type = "userData", userData, initialized = true });
    }

    private void ReadSettings(JsonElement message)
    {
        // Individual updates avoid reverting a tray change made before the page received it.
        JsonElement value = message.GetProperty("value");
        var updated = message.GetProperty("name").GetString() switch
        {
            "theme" => config with { Theme = OverlayConfig.NormalizeTheme(value.GetString()) },
            "keyboardVersion" => config with { KeyboardVersion = value.GetString() == "symbol" ? "symbol" : "text" },
            "order" => config with { Order = value.GetString() == "ABCD" ? "ABCD" : "BCDA" },
            "outputMode" => config with { OutputMode = OutputPolicy.Normalize(value.GetString()) },
            "mini" => config with { Mini = value.GetBoolean() },
            "pinned" => config with { Pinned = value.GetBoolean() },
            "showAlpha" => config with { ShowAlpha = value.GetBoolean() },
            "showHoverHint" => config with { ShowHoverHint = value.GetBoolean() },
            "opacity" => config with { Opacity = OverlayConfig.NormalizeOpacity(value.GetDouble()) },
            "autoGhost" => config with { AutoGhost = value.GetBoolean() },
            "fixedOrderOnly" => config with { FixedOrderOnly = value.GetBoolean() },
            "compatFilter" => config with { CompatFilter = OverlayConfig.NormalizeCompat(value.GetString()) },
            "sources" => config with
            {
                Sources = (JsonSerializer.Deserialize<SourceConfig>(value.GetRawText(), MessageJson) ?? config.Sources)
                    .EnsureAtLeastOne()
            },
            _ => config
        };
        ChangeConfig(updated);
    }

    private void ChangeConfig(OverlayConfig updated)
    {
        config = updated;
        ApplyThemeChrome();
        ApplyOpacity();
        RefreshMenu();
        PublishConfig();
        PublishTarget();
        if (checkWeb || !configReadable) return;
        try { config.Save(configPath); }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            ReportOutputIssue("配置保存失败。 " + ex.Message);
        }
    }

    private void RefreshMenu()
    {
        pinItem.Text = "切换单次/连续钉住模式 · 当前" + (config.Pinned ? "连续钉住" : "单次");
        pinItem.Checked = config.Pinned;
        outputItem.Text = "上屏方式 · " + OutputPolicy.Label(config.OutputMode);
        foreach (ToolStripMenuItem item in outputItem.DropDownItems)
            item.Checked = Equals(item.Tag, config.OutputMode);
        opacityItem.Text = $"透明度 · {(int)Math.Round(config.Opacity * 100)}%";
        foreach (ToolStripMenuItem item in opacityItem.DropDownItems)
            item.Checked = item.Tag is double d && Math.Abs(d - config.Opacity) < 0.03;
    }

    private void PublishConfig() => SendToPage(new { type = "settings", config });

    private void EnterEnglish()
    {
        if (target?.IsAlive == true && NativeInput.GetForegroundWindow() == Handle)
        {
            NativeInput.SetForegroundWindow(target.Handle);
            if (NativeInput.GetForegroundWindow() == target.Handle)
            {
                englishPassthrough = true;
                SendToPage(new { type = "englishReady" });
                return;
            }
        }
        ReportOutputIssue("英文直通未开启，无法将焦点切回原目标窗口。");
    }

    private async Task Commit(string text, bool enterEnglish, bool bulk = false)
    {
        outputWarning = null;
        if (text.Length is 0 or > 16384)
        {
            SendToPage(new { type = "commitResult", ok = false, text = "上屏文本长度无效。" });
            return;
        }
        committing = true;
        bool delivered = false;
        bool hidden = false;
        string? failure = null;
        TargetWindow? destination = target;
        bool keepOpen = enterEnglish || config.Pinned;
        bool useClipboard = OutputPolicy.UsesClipboard(config.OutputMode, destination?.ProcessName, bulk || text.Length > 16);
        try
        {
            if (destination?.IsAlive != true)
                throw new InvalidOperationException("原目标窗口已失效。请回到目标应用后重新呼出。");
            for (int i = 0; i < 30 && NativeInput.ModifiersDown() && !exiting; i++) await Task.Delay(10);
            if (exiting) return;
            if (NativeInput.ModifiersDown()) throw new InvalidOperationException("请松开修饰键后重试。");
            if (NativeInput.GetForegroundWindow() != Handle)
                throw new InvalidOperationException("悬浮窗已失去焦点。请回到悬浮窗后重试。");

            if (!keepOpen)
            {
                Hide();
                hidden = true;
            }
            NativeInput.SetForegroundWindow(destination.Handle);
            await Task.Delay(config.FocusDelayMs);
            if (exiting) return;
            RequireTarget(destination);
            if (useClipboard)
                failure = await Paste(text, destination, config.ClipboardRestoreDelayMs);
            else
                NativeInput.Send(NativeInput.EncodeUnicode(text));

            delivered = true;
            if (enterEnglish)
            {
                englishPassthrough = true;
                SendToPage(new { type = "englishReady" });
            }
            else if (keepOpen)
            {
                await Task.Delay(60);
                if (!exiting && NativeInput.GetForegroundWindow() == destination.Handle) ShowOverlay();
            }
        }
        catch (Exception ex)
        {
            failure = ex.Message;
        }
        finally
        {
            committing = false;
            if (exiting) Close();
            else
            {
                if (!delivered && (hidden || (destination is not null && NativeInput.GetForegroundWindow() == destination.Handle)))
                    ShowOverlay();
                SendToPage(new { type = "commitResult", ok = delivered, text = failure, keepOpen, committed = delivered && !enterEnglish && !bulk ? text : null });
                if (failure is not null) ReportOutputIssue(failure);
            }
        }
    }

    private static void RequireTarget(TargetWindow destination)
    {
        if (!destination.IsAlive || NativeInput.GetForegroundWindow() != destination.Handle)
            throw new InvalidOperationException("无法将焦点切回原目标窗口。请确认目标仍在前台后重试。");
        if (NativeInput.ModifiersDown())
            throw new InvalidOperationException("请松开修饰键后重试。");
    }

    private void ReportOutputIssue(string message)
    {
        outputWarning = message;
        SendToPage(new { type = "notice", text = message });
        Notify(message);
    }

    private static async Task<string?> Paste(string text, TargetWindow destination, int restoreDelayMs)
    {
        uint originalSequence = NativeInput.GetClipboardSequenceNumber();
        IDataObject? original = Clipboard.GetDataObject();
        string originalText = Clipboard.GetText(TextDataFormat.UnicodeText);
        IDataObject? backup = original;
        if (originalText.Length > 0)
        {
            var textBackup = new DataObject(DataFormats.UnicodeText, originalText);
            foreach (string format in new[] { DataFormats.Rtf, DataFormats.Html })
            {
                if (original?.GetData(format, false) is string richText)
                    textBackup.SetData(format, false, richText);
            }
            backup = textBackup;
        }
        if (NativeInput.GetClipboardSequenceNumber() != originalSequence)
            throw new InvalidOperationException("剪贴板内容刚被修改，请重试。");
        var replacement = new DataObject(DataFormats.UnicodeText, text);
        Clipboard.SetDataObject(replacement, true, 5, 20);
        uint replacementSequence = NativeInput.GetClipboardSequenceNumber();
        string? restoreError = null;
        try
        {
            RequireTarget(destination);
            NativeInput.Send(NativeInput.PasteKeys());
            await Task.Delay(restoreDelayMs);
        }
        finally
        {
            if (NativeInput.GetClipboardSequenceNumber() == replacementSequence)
            {
                try
                {
                    if (backup is not null && backup.GetFormats().Length > 0)
                        Clipboard.SetDataObject(backup, true, 5, 20);
                    else Clipboard.Clear();
                }
                catch (ExternalException)
                {
                    restoreError = "剪贴板还原失败，可能被其他应用占用。";
                    if (originalText.Length > 0 && NativeInput.GetClipboardSequenceNumber() == replacementSequence)
                    {
                        try
                        {
                            Clipboard.SetDataObject(new DataObject(DataFormats.UnicodeText, originalText), true, 5, 20);
                            restoreError = "剪贴板已恢复纯文本，其他格式未能恢复。";
                        }
                        catch (ExternalException) { }
                    }
                }
            }
        }
        return restoreError;
    }

    private void SendToPage(object data)
    {
        if (ready && !exiting) web.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(data, MessageJson));
    }

    private void Notify(string text)
    {
        if (exiting) return;
        tray.ShowBalloonTip(5000, Text, text, ToolTipIcon.Warning);
    }

    private void WebFailed(string text)
    {
        pendingNotice = text;
        if (checkWeb) FinishCheck(1, text);
        else Notify(text);
    }

    private void FinishCheck(int code, string result)
    {
        ExitCode = code;
        File.WriteAllText(Path.Combine(AppContext.BaseDirectory, "web-check.txt"), result + Environment.NewLine);
        RequestExit();
    }

    private void RequestExit()
    {
        exiting = true;
        if (!committing) Close();
    }

    protected override void OnFormClosed(FormClosedEventArgs e)
    {
        exiting = true;
        if (registered) NativeInput.UnregisterHotKey(Handle, HotkeyId);
        tray.Visible = false;
        tray.ContextMenuStrip?.Dispose();
        tray.Dispose();
        base.OnFormClosed(e);
        Application.ExitThread();
    }
}
