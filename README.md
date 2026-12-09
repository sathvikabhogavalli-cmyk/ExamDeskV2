# Exam Desk 2.0 — Adaptive, Outcome-Driven Study Planner

> What if a planner recovered when a student's timetable failed and measured evidence of learning instead of rewarding time alone?

## Motivation
Students can spend hours studying without independently recalling the material. Interruptions, frequent subject switching, fatigue, inaccurate duration estimates and rigid schedules can make a plan difficult to sustain. The project explores a low-interaction study workflow that separates elapsed time, focused time and self-reported learning evidence, then adapts a time-constrained plan.

## Run locally
From the extracted directory, start a local web server using Python (no Python dependencies):

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ in a browser. Stop the server with Ctrl+C. Use the same browser and URL to retain local records. No account or cloud service is required. This is a separate local prototype, not an update to the existing hosted Exam Desk.

## Visual design
Warm cream backgrounds, navy focus panel, soft blue time budget, orange actions, sage breaks, green mastery markers, gold deferral highlights and soft coral repair markers. Status text accompanies colors. The timer is hidden by default. This palette is a design choice, not a claim about learning effectiveness.

## Core workflow
1. Set a daily time budget, enter a specific topic/outcome, estimated duration, importance, optional latest recall score and exam date.
2. Review a ranked study plan with up to 45-minute study blocks, 10-minute breaks between planned blocks and a 15-minute reserve when possible.
3. Start the recommended task. The timer is hidden by default. Pause to log interruptions; resume to continue focused time.
4. Finish, enter an optional recall score from an independent assessment, record whether the intended outcome was completed, and note a mistake or next action. For unfinished work, provide a revised remaining estimate.
5. The planner deducts elapsed session time and manually logged completed breaks from the budget, then recalculates study blocks and deferred work. The student must actually take and log breaks; they are not automatically enforced across replans.

## Algorithms
- Priority = 5 × knowledge gap + importance + urgency bonus. Knowledge gap is 1 minus latest score/100 (unknown scores use 1). Upcoming exam urgency uses a simple 0–3 point heuristic. This is not a learned or validated educational model.
- Greedy allocation in priority order within the remaining budget after buffer; insert breaks between planned blocks and defer work that cannot fit. It is not a globally optimal scheduling algorithm.
- For comparable completed topic sessions, estimate future duration from the mean of up to five recorded active durations, bounded to 0.5–2× the original estimate (minimum five minutes). Unfinished sessions require a revised remaining estimate instead of treating time spent as progress. This heuristic is most meaningful for comparable repeatable tasks; a final partial session can underestimate total task duration.
- Active duration excludes pauses; elapsed duration includes pauses. Finishing a task without an assessment does not automatically establish mastery. The 85% target is based on the student's reported assessment; passed topics become eligible for retest after three days unless unfinished work remains.
- Local browser storage persists topics, sessions and budget. No external transmissions, accounts or automatic monitoring.

## Tests
If Node.js is available:

```powershell
node --test tests/engine.test.mjs
```

Tests cover ranking, duration estimation, break/buffer budgeting, deferral, retesting and session timing. Browser integration and educational effectiveness require additional validation.

## Scope and next steps
The prototype does not block phone notifications or websites, infer attention, automatically grade recall, measure knowledge gains without comparable assessments, or automatically detect breaks. The timers use wall-clock timestamps; leaving a session unpaused can overstate focus. Future work: daily adaptive schedules with actual breaks enforced across sessions, task editing, structured misconception retests, more robust duration learning, accessibility and browser integration tests, import/export and optional sync. No original hosted site or its data has been changed.
