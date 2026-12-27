# PhishTriage – Offline Phishing & Fake Invoice Detection

## 1. Project Information
- **Hackathon:** HyperLearningTech Winter Hackathon '26 (24 Hours Online)
- **Track:** AI/ML & Cybersecurity
- **Problem Statement ID:** HLT-SEC-42
- **Project Name:** PhishTriage
- **Registration ID:** HLT-W26-SSVSH
- **Team Name:** Cyber Shadows.
- **Project Type:** Web-Based Cybersecurity Tool
- **Team Size:** 4 Members
### i. Team Members and Responsibilities 
- Sachin Raje - Integration, GitHub, Documentation & Presentation
- Pratik Madal - UI / Frontend
- Piyush Pawar - URL analysis & Project testing
- Samarth Sindhe - Detection logic


## 2. Problem Statement
Small businesses frequently receive suspicious emails, phishing messages and fake invoices. Many do not have dedicated cybersecurity teams to identify these threats.

This can result in:
- Financial losses.
- Stolen personal or business information.
- Unauthorized payments.
- Compromised accounts.

## 3. Our Solution
- **PhishTriage** is a **100% offline**, software-only defensive tool that inspects supplied messages and URL metadata without ever opening live malicious links.
- It calculates a **transparent 0–100 Risk Score** and maps it to clear verdicts (Low Risk / Safe, Suspicious / Needs Review, High Risk).
- It explains every suspicious indicator in plain English so non-technical business owners can act safely.
## 4. Key Features
 **Phishing Message Detection**
- Identifies suspicious words and phrases.
- Detects urgency and threatening language.
- Flags suspicious payment requests.

 **URL Analysis**
- Identifies suspicious URL patterns.
- Checks for URL shorteners.
- Identifies raw IP addresses in URLs.
- Detects potentially misleading domain names.

 **Risk Assessment**
- Generates a risk score from 0–100.
- Categorizes results as Lower Risk, Needs Review or High Risk.

 **Explainable Results**
- Displays reasons why a message was flagged.
- Provides understandable explanations.

 **Privacy-Aware Review Queue**
- Stores redacted review summaries locally in the browser.
- Avoids intentionally transmitting message content to external servers.

 **Safe Reporting Guidance**
- Provides guidance for reporting cybercrime.
- Includes official reporting resources such as CERT-In and the National Cyber Crime Reporting Portal.

## 5. Technology Stack
- **HTML:** Website structure.
- **CSS:** Website styling and design.
- **Python:** URL Analysis
- **JavaScript:** Detection logic and functionality.
- **Browser LocalStorage:** Local review queue.
- **Git:** Version control.
- **GitHub:** Team collaboration and source code management.
  
## 6. How It Works
1. User opens the PhishTriage application.
2. User pastes suspicious email, SMS or invoice content.
3. The application analyses the message.
4. The system checks suspicious language and URL characteristics.
5. A risk score and risk category are generated.
6. The application displays detected indicators and recommended next steps.

## 7. Project Structure
```text
phishtriage/
│
├── index.html
├── style.css
├── app.js
├── urlAnalyzer.js
├── integration.cjs
├── testCases.js
├── url.py
├── INTEGRATION.md
└── README.md
```

## 8. Installation and Usage
1. Download or clone the project repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` in a browser.
4. Paste a sample email or invoice message.
5. Click the Scan button.
6. Review the risk score and detection explanation.

## 9. Testing
The application will be evaluated using:
- Synthetic phishing email samples.
- Fake invoice examples.
- Legitimate business messages.
- Suspicious URL examples.
- Normal URL examples.

Testing will evaluate detection results, false positives and false negatives.

## 10. Privacy and Safety
- Suspicious URLs are inspected as text and are never intentionally opened.
- Message analysis is designed to run locally in the browser.
- Review summaries may be redacted before local storage.
- Browser LocalStorage is not encrypted and should not be treated as a secure vault.
- Testing uses synthetic or clearly labelled safe examples.

## 12. Future Improvements
- Improve detection accuracy.
- Add more phishing indicators.
- Improve the user interface.
- Expand the review queue.
- Add additional safe reporting guidance.
- Improve offline functionality.

## 13. AI Disclosure
AI tools may be used for learning, brainstorming, debugging and development assistance. Significant AI-assisted code contributions will be disclosed in accordance with hackathon rules.

## 14. Project Status
**Development in Progress**

This project is being developed as part of HyperLearningTech Winter Hackathon '26.

---

**PhishTriage – Helping Small Businesses Identify Suspicious Messages Before Taking Action.**
