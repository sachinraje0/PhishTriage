// Made-up test links. bad: true means it should be flagged.
(function () {
  const analyze = typeof require !== "undefined"
    ? require("./urlAnalyzer.js").analyzeUrl
    : window.analyzeUrl;

  const cases = [
    { url: "https://www.google.com", bad: false },
    { url: "https://www.amazon.in/orders", bad: false },
    { url: "https://github.com/login", bad: false },
    { url: "https://en.wikipedia.org/wiki/Phishing", bad: false },
    { url: "https://accounts.google.com", bad: false },
    { url: "http://example.com", bad: false },
    { url: "http://192.168.1.1/login", bad: true },
    { url: "http://paypa1.com/verify", bad: true },
    { url: "https://amazon-offers-free.com", bad: true },
    { url: "https://bit.ly/abc123", bad: true },
    { url: "http://secure-bank-update.example/password", bad: true },
    { url: "https://evil.example", text: "www.paytm.com", bad: true },
    { url: "https://quiet-site.example", bad: true }
  ];

  let correct = 0, falsePositives = 0, falseNegatives = 0;
  for (const c of cases) {
    const result = analyze(c.url, c.text);
    const flagged = result.score >= 30;
    if (flagged === c.bad) correct++;
    else if (flagged) falsePositives++;
    else falseNegatives++;
    console.log(flagged === c.bad ? "PASS" : "FAIL", result.score, c.url);
  }
  console.log("Accuracy:", Math.round(correct / cases.length * 100) + "%");
  console.log("False positives:", falsePositives, "False negatives:", falseNegatives);
})();
