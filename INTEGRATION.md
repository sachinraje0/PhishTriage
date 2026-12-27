# PhishTriage • Integration notes

Based on the team's main snapshot 32e3f78. Extract the whole folder, then open index.html in Chrome or Edge. No installation is needed. Keep all five application and test files together with the README and Python file. Use invented samples.

## What changed

- index.html loads the team's urlAnalyzer.js before app.js. URL mode now accepts a displayed link domain for comparison. This means the domain printed in a message, which may differ from the actual destination.
- app.js uses analyzeUrl for the URL tab and explicit HTTP(S) links in emails and invoices. Only the highest scoring link contributes. Old inline HTTP, IP and shortener points were removed. An independent sender mismatch can still contribute. The score is capped at 100.
- The original invoice and email checks, including the added keyword list, remain in app.js. No detector.js is required. A different future classifier should replace those checks instead of adding another total.
- The lowest band reads Low risk* because a low score cannot guarantee safety. The other bands begin at 30 and 60. Scores are rule points, not probabilities.
- style.css wraps long evidence strings. README.md, testCases.js, urlAnalyzer.js and url.py are unchanged. Python is a separate experiment with different weights. It does not run in the browser.

## Rehearsal

1. Disconnect Wi-Fi and refresh the local page. The invoice demo should show 95. Change 8076 to 4012 and click Analyze risk. Expect 60.
2. Select the suspicious link demo. Expect 65 from HTTP (15), numeric address (40) and login (10). The former score of 40 used the old inline rules.
3. On the URL tab click Clear. Enter shop.example as the displayed domain and https://other.example as the actual URL. Leave the trusted domain blank. Expect 40 and a mismatch explanation.
4. Save a flagged item, refresh, check the queue and delete the row. Browser file storage can vary. Verify that exported summaries exclude the original message. External reporting pages need internet.

## Reproduce checks

From this folder with Node 20+ run:
    node integration.cjs
    node testCases.js

The first runs the dashboard logic in a simulated DOM, including script order, samples, repeat links, invalid inputs, queue and report checks. It cannot check browser layout or download behavior.

The second is the original team's 13 URL-only checks. 12 labels matched, with 0 false positives and 1 missed threat (quiet-site.example, scored 0). The test prints FAIL for that case. Do not use these results as overall detection accuracy. Ordinary-looking URLs may lack rule signals, and legitimate messages can match suspicious phrases. No link is fetched. Domain checks depend on a limited brand list and user input. Only email addresses embedded in display names are compared. Use independent verification before taking action.
