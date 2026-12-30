# Independent quality audit prompt (verbatim)

This is the exact prompt the student pasted into Claude Code on 2026-12-05. It is copied without edits.

---

Act as an independent senior React Native QA engineer and a strict university project evaluator.
You are reviewing an existing project, not the original developer.
Read ASSIGNMENT.md and inspect the entire implementation independently.
Do not trust existing completion checklists, documentation claims, or previous developer reports without verification.
Audit all 20 required screens individually against the original assignment.
For each screen, verify:

* Visual implementation.
* Accessibility through normal navigation.
* Required displayed information.
* Required interactions.
* Correct entity data.
* State updates.
* Navigation destinations.
* Runtime behavior wherever testable.

Pay special attention to subtle failures:

* Phone number not passed correctly to verification.
* Country dialing code not updating.
* Search using static data instead of current data.
* Selecting a contact opening the wrong conversation.
* Messages disappearing after navigation.
* Group member counts being incorrect.
* Newly created groups not appearing in the chat list.
* Channel descriptions not being preserved.
* Shared media opening the wrong image.
* Reaction buttons not updating.
* Appearance controls not updating the preview immediately.
* Missing pinned, muted, or unread indicators.
* Buttons that look functional but do nothing.
* Missing assignment submission documentation.
* Incomplete or fabricated AI usage evidence.

Run all available type checks, lint checks, tests, and Expo diagnostics.
If an emulator or device is available, execute the application and test the actual workflows.
Review visual fidelity against the available Telegram Android reference screenshots.
Create docs/FINAL_AUDIT.md with a requirement-by-requirement assessment using:
PASS — verified successfully.
FAIL — requirement missing or broken.
UNVERIFIED — cannot be confirmed in the current environment.
For every FAIL or UNVERIFIED item, provide the relevant file, explanation, and reproduction or verification steps.
Fix all implementation defects that can be resolved in the current environment.
Re-run affected checks after fixing defects.
Do not mark unexecuted runtime tests as passed.
Finish by reporting the actual remaining submission blockers and manual verification steps.
Begin the independent audit now.
