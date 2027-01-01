(function (root) {
  "use strict";
  var C = {
    apps: {
      math: { play: "ro.maten.app", ios: "6834320398" },
      physics: { play: "app.djaghah.fizica", ios: "6835053856" },
      chemistry: { play: "ro.djaghah.chimie", ios: "6834739947" },
      maps: { play: "ro.zuniko.maps", ios: "6841886863" },
      spark: { play: null, ios: null }
    },
    site: "https://djaghah.github.io/zuniko-pages/",
    contact: "zuniko1978@gmail.com",
    privacy: { math: "../mateen-problems/privacy-policy.html", physics: "../fizica-content/privacy-policy.html", chemistry: "../chimie-content/privacy-policy.html", maps: "../harti-content/privacy-policy.html", spark: "spark-climbers-privacy.html" },
    appStore: { pt: "" },
    analytics: { endpoint: "" }
  };
  C.track = function (event, data) {
    var url = C.analytics.endpoint, n = root.navigator || {};
    if (!url || n.globalPrivacyControl || n.doNotTrack === "1" || !root.fetch) return false;
    var body = { event: event }; for (var k in data) if (data[k]) body[k] = data[k];
    try {
      root.fetch(url, { method: "POST", body: JSON.stringify(body), keepalive: true, credentials: "omit", mode: "no-cors", referrerPolicy: "no-referrer" })["catch"](function () {});
    } catch (e) { return false; }
    return true;
  };
  if (typeof module !== "undefined" && module.exports) module.exports = C; else root.ZUNIKO_CONFIG = C;
})(typeof window !== "undefined" ? window : globalThis);
