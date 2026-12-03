package cz.volnekino.tv;

import android.app.Activity;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

/** Obal kolem WebView: rozhraní je v assets/www, nativní část řeší klávesy ovladače, online katalog a stahování titulků. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String BASE = "https://" + HOST + "/www/";
    private static final int MAX_BYTES = 8 * 1024 * 1024;
    private WebView web;
    private SharedPreferences prefs;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        prefs = getSharedPreferences("volnekino", MODE_PRIVATE);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0D0F14);
        setContentView(web);
        hideSystemUi();
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                String p = u.getPath() == null ? "" : u.getPath();
                try {
                    if (p.startsWith("/www/")) return asset(p.substring(1));
                    if (p.equals("/catalog-remote")) return remote(catalogUrl(), "application/json");
                    if (p.equals("/proxy")) return remote(u.getQueryParameter("u"), "text/plain");
                } catch (Exception e) { /* níže vrátíme 404 */ }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                // Hlavní okno nikdy neopustí aplikaci; vložené rámce (YouTube) se řídí samy.
                return r.isForMainFrame() && !HOST.equals(r.getUrl().getHost());
            }
        });
        if (b == null) web.loadUrl(BASE + "index.html"); else web.restoreState(b);
    }

    private String catalogUrl() {
        String u = prefs.getString("catalogUrl", "");
        return u.isEmpty() ? BuildConfig.CATALOG_URL : u;   // prázdné nastavení = výchozí adresa
    }

    private WebResourceResponse asset(String path) throws Exception {
        String mime = path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "application/javascript"
                : path.endsWith(".css") ? "text/css" : path.endsWith(".json") ? "application/json" : "application/octet-stream";
        return new WebResourceResponse(mime, "utf-8", getAssets().open(path));
    }

    /** Stáhne malý textový soubor (katalog, titulky) přes HTTPS a vrátí ho stránce jako by byl z vlastního původu. */
    private WebResourceResponse remote(String url, String mime) throws Exception {
        if (url == null || !url.startsWith("https://")) throw new IllegalArgumentException();
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        c.setInstanceFollowRedirects(true);
        try (InputStream in = c.getInputStream()) {
            if (c.getResponseCode() != 200) throw new IllegalStateException();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                out.write(buf, 0, n);
                if (out.size() > MAX_BYTES) throw new IllegalStateException();
            }
            Map<String, String> h = new HashMap<>();
            h.put("Cache-Control", "no-store");
            return new WebResourceResponse(mime, null, 200, "OK", h, new ByteArrayInputStream(out.toByteArray()));
        } finally {
            c.disconnect();
        }
    }

    private class Bridge {
        @JavascriptInterface
        public String getCatalogUrl() { return catalogUrl(); }

        @JavascriptInterface
        public void setCatalogUrl(String url) { prefs.edit().putString("catalogUrl", url == null ? "" : url.trim()).apply(); }

        @JavascriptInterface
        public void keepScreenOn(final boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }

    private static String mediaKey(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return "MediaPlayPause";
            case KeyEvent.KEYCODE_MEDIA_PLAY: return "MediaPlay";
            case KeyEvent.KEYCODE_MEDIA_PAUSE: return "MediaPause";
            case KeyEvent.KEYCODE_MEDIA_STOP: return "MediaStop";
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD: return "MediaFastForward";
            case KeyEvent.KEYCODE_MEDIA_REWIND: return "MediaRewind";
            case KeyEvent.KEYCODE_MEDIA_NEXT: return "MediaTrackNext";
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS: return "MediaTrackPrevious";
            default: return null;
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int code = e.getKeyCode();
        String media = mediaKey(code);
        if (media != null) {
            if (e.getAction() == KeyEvent.ACTION_DOWN) web.evaluateJavascript("window.onMediaKey&&window.onMediaKey('" + media + "')", null);
            return true;
        }
        if (code == KeyEvent.KEYCODE_BACK) {
            if (e.getAction() == KeyEvent.ACTION_UP) {
                web.evaluateJavascript("window.onBack?window.onBack():false", v -> { if (!"true".equals(v)) finish(); });
            }
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    private void hideSystemUi() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) hideSystemUi(); }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
