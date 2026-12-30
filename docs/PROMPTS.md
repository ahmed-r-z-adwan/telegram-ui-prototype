# Prompts and prompt engineering

**Ahmed Adwan, MOBC4307-647**

This file shows the prompts behind the project and the technique used in each one. Prompts 1 to 3 are the exact text that was sent. Prompts 4 to 7 were short messages in Arabic. For those I give the meaning of the original message, and then a **refined version**: the same request, rewritten afterwards with prompt engineering. The refined versions were not sent to the AI. They show how I would ask today.

## Techniques

| Technique | Why it helps | Real example |
|---|---|---|
| Role | Sets the level and the point of view | "Act as a senior React Native engineer, mobile UI/UX designer, software architect, and quality assurance engineer." (1) |
| Clear task | The AI builds instead of only planning | "Do not merely generate a plan, mockup, or instructions." (1) |
| Source of truth | Solves conflicts between instructions | "Treat the original assignment as the primary source of truth." (1) |
| Constraints | Keeps the project simple | "Avoid unnecessary dependencies, complicated architecture" (1) |
| Fresh reviewer | The AI does not trust its own earlier work | "You are reviewing an existing project, not the original developer." (2) |
| Known failure cases | Points the test at likely bugs | "Selecting a contact opening the wrong conversation." (2) |
| Output format | Makes the result easy to check | "PASS — verified successfully." (2) |
| Honesty rule | Stops invented results | "Do not mark unexecuted runtime tests as passed." (2) |
| Priority | Tells the AI what wins when goals compete | "Prioritize visual accuracy over introducing new design ideas." (3) |

## 1. Build the application (2026-12-05, exact)

[Full prompt](ai-evidence/master-prompt.md). It has fifteen numbered sections, from the source of truth to the definition of done.

**Result:** the first version with all 20 screens. Its [first `MessageBubble`](ai-evidence/MessageBubble.original.tsx.txt) is saved unchanged, with [the changes made after testing](ai-evidence/MessageBubble.changes.diff).

## 2. Independent quality audit (2026-12-05, exact)

[Full prompt](ai-evidence/qa-prompt.md).

**Result:** a requirement-by-requirement report in [FINAL_AUDIT.md](FINAL_AUDIT.md), and fixes for the defects it found.

## 3. Visual refinement (2026-12-05, exact)

[Full prompt](ai-evidence/visual-prompt.md).

**Result:** colours, sizes and spacing were compared with Telegram and corrected. The values are in [VISUAL_REFERENCE.md](VISUAL_REFERENCE.md).

## 4. Convert to the current design (2026-12-28)

**What I sent (meaning):** convert to the new design, impress me, be the engineer and the designer, and use GitHub libraries if you need them.

**Refined version:**

> **Role:** You are a senior mobile UI engineer.
> **Context:** The app follows Telegram for Android 12.2.0. My phone has 13.4.6, which looks different.
> **Task:** Convert the whole design to 13.4.6.
> **Constraints:** Keep all 20 screens, the navigation and the stored data. Use only libraries that run in Expo Go.
> **Check:** Compare every screen with the reference in day and night themes, and list the differences that remain.

**Result:** glass bars, a bottom tab bar and gradient bubbles.

## 5. Test like a normal user (2026-12-28)

**What I sent (meaning):** try everything a normal user could do, find all the bugs and fix them, and use the fastest good method, the phone or the emulator.

**Refined version:**

> **Role:** You are a QA tester who uses the app like a normal user.
> **Task:** Go through every screen on a real Android phone. Include quick taps, Back at any moment, leaving the app and coming back, and typing with the keyboard open.
> **For each bug:** give the steps to repeat it, the cause and the fix. Then repeat the same steps to prove that it is gone.
> **Do not** report a test as passed if you did not run it.

**Result:** fixes for the keyboard, lost drafts and channels that were created twice.

## 6. The newest action wins (2026-12-28)

**What I sent (meaning):** if the user starts an action and quickly starts another one while the first is still loading, cancel the old one and start the new one. Back must not close the app.

**Refined version:**

> **Problem:** Two quick taps on two chats open both chats on top of each other.
> **Rule:** The newest action wins.
> **Expected behaviour:**
> 1. A new tap cancels a screen that is still opening.
> 2. The same tap twice opens the screen once.
> 3. An action from a closed screen is ignored.
> 4. Back returns to the previous screen and never closes the app by surprise.
> **Check:** Test two and three quick taps, in both directions and at two speeds.

**Result:** [newestTapRouter.ts](../src/navigation/newestTapRouter.ts) and [LateTap.tsx](../src/navigation/LateTap.tsx).

## 7. Lighter without losing quality (2026-12-28)

**What I sent (meaning):** first fix every problem. Then make the app lighter without giving up any quality, because it is heavy on my Galaxy A53. Find a creative engineering solution.

**Refined version:**

> **Context:** The app is slow on a mid-range phone, a Samsung Galaxy A53.
> **Task:** Make scrolling and opening a chat faster.
> **Constraint:** The app must look the same when the screen is still.
> **Method:** Measure first. Find the most expensive part, change one thing at a time, and measure again on the phone.
> **Output:** A table with the values before and after, and how they were measured.

**Result:** the blur works only while the screen is still, and a message list has one swipe gesture. The measurements are in [FINAL_AUDIT.md](FINAL_AUDIT.md).

## What I learned

A short message works when the AI already knows the project, but the result depends on what it guesses. A role, a clear task, constraints and a way to check the result leave less to guess.
