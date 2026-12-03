using System.Runtime.InteropServices;
using Xunit;

namespace UnicodeImeOverlay.Tests;

public sealed class OverlayTests
{
    [Theory]
    [InlineData("○", 0x25cb, -1)]
    [InlineData("↗", 0x2197, -1)]
    [InlineData("𑌠", 0xd804, 0xdf20)]
    [InlineData("𐓪", 0xd801, 0xdcea)]
    [InlineData("🐱", 0xd83d, 0xdc31)]
    [InlineData("\u0301", 0x0301, -1)]
    public void UnicodeInputPairsUseOriginalUtf16Units(string value, int first, int second)
    {
        var expected = second < 0 ? new[] { first } : new[] { first, second };
        AssertEvents(value, expected);
    }

    [Fact]
    public void MixedTextDoesNotInsertADottedCircleOrReorderUnits()
    {
        AssertEvents("○𑌠𐓪🐱\u0301", [0x25cb, 0xd804, 0xdf20, 0xd801, 0xdcea, 0xd83d, 0xdc31, 0x0301]);
    }

    private static void AssertEvents(string text, int[] units)
    {
        var events = NativeInput.EncodeUnicode(text);
        Assert.Equal(units.Length * 2, events.Length);
        for (int i = 0; i < events.Length; i++)
        {
            var key = events[i].Data.Keyboard;
            Assert.Equal(1u, events[i].Type);
            Assert.Equal(0, key.VirtualKey);
            Assert.Equal(units[i / 2], key.Scan);
            Assert.Equal(i % 2 == 0 ? 0x0004u : 0x0006u, key.Flags);
        }
    }

    [Fact]
    public void NativeInputHasWindowsAbiStride()
    {
        Assert.Equal(IntPtr.Size == 8 ? 40 : 28, Marshal.SizeOf<NativeInput.Input>());
    }

    [Fact]
    public void NamedMutexBlocksSecondInstanceUntilAllHandlesClose()
    {
        string testMutex = Program.InstanceName + ".Test." + Guid.NewGuid().ToString("N");
        using (var first = new Mutex(false, testMutex, out bool firstCreated))
        {
            Assert.True(firstCreated);
            using var second = new Mutex(false, testMutex, out bool secondCreated);
            Assert.False(secondCreated);
        }
        using var next = new Mutex(false, testMutex, out bool nextCreated);
        Assert.True(nextCreated);
    }

    [Fact]
    public void ConfigRoundTripsLegacyThemesOpacityAndSources()
    {
        var dir = Directory.CreateTempSubdirectory("UnicodeImeOverlay-tests-");
        string path = Path.Combine(dir.FullName, "config.json");
        try
        {
            File.WriteAllText(path, """{"theme":"light","futureOption":48}""");
            var old = OverlayConfig.Load(path);
            Assert.Equal("paper", old.Theme);
            Assert.Equal("Ctrl+Shift+U", old.Hotkey);
            Assert.Equal(0.88, old.Opacity);
            Assert.True(old.Mini);
            Assert.True(old.Sources.Shape);

            var changed = old with
            {
                X = -240, Y = 185, Pinned = true, Mini = false, Theme = "obsidian",
                KeyboardVersion = "symbol", Hotkey = "Alt+F8", OutputMode = "clipboard", Order = "ABCD",
                ShowAlpha = false, ShowHoverHint = false, Opacity = 0.74, AutoGhost = true, FixedOrderOnly = true,
                Sources = new SourceConfig { Block = true, Shape = true, Personal = true }
            };
            changed.Save(path);
            var loaded = OverlayConfig.Load(path);
            Assert.Equal(changed with { Extra = null }, loaded with { Extra = null });
            Assert.Equal(48, loaded.Extra!["futureOption"].GetInt32());
            Assert.False(File.Exists(path + ".tmp"));

            Assert.Equal(0.38, OverlayConfig.NormalizeOpacity(0.05));
            Assert.Equal(1.0, OverlayConfig.NormalizeOpacity(1.5));
            Assert.Equal("jade", OverlayConfig.NormalizeTheme("dark"));
            Assert.True(new SourceConfig { Block = false, Shape = false, Personal = false }.EnsureAtLeastOne().Shape);
        }
        finally
        {
            File.Delete(path);
            File.Delete(path + ".tmp");
            dir.Delete();
        }
    }

    [Fact]
    public void UserDataStoreSanitizesDuplicatesAndRoundTripsAtomically()
    {
        var dir = Directory.CreateTempSubdirectory("UnicodeImeOverlay-userdata-");
        string path = Path.Combine(dir.FullName, "user-data.json");
        try
        {
            var raw = new UserData
            {
                Favorites =
                [
                    new FavoriteEntry { Text = "○", Aliases = [" CIR ", "cir", ""], Note = " 圆 " },
                    new FavoriteEntry { Text = "○", Aliases = ["dup"], Note = "should skip" },
                    new FavoriteEntry { Text = "☆", Aliases = [], Note = "empty aliases skipped" }
                ],
                Recent = ["○", "🐱", "○", "", "𑌠"]
            };
            raw.Save(path);
            var loaded = UserData.Load(path);
            Assert.Single(loaded.Favorites);
            Assert.Equal("○", loaded.Favorites[0].Text);
            Assert.Equal(["cir"], loaded.Favorites[0].Aliases);
            Assert.Equal("圆", loaded.Favorites[0].Note);
            Assert.Equal(["○", "🐱", "𑌠"], loaded.Recent);
            Assert.False(File.Exists(path + ".tmp"));
        }
        finally
        {
            File.Delete(path);
            File.Delete(path + ".tmp");
            dir.Delete();
        }
    }

    [Theory]
    [InlineData("Ctrl+Shift+U", 0x4006u, 0x55u)]
    [InlineData(" Alt + F8 ", 0x4001u, 0x77u)]
    public void HotkeyParsesSupportedValues(string input, uint modifiers, uint key)
    {
        Assert.True(Hotkey.TryParse(input, out var result));
        Assert.Equal(new Hotkey(modifiers, key), result);
    }

    [Theory]
    [InlineData("U")]
    [InlineData("Ctrl+Ctrl+U")]
    [InlineData("Ctrl+F99")]
    [InlineData(null)]
    public void HotkeyRejectsInvalidValues(string? input) => Assert.False(Hotkey.TryParse(input, out _));

    [Fact]
    public void BulkOutputAlwaysUsesClipboardEvenWhenSendInputSelected()
    {
        Assert.False(OutputPolicy.UsesClipboard(OutputPolicy.SendInput, "notepad", bulk: false));
        Assert.True(OutputPolicy.UsesClipboard(OutputPolicy.SendInput, "notepad", bulk: true));
        Assert.True(OutputPolicy.UsesClipboard(OutputPolicy.Auto, "notepad", bulk: true));
    }
}
