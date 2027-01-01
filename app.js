(function (root) {
  "use strict";
  var node = typeof module !== "undefined" && module.exports;
  var C = node ? require("./config.js") : root.ZUNIKO_CONFIG, T = node ? require("./i18n.js") : root.ZUNIKO_TEXTS;
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"], APPS = ["spark", "math", "physics", "chemistry", "maps"];
  var SHORT = { tt: { utm_source: "tiktok", utm_medium: "social" }, yt: { utm_source: "youtube", utm_medium: "social" }, bio: { utm_source: "tiktok", utm_medium: "bio" } };
  function clean(v) { return String(v == null ? "" : v).toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40); }
  function source(search) {
    var q = new URLSearchParams(search || ""), s = clean(q.get("s")), a = Object.prototype.hasOwnProperty.call(SHORT, s) ? SHORT[s] : {}, o = {};
    KEYS.forEach(function (k) { var v = clean(q.get(k)) || a[k]; if (v) o[k] = v; });
    if (!o.utm_source) o.utm_source = "direct";
    if (!o.utm_campaign) o.utm_campaign = "landing";
    return o;
  }
  function playUrl(app, src) {
    var id = C.apps[app] && C.apps[app].play; if (!id) return null;
    var ref = KEYS.filter(function (k) { return src[k]; }).map(function (k) { return k + "=" + encodeURIComponent(src[k]); }).join("&");
    return "https://play.google.com/store/apps/details?id=" + id + "&referrer=" + encodeURIComponent(ref);
  }
  function iosUrl(app, src) {
    var id = C.apps[app] && C.apps[app].ios, pt = clean(C.appStore.pt); if (!id) return null;
    return "https://apps.apple.com/app/id" + id + (pt ? "?pt=" + pt + "&ct=" + clean(src.utm_source + "_" + src.utm_campaign) + "&mt=8" : "");
  }
  function platform(ua, touch) {
    if (/android/i.test(ua)) return "android";
    if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && touch > 1)) return "ios";
    return "other";
  }
  var EU = " Vienna Brussels Sofia Zagreb Prague Copenhagen Tallinn Helsinki Mariehamn Paris Berlin Busingen Athens Budapest Dublin Rome Riga Vilnius Luxembourg Malta Amsterdam Warsaw Lisbon Bucharest Bratislava Ljubljana Madrid Stockholm Nicosia ";
  function likelyEU(tz) {
    tz = String(tz || ""); if (/^(Asia\/(Nicosia|Famagusta)|Atlantic\/(Canary|Azores|Madeira)|Africa\/Ceuta)$/.test(tz)) return true;
    var m = /^Europe\/([A-Za-z]+)$/.exec(tz); return !!m && EU.indexOf(" " + m[1] + " ") >= 0;
  }
  function pickLang(asked, saved, nav) {
    var ok = function (l) { l = String(l || "").toLowerCase().slice(0, 2); return T.hasOwnProperty(l) ? l : null; };
    return ok(asked) || ok(saved) || ok(nav) || "en";
  }
  var api = { clean: clean, source: source, playUrl: playUrl, iosUrl: iosUrl, platform: platform, likelyEU: likelyEU, pickLang: pickLang };
  if (node) { module.exports = api; return; }
  var d = document, h = d.documentElement, n = root.navigator, $ = function (q) { return Array.prototype.slice.call(d.querySelectorAll(q)); };
  var url = new URL(root.location.href), src = source(url.search), os = platform(n.userAgent || "", n.maxTouchPoints || 0), tz = "", saved = null, lang;
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  try { saved = root.localStorage.getItem("zuniko-lang"); } catch (e) {}
  var iosEU = os === "ios" && likelyEU(tz);
  h.classList.add("js", "is-" + os); if (iosEU) h.classList.add("ios-eu");
  $("a[data-store]").forEach(function (a) { var u = a.dataset.store === "play" ? playUrl(a.dataset.app, src) : iosUrl(a.dataset.app, src); if (u) a.href = u; });
  if (os === "ios") $(".world .stores").forEach(function (e) { e.insertBefore(e.querySelector(".ios"), e.firstChild); });
  var direct = os === "android" ? "play" : os === "ios" && !iosEU ? "ios" : null;
  if (direct) $("a[data-go]").forEach(function (a) {
    var u = direct === "play" ? playUrl(a.dataset.app, src) : iosUrl(a.dataset.app, src); if (!u) return;
    a.href = u; a.dataset.store = direct; a.textContent = direct === "play" ? "Google Play" : "App Store"; a.hidden = false;
  });
  function say(l, chosen) {
    var t = T[l]; lang = l; h.lang = l; d.title = t["meta.title"];
    d.querySelector('meta[name="description"]').content = t["meta.desc"];
    $("[data-t]").forEach(function (e) { e.textContent = t[e.dataset.t]; });
    $("[data-t-alt]").forEach(function (e) { e.alt = t[e.getAttribute("data-t-alt")]; });
    $("[data-t-aria-label]").forEach(function (e) { e.setAttribute("aria-label", t[e.getAttribute("data-t-aria-label")]); });
    $("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === l)); });
    $("a[data-game]").forEach(function (a) { a.href = chosen ? "play/?lang=" + l : "play/"; });
  }
  say(pickLang(url.searchParams.get("lang"), saved, (n.languages && n.languages[0]) || n.language), !!(url.searchParams.get("lang") || saved));
  $(".lang").forEach(function (e) { e.hidden = false; });
  $("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      say(b.dataset.lang, true);
      try {
        root.localStorage.setItem("zuniko-lang", lang);
        var game = JSON.parse(root.localStorage.getItem("zuniko-spark-5") || "null"); if (game && game.lang) { game.lang = ""; root.localStorage.setItem("zuniko-spark-5", JSON.stringify(game)); }
      } catch (e) {}
      if (url.searchParams.has("lang")) { url.searchParams.set("lang", lang); try { root.history.replaceState(null, "", url.href); } catch (e) {} }
    });
  });
  if (root.IntersectionObserver) {
    var eye = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("on"); eye.unobserve(x.target); } }); }, { rootMargin: "0px 0px -25% 0px" });
    $(".world").forEach(function (w) { eye.observe(w); });
  } else $(".world").forEach(function (w) { w.classList.add("on"); });
  var app = String(url.searchParams.get("app") || "").toLowerCase();
  if (APPS.indexOf(app) >= 0) { var w = d.getElementById(app); w.classList.add("asked"); if (!root.location.hash) w.scrollIntoView({ behavior: "auto", block: "start" }); }
  function seen(data) { data.source = src.utm_source; data.medium = src.utm_medium; data.campaign = src.utm_campaign; data.content = src.utm_content; data.lang = lang; return data; }
  C.track("page_view", seen({}));
  function tap(e) { if (e.type === "auxclick" && e.button !== 1) return; var a = e.target.closest && e.target.closest("a[data-store]"); if (a) C.track("store_click", seen({ app: a.dataset.app, store: a.dataset.store })); }
  d.addEventListener("click", tap); d.addEventListener("auxclick", tap);
})(typeof window !== "undefined" ? window : globalThis);
