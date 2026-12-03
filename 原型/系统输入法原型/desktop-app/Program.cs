namespace UnicodeImeOverlay;

internal static class Program
{
    internal const string InstanceName = @"Local\UnicodeImeOverlay.v7-A1";

    internal static Mutex OpenInstance(string name, out bool created) => new(false, name, out created);

    [STAThread]
    private static int Main(string[] args)
    {
        bool checkWeb = args is ["--check-web"];
        using var instance = OpenInstance(InstanceName, out bool first);
        if (!first) return 2;
        ApplicationConfiguration.Initialize();
        using var overlay = new OverlayWindow(checkWeb);
        Application.Run();
        return overlay.ExitCode;
    }
}
