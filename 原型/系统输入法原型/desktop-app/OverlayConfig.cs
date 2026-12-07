using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace UnicodeImeOverlay;

internal sealed record SourceConfig
{
    public bool Block { get; init; }
    public bool Shape { get; init; } = true;
    public bool Personal { get; init; }

    public SourceConfig EnsureAtLeastOne() =>
        Block || Shape || Personal ? this : this with { Shape = true };
}

internal sealed record OverlayConfig
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    public string Hotkey { get; init; } = "Ctrl+Shift+U";
    public string Theme { get; init; } = "jade";
    public string KeyboardVersion { get; init; } = "text";
    public bool Mini { get; init; } = true;
    public bool Pinned { get; init; }
    public string OutputMode { get; init; } = OutputPolicy.Auto;
    public int FocusDelayMs { get; init; } = 100;
    public int ClipboardRestoreDelayMs { get; init; } = 250;
    public string Order { get; init; } = "BCDA";
    public bool ShowAlpha { get; init; } = true;
    public bool ShowHoverHint { get; init; } = true;
    public double Opacity { get; init; } = 0.88;
    public bool AutoGhost { get; init; }
    public bool FixedOrderOnly { get; init; }
    public string CompatFilter { get; init; } = "all";
    public SourceConfig Sources { get; init; } = new();
    public int? X { get; init; }
    public int? Y { get; init; }

    [JsonExtensionData]
    public Dictionary<string, JsonElement>? Extra { get; init; }

    internal static string NormalizeTheme(string? theme) => theme switch
    {
        "light" or "paper" => "paper",
        "obsidian" => "obsidian",
        _ => "jade"
    };

    internal static string NormalizeCompat(string? value) => value switch
    {
        "local" => "local",
        "universal" => "universal",
        _ => "all"
    };

    internal static double NormalizeOpacity(double value) =>
        double.IsFinite(value) ? Math.Round(Math.Clamp(value, 0.38, 1.0), 2) : 0.88;

    public static OverlayConfig Load(string path)
    {
        var config = JsonSerializer.Deserialize<OverlayConfig>(File.ReadAllText(path), Json)
            ?? throw new JsonException("配置必须是 JSON 对象。");
        return config with
        {
            Theme = NormalizeTheme(config.Theme),
            KeyboardVersion = config.KeyboardVersion == "symbol" ? "symbol" : "text",
            OutputMode = OutputPolicy.Normalize(config.OutputMode),
            FocusDelayMs = Math.Clamp(config.FocusDelayMs, 0, 1000),
            ClipboardRestoreDelayMs = Math.Clamp(config.ClipboardRestoreDelayMs, 120, 2000),
            Order = config.Order == "ABCD" ? "ABCD" : "BCDA",
            Opacity = NormalizeOpacity(config.Opacity),
            CompatFilter = NormalizeCompat(config.CompatFilter),
            Sources = (config.Sources ?? new SourceConfig()).EnsureAtLeastOne()
        };
    }

    public void Save(string path)
    {
        string temporary = path + ".tmp";
        File.WriteAllText(temporary, JsonSerializer.Serialize(this, Json) + Environment.NewLine);
        File.Move(temporary, path, overwrite: true);
    }
}

internal readonly record struct Hotkey(uint Modifiers, uint Key)
{
    public static bool TryParse(string? text, out Hotkey hotkey)
    {
        hotkey = default;
        string[] parts = (text ?? "").Split('+', StringSplitOptions.TrimEntries);
        if (parts.Length < 2) return false;
        uint modifiers = 0;
        foreach (string part in parts[..^1])
        {
            uint flag = part.ToUpperInvariant() switch
            {
                "ALT" => 1, "CTRL" => 2, "SHIFT" => 4, "WIN" => 8, _ => 0
            };
            if (flag == 0 || (modifiers & flag) != 0) return false;
            modifiers |= flag;
        }

        string key = parts[^1].ToUpperInvariant();
        if (key.Length == 1 && (key[0] is >= 'A' and <= 'Z' or >= '0' and <= '9'))
            hotkey = new(modifiers | 0x4000, key[0]); // MOD_NOREPEAT
        else if (key.StartsWith('F') && int.TryParse(key.AsSpan(1), out int n) && n is >= 1 and <= 24)
            hotkey = new(modifiers | 0x4000, (uint)(0x6f + n));
        return hotkey.Key != 0;
    }
}
