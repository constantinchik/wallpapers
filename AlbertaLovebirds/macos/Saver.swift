// The screen saver: shows ../wallpaper in a web view, in the mood that mood-follower (constantinchik/mood-sync) wrote down.
import ScreenSaver
import WebKit

@objc(AlbertaLovebirdsView)
final class AlbertaLovebirdsView: ScreenSaverView, WKNavigationDelegate {
    private var web: WKWebView?
    private var timer: Timer?
    private var shown = ""
    private var loaded = false

    // The sandbox gives the saver a home of its own, so NSHomeDirectory() would be the wrong one
    private static let moodFile: String = {
        let home = getpwuid(getuid()).map { String(cString: $0.pointee.pw_dir) } ?? NSHomeDirectory()
        return home + "/Library/Application Support/AlbertaLovebirds/mood"
    }()
    private lazy var page = Bundle(for: Self.self).resourceURL!.appendingPathComponent("wallpaper")
    private lazy var palettes: [String: [String: Any]] = {
        guard let data = try? Data(contentsOf: page.appendingPathComponent("palettes.json")) else { return [:] }
        return (try? JSONSerialization.jsonObject(with: data)) as? [String: [String: Any]] ?? [:]
    }()

    override init?(frame: NSRect, isPreview: Bool) {
        super.init(frame: frame, isPreview: isPreview)
        wantsLayer = true
        layer?.backgroundColor = NSColor.black.cgColor
        // macOS can keep the saver's process alive, and does not always call stopAnimation
        DistributedNotificationCenter.default().addObserver(self, selector: #selector(close),
            name: Notification.Name("com.apple.screensaver.willstop"), object: nil)
    }
    required init?(coder: NSCoder) { fatalError("not used") }
    deinit { DistributedNotificationCenter.default().removeObserver(self) }

    override func startAnimation() { super.startAnimation(); open() }
    override func stopAnimation() { super.stopAnimation(); close() }
    override var hasConfigureSheet: Bool { false }
    override func draw(_ rect: NSRect) { NSColor.black.setFill(); rect.fill() }

    private func open() {
        guard web == nil else { return }
        shown = mood()
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        // The page starts with the palette it finds here, so it never flashes the default mood
        config.userContentController.addUserScript(WKUserScript(
            source: "try { localStorage.palette = \(quoted(palette(shown))); } catch (e) {}",
            injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let view = WKWebView(frame: bounds, configuration: config)
        view.autoresizingMask = [.width, .height]
        view.navigationDelegate = self
        addSubview(view)
        web = view
        view.loadFileURL(page.appendingPathComponent("index.html"), allowingReadAccessTo: page)
        timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in self?.follow() }
    }

    @objc private func close() {
        timer?.invalidate(); timer = nil
        web?.stopLoading(); web?.removeFromSuperview(); web = nil   // ends the drawing and frees the GPU
        loaded = false
    }

    private func follow() {
        let now = mood()
        guard loaded, now != shown else { return }
        shown = now
        paint()
    }
    private func paint() { web?.evaluateJavaScript("livelyPropertyListener('palette', \(quoted(palette(shown))))") }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { loaded = true; paint() }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { loaded = false; webView.reload() }

    private func mood() -> String {
        let name = (try? String(contentsOfFile: Self.moodFile, encoding: .utf8))?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        return palettes[name] != nil ? name : shown.isEmpty ? "Aurora" : shown
    }
    // The same text that wallpaper.cs gives to Lively on Windows
    private func palette(_ mood: String) -> String {
        let p = palettes[mood] ?? [:]
        return [p["colors"] as? String, p["sky"] as? String, (p["scene"] as? String).map { "scene:" + $0 }]
            .compactMap { $0 }.joined(separator: " / ")
    }
    private func quoted(_ s: String) -> String {
        String(data: try! JSONSerialization.data(withJSONObject: s, options: .fragmentsAllowed), encoding: .utf8)!
    }
}
