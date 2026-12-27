from urllib.parse import urlparse
import re

SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly"]
SUSPICIOUS_WORDS = ["login", "verify", "secure", "account", "update", "bank", "password", "free", "winner"]


def check_url(url):
    score = 0
    reasons = []

    # Add https if missing so the parser can read the link
    if not url.startswith(("http://", "https://")):
        url_to_parse = "http://" + url
    else:
        url_to_parse = url

    parsed = urlparse(url_to_parse)
    domain = parsed.netloc.lower()

    # 1. Not using https
    if url.startswith("http://") or not url.startswith("https://"):
        score += 15
        reasons.append("Link does not use https")

    # 2. Very long link
    if len(url) > 75:
        score += 10
        reasons.append("Link is very long")

    # 3. IP address instead of a name
    if re.match(r"^\d{1,3}(\.\d{1,3}){3}", domain):
        score += 30
        reasons.append("Uses an IP address instead of a website name")

    # 4. At sign hiding the real destination
    if "@" in url:
        score += 25
        reasons.append("Contains an @ sign, which can hide the real site")

    # 5. Too many dots in the domain
    if domain.count(".") >= 4:
        score += 15
        reasons.append("Too many subdomains")

    # 6. Hyphens in the domain
    if domain.count("-") >= 2:
        score += 15
        reasons.append("Many hyphens in the domain")

    # 7. Link shortener
    if domain in SHORTENERS:
        score += 20
        reasons.append("Shortened link hides the real destination")

    # 8. Suspicious words
    found = [w for w in SUSPICIOUS_WORDS if w in url.lower()]
    if found:
        score += 5 * len(found)
        reasons.append("Suspicious words: " + ", ".join(found))

    return min(score, 100), reasons


# Quick test. Run this file directly to try it.
if __name__ == "__main__":
    test_links = [
        "https://www.google.com",
        "http://paypal-secure-login-verify.com/account",
        "http://192.168.1.1/login",
        "https://bit.ly/abc123",
    ]
    for link in test_links:
        score, reasons = check_url(link)
        print(link)
        print("  Score:", score)
        print("  Reasons:", reasons)