// Checks a link as text only. It never opens it, so it works offline.
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly"];
const WORDS = ["login", "verify", "secure", "account", "update", "password", "winner", "free"];
const BRANDS = {
  google: ["google.com", "google.co.in"],
  paypal: ["paypal.com"],
  amazon: ["amazon.com", "amazon.in"],
  microsoft: ["microsoft.com"],
  facebook: ["facebook.com"],
  paytm: ["paytm.com"]
};

function getHost(link) {
  try {
    const full = /^https?:\/\//i.test(link) ? link : "http://" + link;
    return new URL(full).hostname.toLowerCase().replace(/^www\./, "");
  } catch (e) {
    return "";
  }
}

function isSame(host, domain) {
  return host === domain || host.endsWith("." + domain);
}

// shownText is optional: the text the reader sees for the link
function analyzeUrl(url, shownText = "") {
  url = url.trim();
  const host = getHost(url);
  let score = 0;
  const reasons = [];
  const add = (points, reason) => { score += points; reasons.push(reason); };

  if (!host) return { score: 50, level: "Medium", reasons: ["Link could not be read"] };

  if (!/^https:\/\//i.test(url)) add(15, "Does not use https");
  if (url.length > 75) add(10, "Very long link");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) add(40, "Uses an IP address instead of a name");
  if (url.includes("@")) add(30, "Has an @ sign, which can hide the real site");
  if (SHORTENERS.includes(host)) add(30, "Shortened link hides the destination");
  if (host.split(".").length >= 5) add(15, "Too many subdomains");
  if (host.split("-").length >= 3) add(15, "Many hyphens in the domain");

  const found = WORDS.filter(w => url.toLowerCase().includes(w));
  if (found.length) add(Math.min(found.length * 10, 30), "Suspicious words: " + found.join(", "));

  // Lookalike domains, such as paypa1.com or amazon-offers.com
  const cleaned = host.replace(/0/g, "o").replace(/1/g, "l").replace(/rn/g, "m");
  for (const [brand, official] of Object.entries(BRANDS)) {
    const real = official.some(d => isSame(host, d));
    if (!real && cleaned.includes(brand)) {
      add(40, "Looks like " + brand + " but is not its official domain");
      break;
    }
  }

  // Domain mismatch: the text shows one site, the link goes to another
  const match = shownText.toLowerCase().match(/([a-z0-9-]+\.)+[a-z]{2,}/);
  if (match) {
    const shown = match[0].replace(/^www\./, "");
    if (!isSame(host, shown)) add(40, "Shows " + shown + " but goes to " + host);
  }

  score = Math.min(score, 100);
  const level = score >= 60 ? "High" : score >= 30 ? "Medium" : "Low";
  return { score, level, reasons };
}

if (typeof module !== "undefined") module.exports = { analyzeUrl };

