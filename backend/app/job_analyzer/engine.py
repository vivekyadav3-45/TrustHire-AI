"""Rule-based job posting checks. Pure functions: no network, no database."""
import re

FREE_MAIL = {"gmail.com", "yahoo.com", "yahoo.co.in", "outlook.com", "hotmail.com", "rediffmail.com", "protonmail.com", "proton.me"}

# (name, severity, confidence, points, explanation, pattern)
RULES = [
 ("Upfront registration fee", "high", "high", 50, "Asks the applicant for money before hiring.",
  r"(registration|application|processing|joining|security|verification|placement)\s+(fee|charge|deposit|amount)s?|refundable\s+deposit"),
 ("Training fee", "high", "medium", 40, "Asks the applicant to pay for training or certification.",
  r"(training|course|certification)\s+(fee|charge|cost)s?|pay\w*\b[^.\n]{0,30}\bfor\s+(the\s+)?training"),
 ("Banking information request", "high", "high", 50, "Asks for sensitive financial details.",
  r"bank\s+(account\s+)?(details|number|information|passbook)|account\s+number|\b(OTP|CVV|UPI\s+PIN|ATM\s+PIN)\b|(debit|credit)\s+card\s+(details|number)"),
 ("Guaranteed employment", "medium", "medium", 25, "Promises a job before assessing the applicant.",
  r"(guaranteed|assured)\s+(job|placement|selection|employment)|(job|placement|selection)\s+(is\s+)?(guaranteed|assured)|100\s*%\s*(job|placement|selection)"),
 ("No-interview hiring", "medium", "medium", 25, "Offers hiring without an interview.",
  r"no\s+interview|without\s+(any\s+)?(an\s+)?interview|direct\s+(joining|selection|hiring)"),
 ("Suspicious salary claim", "medium", "low", 20, "Promises unusually easy or quick earnings.",
  r"earn\s+(up\s?to\s+)?(rs\.?|inr|₹|\$)\s?[\d,]+\s*(per|a|/)\s*(day|hour)|(rs\.?|inr|₹|\$)\s?[\d,]+\s+daily"),
 ("Pressure or urgency", "low", "medium", 10, "Pushes the applicant to act without checking.",
  r"act\s+now|apply\s+immediately|urgent(ly)?\s+(hiring|requirement)|limited\s+(seats|slots|vacancies)|within\s+\d+\s+hours|last\s+chance|offer\s+expires"),
]
NEGATED_BEFORE = r"(\bno(\s+\w+)?|\b(never|not|don't|doesn't|won't)\s+(ask|charge|require|collect|request|share|send|pay|need)\w*(\s+\w+){0,4})\s*$"
NEGATED_AFTER = r"^\s*(is\s+|are\s+)?not\s+(required|charged|needed)"

def redact(s: str) -> str:
    return re.sub(r"\d{9,}", "[number hidden]", s)

def snippet(text, a, b):
    return redact(" ".join(text[max(0, a - 50): b + 50].split()))

def analyze(description: str, job_url: str | None = None) -> dict:
    text = description.replace("’", "'")
    findings = []
    def add(name, severity, confidence, points, explanation, evidence):
        findings.append(dict(indicator=name, severity=severity, confidence=confidence, points=points,
                             explanation=explanation, evidence=evidence))
    for name, sev, conf, pts, why, pattern in RULES:
        for m in re.finditer(pattern, text, re.I):
            if re.search(NEGATED_BEFORE, text[:m.start()][-70:], re.I) or re.search(NEGATED_AFTER, text[m.end():], re.I):
                continue
            add(name, sev, conf, pts, why, snippet(text, *m.span()))
            break
    for m in re.finditer(r"[\w.+-]+@([\w-]+(\.[\w-]+)+)", text):
        if m[1].lower() in FREE_MAIL:
            add("Free email domain for recruiter", "medium", "medium", 25,
                "A public email service does not show who the sender works for.", m[0])
            break
    if not re.search(r"\b(pvt|ltd|limited|llp|inc|corp|technologies|solutions)\b|company\s*(name)?\s*:|\babout\s+us\b", text, re.I):
        add("Employer not identified", "low", "low", 10, "No clear employer name was recognised.",
            "No company name pattern found in the submitted text")
    score = min(100, sum(f["points"] for f in findings))
    letters = [c for c in text if c.isalpha()]
    unreadable = not letters or sum(c.isascii() for c in letters) / len(letters) < 0.7
    if score >= 50 or any(f["severity"] == "high" for f in findings):
        level = "High risk"
    elif score >= 25:
        level = "Medium risk"
    elif unreadable or len(text.split()) < 40:
        level = "Inconclusive"
    else:
        level = "Low risk"
    advice = ["Confirm the vacancy on the employer's official website, found independently."]
    if level == "High risk":
        advice.insert(0, "Do not pay money or share banking details, OTPs or ID documents.")
    limits = ["Rule-based text checks of English wording only; scams can avoid these patterns.",
              "No company, recruiter or email address was externally verified.",
              "The score is a sum of rule points, not a probability of fraud."]
    if job_url:
        limits.append("The job URL was not opened or checked.")
    return dict(overall_assessment=level, risk_score=score, findings=findings,
                evidence=[f["evidence"] for f in findings], recommendations=advice, verification_limitations=limits)
