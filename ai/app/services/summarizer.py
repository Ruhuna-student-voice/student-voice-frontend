"""Local extractive summarization. Each request is a separate TF-IDF corpus."""

import math
import re
from collections import Counter
from textwrap import wrap

MAX_BULLET = 240
STOP_WORDS = (
    "a an and are as at be been but by for from had has have he her him i in is it "
    "its me my of on or our she so that the their them they this to was we were "
    "which with would you your"
)
STOP = frozenset(STOP_WORDS.split())
# Preserve negation. These cues adjust ranking only, never the wording.
SAFETY = re.compile(
    r"\b(?:threat\w*|ragging|harass\w*|attack\w*|assault\w*|unsafe|violence|"
    r"danger\w*|stalk\w*|intimidat\w*|injur\w*|self[- ]harm|suicid\w*|abuse)\b",
    re.IGNORECASE,
)
IMPACT = re.compile(
    r"\b(?:unable|missed|cannot|could not|can't|prevented|affected|lost|"
    r"failed|afraid|impact|as a result|denied|blocked|delay\w*)\b",
    re.IGNORECASE,
)
REQUEST = re.compile(
    r"\b(?:please|i (?:kindly )?(?:request|ask|urge|seek)|we (?:request|ask)|"
    r"i would like|i need|i hope|could you)\b",
    re.IGNORECASE,
)
BOUNDARY = re.compile(
    r"\n+|(?<!\bDr\.)(?<!\bMr\.)(?<!\bMs\.)(?<!\bMrs\.)(?<!\bProf\.)"
    r"(?<!\be\.g\.)(?<!\bi\.e\.)(?<=[.!?।෴])\s+",
    re.IGNORECASE,
)


class InsufficientContent(ValueError):
    """There are fewer than three distinct, informative excerpts."""


def _terms(text: str) -> Counter[str]:
    return Counter(
        token for token in re.findall(r"\w+", text.casefold()) if token not in STOP
    )


def _excerpts(text: str):
    seen = set()
    for sentence in BOUNDARY.split(text):
        sentence = " ".join(sentence.split()).strip(" •\t")
        if len(sentence) > MAX_BULLET:
            # Bound unpunctuated paragraphs without joining unrelated passages.
            pieces = wrap(sentence, MAX_BULLET - 2, break_on_hyphens=False)
        else:
            pieces = [sentence]
        for index, piece in enumerate(pieces):
            key = piece.casefold().strip(" .!?,;:")
            if key in seen or len(key) < 5 or not any(c.isalpha() for c in key):
                continue
            seen.add(key)
            yield (
                ("…" if index else "")
                + piece
                + ("…" if index < len(pieces) - 1 else "")
            )


def _unit_vector(counts, idf):
    weighted = {t: (1 + math.log(n)) * idf[t] for t, n in counts.items() if t in idf}
    norm = math.sqrt(sum(w * w for w in weighted.values()))
    return {t: w / norm for t, w in weighted.items()}


def _similarity(left, right):
    return sum(w * right.get(t, 0.0) for t, w in left.items())


def summarize(description: str, subject: str = "") -> list[str]:
    """Rank excerpts by relevance and diversity, then restore narrative order."""
    excerpts = list(_excerpts(description))
    if len(excerpts) < 3:
        raise InsufficientContent

    terms = [_terms(line) for line in excerpts]
    frequency = Counter(t for counts in terms for t in counts)
    idf = {t: 1 + math.log((1 + len(terms)) / (1 + n)) for t, n in frequency.items()}
    vectors = [_unit_vector(counts, idf) for counts in terms]
    topic = _unit_vector(Counter(t for counts in terms for t in counts.elements()), idf)
    title = _unit_vector(_terms(subject), idf)
    cues = [
        {
            name
            for name, pattern in (
                ("safety", SAFETY),
                ("impact", IMPACT),
                ("request", REQUEST),
            )
            if pattern.search(line)
        }
        for line in excerpts
    ]
    relevance = [
        _similarity(vector, topic)
        + 0.65 * _similarity(vector, title)
        + (0.25 if i == 0 else 0)
        - (0.3 if len(excerpts[i]) < 25 else 0)
        for i, vector in enumerate(vectors)
    ]

    # Maximal marginal relevance reduces repeated claims and rewards new cues.
    chosen = []
    covered = set()
    weights = {"safety": 2.5, "impact": 0.55, "request": 0.85}
    for _ in range(3):

        def score(i):
            overlap = max(
                (_similarity(vectors[i], vectors[j]) for j in chosen), default=0
            )
            bonus = sum(
                weight for cue, weight in weights.items() if cue in cues[i] - covered
            )
            # A request may legitimately repeat nouns from the incident.
            return relevance[i] + bonus - 1.6 * max(0, overlap - 0.3)

        best = max((i for i in range(len(excerpts)) if i not in chosen), key=score)
        chosen.append(best)
        covered.update(cues[best])
    return [excerpts[i] for i in sorted(chosen)]
