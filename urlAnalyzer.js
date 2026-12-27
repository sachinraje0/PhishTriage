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

var phishingCsvRows = [];

function loadCsv(text) {
  const records = [];
  let record = [], field = "", quoted = false;
  text = String(text).replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted && ch === '"' && text[i + 1] === '"') {
      field += '"';
      i++;
    } else if (ch === '"') {
      quoted = !quoted;
    } else if (ch === "," && !quoted) {
      record.push(field);
      field = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      record.push(field);
      records.push(record);
      record = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (quoted) throw new Error("Invalid CSV: a quoted field was not closed.");
  if (field.length || record.length) {
    record.push(field);
    records.push(record);
  }
  if (!records.length) throw new Error("Invalid CSV: expected url,label columns.");

  const headers = records.shift().map(value => value.trim().toLowerCase());
  const urlColumn = headers.indexOf("url");
  const labelColumn = headers.indexOf("label");
  if (urlColumn < 0 || labelColumn < 0) {
    throw new Error("Invalid CSV: expected url,label columns.");
  }
  const parsedRows = records
    .filter(row => row.some(value => value.trim()))
    .map(row => ({ url: (row[urlColumn] || "").trim(), label: (row[labelColumn] || "").trim().toLowerCase() }));
  for (const row of parsedRows) {
    if (!row.url) throw new Error("Invalid CSV: every data row must include a URL.");
    if (row.label !== "phishing" && row.label !== "safe") {
      throw new Error('Invalid CSV label "' + row.label + '": expected phishing or safe.');
    }
  }
  phishingCsvRows = parsedRows;
  return phishingCsvRows;
}

function checkUrl(url, shownText = "") {
  const result = analyzeUrl(url, shownText);
  const listed = phishingCsvRows.some(row =>
    row.label === "phishing" && row.url.toLowerCase() === String(url).trim().toLowerCase()
  );
  if (!listed) return result;
  return {
    score: 100,
    level: "High",
    reasons: result.reasons.includes("Found in known phishing list")
      ? result.reasons
      : [...result.reasons, "Found in known phishing list"]
  };
}

function evaluate(rows) {
  let truePositives = 0, falsePositives = 0, trueNegatives = 0, falseNegatives = 0;
  for (const row of rows) {
    const label = String(row.label || "").trim().toLowerCase();
    if (label !== "phishing" && label !== "safe") {
      throw new Error('Invalid label "' + label + '": expected phishing or safe.');
    }
    const flagged = ["Medium", "High"].includes(analyzeUrl(row.url).level);
    if (label === "phishing" && flagged) truePositives++;
    else if (label === "phishing") falseNegatives++;
    else if (flagged) falsePositives++;
    else trueNegatives++;
  }
  return {
    truePositives,
    falsePositives,
    trueNegatives,
    falseNegatives,
    precision: truePositives + falsePositives ? truePositives / (truePositives + falsePositives) : 0,
    recall: truePositives + falseNegatives ? truePositives / (truePositives + falseNegatives) : 0,
    falsePositiveRate: falsePositives + trueNegatives ? falsePositives / (falsePositives + trueNegatives) : 0
  };
}

var csvReady = (function () {
  if (typeof module !== "undefined" && typeof require === "function") {
    const fs = require("node:fs");
    const path = require("node:path");
    const csvPath = path.join(__dirname, "urls.csv");
    if (!fs.existsSync(csvPath)) {
      console.error("urls.csv is missing. Put urls.csv in the same folder as urlAnalyzer.js.");
    } else {
      loadCsv(fs.readFileSync(csvPath, "utf8"));
    }
    return Promise.resolve(phishingCsvRows);
  }
  if (typeof window !== "undefined" && typeof fetch === "function") {
    return fetch("./urls.csv")
      .then(response => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.text();
      })
      .then(loadCsv)
      .catch(error => {
        console.error("Could not read urls.csv. Put it beside urlAnalyzer.js and serve the folder over HTTP.", error);
        return [];
      });
  }
  return Promise.resolve(phishingCsvRows);
})();

if (typeof module !== "undefined") {
  module.exports = Object.assign(module.exports, { loadCsv, checkUrl, evaluate, csvReady });
}
