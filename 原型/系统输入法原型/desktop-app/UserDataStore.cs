using System.Text.Encodings.Web;
using System.Text.Json;

namespace UnicodeImeOverlay;

internal sealed record FavoriteEntry
{
    public string Text { get; init; } = "";
    public List<string> Aliases { get; init; } = [];
    public string Note { get; init; } = "";
}

internal sealed record UserData
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    public List<FavoriteEntry> Favorites { get; init; } = [];
    public List<string> Recent { get; init; } = [];

    public UserData Sanitize()
    {
        var favs = new List<FavoriteEntry>();
        var seenFav = new HashSet<string>(StringComparer.Ordinal);
        foreach (var f in Favorites ?? [])
        {
            if (string.IsNullOrEmpty(f.Text) || !seenFav.Add(f.Text)) continue;
            var aliases = (f.Aliases ?? [])
                .Select(a => a.Trim().ToLowerInvariant())
                .Where(a => a.Length > 0 && a.Length <= 24)
                .Distinct(StringComparer.Ordinal)
                .ToList();
            if (aliases.Count == 0) continue;
            favs.Add(new FavoriteEntry
            {
                Text = f.Text,
                Aliases = aliases,
                Note = (f.Note ?? "").Trim()
            });
        }

        var rec = new List<string>();
        var seenRec = new HashSet<string>(StringComparer.Ordinal);
        foreach (var item in Recent ?? [])
        {
            if (string.IsNullOrWhiteSpace(item) || !seenRec.Add(item)) continue;
            rec.Add(item);
            if (rec.Count >= 36) break;
        }

        return new UserData { Favorites = favs, Recent = rec };
    }

    public static UserData Load(string path)
    {
        if (!File.Exists(path)) return new UserData();
        var data = JsonSerializer.Deserialize<UserData>(File.ReadAllText(path), Json)
            ?? throw new JsonException("user-data.json 必须是 JSON 对象。");
        return data.Sanitize();
    }

    public void Save(string path)
    {
        var clean = Sanitize();
        string temporary = path + ".tmp";
        File.WriteAllText(temporary, JsonSerializer.Serialize(clean, Json) + Environment.NewLine);
        File.Move(temporary, path, overwrite: true);
    }
}
