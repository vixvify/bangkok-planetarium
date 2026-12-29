using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Bangkok Planetarium")]
[assembly: AssemblyProduct("Bangkok Planetarium")]
[assembly: AssemblyDescription("ท้องฟ้าจำลองกรุงเทพ • อาคาร 1 เอกมัย")]
[assembly: AssemblyVersion("1.1.0.0")]
[assembly: AssemblyFileVersion("1.1.0.0")]
[assembly: AssemblyCompany("Bangkok Planetarium 3D Project")]

internal sealed class Planetarium : Form {
    const string Origin = "https://planetarium.invalid/";
    readonly WebView2 view = new WebView2();
    readonly Label loading = new Label();
    FormWindowState savedState;
    Rectangle savedBounds;
    bool failed;
    readonly string profile;

    [STAThread]
    static void Main() {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Planetarium());
    }

    Planetarium() {
        Text = "ท้องฟ้าจำลองกรุงเทพ   •   Bangkok Planetarium";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        ClientSize = new Size(1280, 800);
        MinimumSize = new Size(820, 550);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(13,31,53);
        loading.Text = "ท้องฟ้าจำลองกรุงเทพ\r\nกำลังเตรียมห้องฉายดาว…";
        loading.ForeColor = Color.FromArgb(255,214,151);
        loading.Font = new Font("Leelawadee UI", 17, FontStyle.Bold);
        loading.Dock = DockStyle.Fill;
        loading.TextAlign = ContentAlignment.MiddleCenter;
        Controls.Add(loading);
        view.Dock = DockStyle.Fill;
        view.DefaultBackgroundColor = BackColor;
        Controls.Add(view);
        profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                               "BangkokPlanetarium", "WebView2");
#if QA
        profile = Path.Combine(Application.StartupPath,"qa-profile");
        ShowInTaskbar = false;
        Opacity = 0;
        var timeout = new Timer { Interval = 118000 };
        timeout.Tick += (s,e) => Fail("Verification timed out");
        timeout.Start();
#else
        WindowState = FormWindowState.Maximized;
#endif
        Shown += Start;
    }

    async void Start(object sender, EventArgs args) {
        try {
            var env = await CoreWebView2Environment.CreateAsync(null, profile);
            await view.EnsureCoreWebView2Async(env);
            var core = view.CoreWebView2;
            var settings = core.Settings;
            settings.AreDefaultContextMenusEnabled = false;
            settings.AreBrowserAcceleratorKeysEnabled = false;
            settings.AreDevToolsEnabled = false;
            settings.IsStatusBarEnabled = false;
            settings.IsZoomControlEnabled = false;
            settings.AreHostObjectsAllowed = false;
            view.AllowExternalDrop = true;
            core.NewWindowRequested += (s,e) => e.Handled = true;
            core.NavigationStarting += (s,e) => e.Cancel = e.Uri != Origin+"index.html";
            core.PermissionRequested += (s,e) => e.State = CoreWebView2PermissionState.Deny;
            core.ContainsFullScreenElementChanged += (s,e) => Fullscreen(core.ContainsFullScreenElement);
            core.ProcessFailed += (s,e) => {
                if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited ||
                    e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited)
                    Fail("ระบบแสดงผลหยุดทำงาน กรุณาเปิดโปรแกรมอีกครั้ง");
            };
            core.NavigationCompleted += (s,e) => {
                if (!e.IsSuccess) { Fail(e.WebErrorStatus.ToString()); return; }
                loading.Visible = false;
                view.Focus();
            };
            // Resolve only embedded files. The .invalid origin is local to the view.
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (s,e) => {
                string uri = e.Request.Uri;
                if (uri.StartsWith("blob:",StringComparison.Ordinal) || uri.StartsWith("data:",StringComparison.Ordinal)) return;
                string name = uri.StartsWith(Origin,StringComparison.Ordinal) ? uri.Substring(Origin.Length) : "";
                var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("site/"+name);
                if (stream==null) {
                    e.Response = env.CreateWebResourceResponse(null,404,"Not Found","");
                    return;
                }
                string mime = name.EndsWith(".js") ? "text/javascript; charset=utf-8" :
                              name.EndsWith(".css") ? "text/css; charset=utf-8" :
                              name.EndsWith(".html") ? "text/html; charset=utf-8" : "model/gltf-binary";
                e.Response = env.CreateWebResourceResponse(stream,200,"OK",
                    "Content-Type: "+mime+"\r\nContent-Length: "+stream.Length+
                    "\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff");
            };
#if QA
            core.WebMessageReceived += Check;
            await core.AddScriptToExecuteOnDocumentCreatedAsync(
                "window.addEventListener('error',e=>chrome.webview.postMessage('FAIL '+e.message));");
#else
            settings.IsWebMessageEnabled = false;
#endif
            core.Navigate(Origin+"index.html");
        } catch (WebView2RuntimeNotFoundException) {
            Fail("ต้องใช้ Microsoft Edge WebView2 Runtime เพื่อเปิดโปรแกรม");
        } catch (Exception ex) {
            Fail(ex.Message);
        }
    }

    void Fullscreen(bool enabled) {
        if (enabled && FormBorderStyle != FormBorderStyle.None) {
            savedState = WindowState;
            savedBounds = WindowState==FormWindowState.Normal ? Bounds : RestoreBounds;
            var screen = Screen.FromControl(this);
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = screen.Bounds;
        } else if (!enabled && FormBorderStyle == FormBorderStyle.None) {
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = savedBounds;
            WindowState = savedState;
        }
    }

    void Fail(string reason) {
        if (failed || IsDisposed || Disposing) return;
        failed = true;
        Environment.ExitCode = 1;
#if QA
        Log("ERROR "+reason);
#else
        MessageBox.Show(this,reason,Text,MessageBoxButtons.OK,MessageBoxIcon.Error);
#endif
        Close();
    }
#if QA
    void Log(string msg) {
        File.AppendAllText(Path.Combine(Application.StartupPath,"check.log"),msg+Environment.NewLine);
    }
    async void Check(object sender, CoreWebView2WebMessageReceivedEventArgs args) {
        string msg = args.TryGetWebMessageAsString();
        Log(msg);
        if (msg.StartsWith("FAIL")) { Fail(msg);return; }
        if (msg=="PASS") { Close();return; }
        if (msg=="hall") {
            // Exercise playback after a user gesture, as with the file chooser.
            foreach (var kind in new[]{"mousePressed","mouseReleased"})
                await view.CoreWebView2.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent",
                    "{\"type\":\""+kind+"\",\"x\":130,\"y\":36,\"button\":\"left\",\"clickCount\":1}");
        }
        if (msg=="hall" || msg=="playing" || msg=="changed" || msg=="closed" || msg=="night" || msg=="day" || msg=="sun" || msg=="lobby" || msg=="threshold" || msg=="lens" || msg=="reverse" || msg=="noon" || msg=="options" || msg=="sideDay" || msg=="sideNight" || msg=="both" || msg=="skyHall" || msg=="gallery" || msg=="suit" || msg=="exit" || msg=="walkway" || msg=="galaxy" || msg=="sideView" || msg=="mount") {
            using(var f=File.Create(Path.Combine(Application.StartupPath,msg+".png")))
                await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,f);
            if (!IsDisposed) view.CoreWebView2.PostWebMessageAsString("saved");
        }
    }
#endif
}
