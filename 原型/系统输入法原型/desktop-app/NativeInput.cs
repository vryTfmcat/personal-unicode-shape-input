using System.Runtime.InteropServices;

namespace UnicodeImeOverlay;

internal static class NativeInput
{
    internal const uint Unicode = 0x0004;
    internal const uint KeyUp = 0x0002;
    private const int DwmwaUseImmersiveDarkMode = 20;
    private const int DwmwaWindowCornerPreference = 33;
    private const int DwmwaBorderColor = 34;
    private const int DwmwcpRound = 2;

    [StructLayout(LayoutKind.Sequential)]
    internal struct Input
    {
        public uint Type;
        public InputUnion Data;
    }

    [StructLayout(LayoutKind.Explicit)]
    internal struct InputUnion
    {
        [FieldOffset(0)] public KeyboardInput Keyboard;
        [FieldOffset(0)] public MouseInput Mouse;
    }

    [StructLayout(LayoutKind.Sequential)]
    internal struct KeyboardInput
    {
        public ushort VirtualKey;
        public ushort Scan;
        public uint Flags;
        public uint Time;
        public nuint ExtraInfo;
    }

    // INPUT also contains MOUSEINPUT. Its size determines the union's native stride.
    [StructLayout(LayoutKind.Sequential)]
    internal struct MouseInput
    {
        public int X, Y;
        public uint MouseData, Flags, Time;
        public nuint ExtraInfo;
    }

    internal static Input[] EncodeUnicode(string text)
    {
        var inputs = new Input[text.Length * 2];
        for (int i = 0; i < text.Length; i++)
        {
            inputs[2 * i] = Key(0, text[i], Unicode);
            inputs[2 * i + 1] = Key(0, text[i], Unicode | KeyUp);
        }
        return inputs;
    }

    internal static Input[] PasteKeys() =>
        [Key(0x11, 0, 0), Key(0x56, 0, 0), Key(0x56, 0, KeyUp), Key(0x11, 0, KeyUp)];

    private static Input Key(ushort virtualKey, ushort scan, uint flags) => new()
    {
        Type = 1,
        Data = new InputUnion { Keyboard = new KeyboardInput { VirtualKey = virtualKey, Scan = scan, Flags = flags } }
    };

    internal static void Send(Input[] inputs)
    {
        uint sent = SendInput((uint)inputs.Length, inputs, Marshal.SizeOf<Input>());
        if (sent != inputs.Length)
            throw new InvalidOperationException($"Windows 只接受了 {sent}/{inputs.Length} 个键盘事件。错误代码 {Marshal.GetLastWin32Error()}。");
    }

    internal static bool ModifiersDown() =>
        IsDown(0x10) || IsDown(0x11) || IsDown(0x12) || IsDown(0x5b) || IsDown(0x5c);

    private static bool IsDown(int key) => (GetAsyncKeyState(key) & 0x8000) != 0;

    internal static void ApplyWindowChrome(nint window, bool dark, uint borderBgr)
    {
        if (window == 0) return;
        try
        {
            int round = DwmwcpRound;
            _ = DwmSetWindowAttribute(window, DwmwaWindowCornerPreference, ref round, sizeof(int));
            int darkVal = dark ? 1 : 0;
            _ = DwmSetWindowAttribute(window, DwmwaUseImmersiveDarkMode, ref darkVal, sizeof(int));
            int border = unchecked((int)borderBgr);
            _ = DwmSetWindowAttribute(window, DwmwaBorderColor, ref border, sizeof(int));
        }
        catch (Exception ex) when (ex is DllNotFoundException or EntryPointNotFoundException)
        {
            // Older Windows builds silently fall back to standard borderless form.
        }
    }

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(nint hwnd, int attr, ref int attrValue, int attrSize);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern uint SendInput(uint count, Input[] inputs, int size);
    [DllImport("user32.dll")]
    private static extern short GetAsyncKeyState(int key);
    [DllImport("user32.dll")]
    internal static extern nint GetForegroundWindow();
    [DllImport("user32.dll")]
    internal static extern bool SetForegroundWindow(nint window);
    [DllImport("user32.dll")]
    internal static extern bool IsWindow(nint window);
    [DllImport("user32.dll", SetLastError = true)]
    internal static extern bool RegisterHotKey(nint window, int id, uint modifiers, uint key);
    [DllImport("user32.dll")]
    internal static extern bool UnregisterHotKey(nint window, int id);
    [DllImport("user32.dll")]
    internal static extern uint GetClipboardSequenceNumber();

    [DllImport("user32.dll")]
    internal static extern uint GetWindowThreadProcessId(nint window, out uint processId);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    internal static extern int GetWindowText(nint window, System.Text.StringBuilder text, int length);

    [DllImport("user32.dll")]
    internal static extern bool ReleaseCapture();

    [DllImport("user32.dll")]
    internal static extern nint SendMessage(nint window, uint message, nint wParam, nint lParam);

    internal static bool LeftMouseDown() => IsDown(0x01);
}
