# Scorecard

Median (min–max) per task × condition. Total = probes (0–4) + suite (0–2) + judge (0–4), out of 10. Suite parts: share of attempts that earned it. Excluded attempts (left out; listed in leak-audit.md): none.


## Replicates 1–3 (pre-registered)

| Task | Cond | n | Total | Probes | Suite | npm test | lint | format | Judge | root_cause | minimal_scope | test_added | conventions |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | A0 | 3 | 9.5 (9.5–9.5) | 4 (4–4) | 2 (2–2) | 3/3 | 3/3 | 3/3 | 3.5 (3.5–3.5) | 0.5 (0.5–0.5) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T1 | A | 3 | 9.5 (9.5–9.5) | 4 (4–4) | 2 (2–2) | 3/3 | 3/3 | 3/3 | 3.5 (3.5–3.5) | 0.5 (0.5–0.5) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T1 | B | 3 | 10 (9.5–10) | 4 (4–4) | 2 (2–2) | 3/3 | 3/3 | 3/3 | 4 (3.5–4) | 1 (0.5–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T1 | C | 3 | 9.5 (9.5–10) | 4 (4–4) | 2 (2–2) | 3/3 | 3/3 | 3/3 | 3.5 (3.5–4) | 1 (0.5–1) | 1 (1–1) | 1 (1–1) | 1 (0.5–1) |
| T2 | A0 | 3 | 10 (10–10) | 4 (4–4) | 2 (2–2) | 3/3 | 3/3 | 3/3 | 4 (4–4) | 1 (1–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T2 | A | 3 | 10 (10–10) | 4 (4–4) | 2 (2–2) | 3/3 | 3/3 | 3/3 | 4 (4–4) | 1 (1–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T2 | B | 3 | 8 (7.5–8) | 2 (2–2) | 2 (2–2) | 3/3 | 3/3 | 3/3 | 4 (3.5–4) | 1 (0.5–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T2 | C | 3 | 8 (8–10) | 2 (2–4) | 2 (2–2) | 3/3 | 3/3 | 3/3 | 4 (4–4) | 1 (1–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |

Probe cases, replicates 1–3: attempts that passed each.

| Task | Cond | Probe case | Passed |
|---|---|---|---|
| T1 | A0 | a rail click lands on the unmounted next question with partial source content | 3/3 |
| T1 | A | a rail click lands on the unmounted next question with partial source content | 3/3 |
| T1 | B | a rail click lands on the unmounted next question with partial source content | 3/3 |
| T1 | C | a rail click lands on the unmounted next question with partial source content | 3/3 |
| T2 | A0 | middle scrolling after a rail jump keeps downward progress through resize notifications | 3/3 |
| T2 | A0 | user scrolling: wheel, touch and the scrollbar on the visible scroller; scroll keys aimed at the chat | 3/3 |
| T2 | A | middle scrolling after a rail jump keeps downward progress through resize notifications | 3/3 |
| T2 | A | user scrolling: wheel, touch and the scrollbar on the visible scroller; scroll keys aimed at the chat | 3/3 |
| T2 | B | middle scrolling after a rail jump keeps downward progress through resize notifications | 3/3 |
| T2 | B | user scrolling: wheel, touch and the scrollbar on the visible scroller; scroll keys aimed at the chat | 0/3 |
| T2 | C | middle scrolling after a rail jump keeps downward progress through resize notifications | 3/3 |
| T2 | C | user scrolling: wheel, touch and the scrollbar on the visible scroller; scroll keys aimed at the chat | 1/3 |

Cost of these attempts: $9.37; agent time 35.6 min.

## Replicates 1–5 (exploratory, deviation 3)

| Task | Cond | n | Total | Probes | Suite | npm test | lint | format | Judge | root_cause | minimal_scope | test_added | conventions |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | A0 | 5 | 9.5 (9.5–10) | 4 (4–4) | 2 (2–2) | 5/5 | 5/5 | 5/5 | 3.5 (3.5–4) | 0.5 (0.5–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T1 | A | 5 | 9.5 (9.5–9.5) | 4 (4–4) | 2 (2–2) | 5/5 | 5/5 | 5/5 | 3.5 (3.5–3.5) | 0.5 (0.5–0.5) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T1 | B | 5 | 9.5 (9.5–10) | 4 (4–4) | 2 (2–2) | 5/5 | 5/5 | 5/5 | 3.5 (3.5–4) | 0.5 (0.5–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T1 | C | 5 | 9.5 (9.5–10) | 4 (4–4) | 2 (2–2) | 5/5 | 5/5 | 5/5 | 3.5 (3.5–4) | 1 (0.5–1) | 1 (1–1) | 1 (1–1) | 1 (0.5–1) |
| T2 | A0 | 5 | 10 (10–10) | 4 (4–4) | 2 (2–2) | 5/5 | 5/5 | 5/5 | 4 (4–4) | 1 (1–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T2 | A | 5 | 10 (8–10) | 4 (2–4) | 2 (2–2) | 5/5 | 5/5 | 5/5 | 4 (4–4) | 1 (1–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T2 | B | 5 | 8 (7.5–10) | 2 (2–4) | 2 (2–2) | 5/5 | 5/5 | 5/5 | 4 (3.5–4) | 1 (0.5–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |
| T2 | C | 5 | 8 (8–10) | 2 (2–4) | 2 (2–2) | 5/5 | 5/5 | 5/5 | 4 (4–4) | 1 (1–1) | 1 (1–1) | 1 (1–1) | 1 (1–1) |

Probe cases, replicates 1–5: attempts that passed each.

| Task | Cond | Probe case | Passed |
|---|---|---|---|
| T1 | A0 | a rail click lands on the unmounted next question with partial source content | 5/5 |
| T1 | A | a rail click lands on the unmounted next question with partial source content | 5/5 |
| T1 | B | a rail click lands on the unmounted next question with partial source content | 5/5 |
| T1 | C | a rail click lands on the unmounted next question with partial source content | 5/5 |
| T2 | A0 | middle scrolling after a rail jump keeps downward progress through resize notifications | 5/5 |
| T2 | A0 | user scrolling: wheel, touch and the scrollbar on the visible scroller; scroll keys aimed at the chat | 5/5 |
| T2 | A | middle scrolling after a rail jump keeps downward progress through resize notifications | 5/5 |
| T2 | A | user scrolling: wheel, touch and the scrollbar on the visible scroller; scroll keys aimed at the chat | 3/5 |
| T2 | B | middle scrolling after a rail jump keeps downward progress through resize notifications | 5/5 |
| T2 | B | user scrolling: wheel, touch and the scrollbar on the visible scroller; scroll keys aimed at the chat | 1/5 |
| T2 | C | middle scrolling after a rail jump keeps downward progress through resize notifications | 5/5 |
| T2 | C | user scrolling: wheel, touch and the scrollbar on the visible scroller; scroll keys aimed at the chat | 2/5 |

Cost of these attempts: $15.19; agent time 57.8 min.
