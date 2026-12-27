# PhishTriage

**Offline phishing and fake invoice triage for small businesses**  
Team CyberShadows · HLT-SEC-42

PhishTriage helps a business decide when to pause a payment or verify a message. Paste an email, invoice text or a URL to see which details triggered warnings, how many points each contributed and what to check next. The browser runs the rules locally without visiting submitted links.

## Run the dashboard

1. Clone the repository or download and extract the entire ZIP.
2. Open `index.html` in Chrome or Edge. Keep the scripts and stylesheet in the same folder.
3. Try the sample invoice, or select **Clear** and choose Email, Invoice or URL.
4. Enter the content and click **Analyze risk**. Use a trusted domain from your own records for comparison. For invoices, provide both sets of last four digits or leave both blank.

No server or package installation is required for the dashboard. The external CERT-In and National Cyber Crime Reporting Portal links require internet access.

## Try the invoice demo

Choose **Changed bank details**. The example invoice scores **95/100**.

| Signal | Points |
| --- | ---: |
| Account ending 8076 differs from 4012 on file | 35 |
| The sender domain substitutes the digit 1 for the letter l | 30 |
| The sender requests payment today | 10 |
| The invoice mentions updated bank details | 20 |

Change the invoice account ending to `4012` and analyze again. The score falls to **60**. The sender mismatch and payment instructions still warrant verification. Call the supplier using a number already on file.

## Interpret the results

| Score | Verdict | Suggested action |
| --- | --- | --- |
| 0–29 | Low risk* | Few rules matched. Verify sensitive requests independently. |
| 30–59 | Needs review | Check the sender, destination and requested action. |
| 60–100 | High risk | Pause the transaction and verify through a trusted channel. |

Scores are rule points capped at 100. They do not estimate the probability of fraud. A low score cannot establish safety.

## How it works

- `index.html` and `style.css` provide the dashboard and responsive layout.
- `app.js` checks message wording, compares invoice details and sender information, and renders results. When a message contains several explicit HTTP(S) links, only the highest scoring link contributes.
- `urlAnalyzer.js` checks URL structure, shortened links, selected brand lookalikes and differences between displayed and actual destinations.
- `url.py` is a separate Python experiment with different weights. The dashboard uses JavaScript.
- [Integration notes](INTEGRATION.md) describe the wiring and manual checks.

## Privacy

The review queue stores time, category, score, verdict and rule names in browser storage when available. It omits the pasted message and account digits. Local storage is unencrypted and persistence can vary by browser. Delete saved cases after a demo. Session activity resets on reload. Downloaded text reports remain on disk until removed.

Use synthetic examples for demonstrations. Avoid entering passwords, full bank details or other confidential data.

## Run the tests

With Node.js installed, open a terminal in the repository folder and run each command separately.

```sh
node integration.cjs
node testCases.js
```

The first command checks the dashboard logic with simulated browser elements. It covers scoring, repeated links, validation, report privacy and queue actions. Also check the layout, downloads and offline refresh in a real browser.

The second command evaluates 13 labelled URL examples. A score of 30 or more counts as flagged.

| URL test outcome | Count |
| --- | ---: |
| Correctly flagged | 6 |
| Correctly left unflagged | 6 |
| False positives | 0 |
| False negatives | 1 |

**12 of 13 URL labels matched (92.3%, displayed as 92%).** The test labels `quiet-site.example` as malicious, but its text triggers no rules and scores zero. The FAIL line records this missed example. These figures cover a small URL test set only. They do not measure email, invoice or real-world detection accuracy.

## Limitations

The prototype cannot authenticate senders, inspect attachments or establish the reputation of a site. It does not expand shortened links. Display-name comparison checks for an embedded email address, and lookalike rules cover limited patterns. Future evaluation should use independent examples of legitimate and fraudulent emails, invoices and URLs.
