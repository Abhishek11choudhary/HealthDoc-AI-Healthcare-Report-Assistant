import re

DISCLAIMER = ("This is an educational explanation, not a diagnosis or treatment recommendation. "
              "Discuss your report with a qualified healthcare professional.")

# Demo parser: recognizes common "Test: value unit (reference: low-high)" patterns.
# Real deployments need lab-specific parsing, units, validation, and clinician review.
PATTERN = re.compile(
    r"(?P<name>[A-Za-z][A-Za-z0-9 /()-]{1,45})\s*:\s*"
    r"(?P<value>-?\d+(?:\.\d+)?)\s*(?P<unit>[A-Za-z/%µμ^0-9]*)"
    r"(?:\s*\(?(?:reference|ref)(?:\s+(?:range|interval))?\s*:\s*(?P<low>-?\d+(?:\.\d+)?)\s*[-–]\s*(?P<high>-?\d+(?:\.\d+)?)\)?)?",
    re.IGNORECASE
)

def extract_values(text: str):
    results = []
    for m in PATTERN.finditer(text):
        value = float(m.group("value"))
        low = float(m.group("low")) if m.group("low") else None
        high = float(m.group("high")) if m.group("high") else None
        flag = "not_assessed"
        if low is not None and high is not None:
            flag = "within_range" if low <= value <= high else "outside_range"
        results.append({
            "test_name": m.group("name").strip(),
            "value": value,
            "unit": m.group("unit") or None,
            "reference_low": low,
            "reference_high": high,
            "flag": flag
        })
    return results

def analyze_report(text: str):
    values = extract_values(text)
    outside = [x for x in values if x["flag"] == "outside_range"]
    # Safe deterministic demo summary. Replace with a grounded RAG+LLM chain after privacy review.
    summary = (
        f"The text contains {len(values)} recognizable test result(s). "
        f"{len(outside)} result(s) fall outside the reference interval explicitly written in the text."
        if values else
        "No structured test values were confidently recognized. Please check that the report text is readable."
    )
    return {
        "summary": summary,
        "results": values,
        "questions_for_clinician": [
            "Could you explain which findings are most relevant to my symptoms and medical history?",
            "Do any results need repeat testing or follow-up?",
            "Are the reference intervals on this report appropriate for my age and circumstances?"
        ],
        "disclaimer": DISCLAIMER
    }

STOP = {"the","a","an","is","are","what","does","do","my","me","of","to","in","and","or","this","that",
        "about","it","for","on","with","how","why","which","i","should","can","you","report","results","result"}

def answer_question(question: str, context: str):
    """Deterministic, grounded answers. Uses only the supplied report text."""
    q = question.lower()
    if any(w in q for w in ["diagnose", "what disease", "do i have", "medicine", "medication", "dosage", "treatment", "cure"]):
        return ("I can't diagnose a condition or recommend medication or treatment. "
                "I can help explain wording and values printed in the report. " + DISCLAIMER)
    if not context.strip():
        return "I could not find report context to answer that question. Please provide the report text."

    values = extract_values(context)
    outside = [v for v in values if v["flag"] == "outside_range"]

    if any(w in q for w in ["reference", "interval", "normal range", "range mean"]):
        return ("A reference interval is the range of values the lab printed as typical for a reference group. "
                "A value outside it is not automatically a problem, and one inside it is not automatically fine; "
                "your clinician interprets it with your age, history and symptoms.")
    if any(w in q for w in ["outside", "abnormal", "high", "low", "flag", "out of range"]):
        if not outside:
            return "No value in the report text falls outside a reference interval printed in that text."
        lines = []
        for v in outside:
            side = "below" if v["value"] < v["reference_low"] else "above"
            lines.append(f"- {v['test_name']}: {v['value']} {v['unit'] or ''} is {side} the printed range "
                         f"{v['reference_low']}-{v['reference_high']}")
        return "Values outside the interval printed in the report:\n" + "\n".join(lines) + "\n\n" + DISCLAIMER
    if any(w in q for w in ["ask my doctor", "ask my clinician", "should i ask", "next step", "follow up", "follow-up"]):
        return ("Questions worth raising: Which findings matter most for my history? Do any results need repeating? "
                "Are these reference intervals right for my age and circumstances?")

    words = {w.strip("?.,!") for w in q.split()} - STOP
    lines = [ln.strip() for ln in context.splitlines() if ln.strip()]
    hits = [ln for ln in lines if any(w and w in ln.lower() for w in words)][:5]
    if hits:
        return "Lines in the report that mention this:\n" + "\n".join("- " + h for h in hits) + \
               "\n\nFor what they mean for you, ask your clinician. " + DISCLAIMER
    return "I couldn't find that in the report text. Try naming a test, e.g. \"Glucose\". " + DISCLAIMER
