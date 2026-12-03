namespace UnicodeImeOverlay;

internal static class OutputPolicy
{
    internal const string Auto = "auto";
    internal const string SendInput = "sendInput";
    internal const string Clipboard = "clipboard";

    private static readonly HashSet<string> ClipboardApplications = new(StringComparer.OrdinalIgnoreCase)
    {
        "Obsidian", "Code", "Code - Insiders", "VSCodium", "Cursor", "Notion",
        "chrome", "chromium", "msedge", "brave", "vivaldi", "opera", "WeChat", "Weixin"
    };

    internal static string Normalize(string? mode) => mode is SendInput or Clipboard ? mode : Auto;

    internal static bool UsesClipboard(string mode, string? processName, bool bulk = false) =>
        bulk || mode == Clipboard || (mode == Auto && processName is not null && ClipboardApplications.Contains(processName));

    internal static string Label(string mode) => mode switch
    {
        SendInput => "SendInput", Clipboard => "剪贴板", _ => "自动"
    };
}
