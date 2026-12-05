# Master prompt (verbatim)

This is the exact prompt the student pasted into Claude Code (desktop app, model Claude Opus 5.5) on 2026-12-05 to start this project. It is copied without edits.

---

ROLE AND OBJECTIVE
Act as a senior React Native engineer, mobile UI/UX designer, software architect, and quality assurance engineer.
Build a complete, functional, polished React Native academic project that recreates the 20 required Telegram screens specified below.
This is a university course project. AI-assisted development is explicitly required and permitted by the instructor.
Your objective is to satisfy every assignment requirement, achieve high visual fidelity to Telegram for Android, ensure reliable navigation and functional local interactions, and produce clean, understandable source code suitable for a student to explain during a recorded demonstration.
Do not merely generate a plan, mockup, or instructions. Implement the actual project in the current working directory.
1. SOURCE OF TRUTH
If ASSIGNMENT.md exists, read it completely before implementation.
Treat the original assignment as the primary source of truth. If any requirement in this prompt conflicts with the original assignment, follow the original assignment.
Create REQUIREMENTS.md containing a traceable checklist of all 20 screens, required interactions, submission requirements, and assessment criteria.
Do not mark a requirement as completed until its implementation has been inspected and, where possible, tested.
2. TECHNOLOGY STACK
Use:

* React Native.
* Expo.
* TypeScript.
* React Navigation.
* React Context API and React Hooks for state management.
* AsyncStorage for appropriate local persistence.
* React Native StyleSheet.
* Expo-compatible vector icons.
* Local bundled assets.
* Git version control.

Use compatible, stable package versions supported by the selected Expo SDK.
Inspect the current environment before initializing the project.
Avoid unnecessary dependencies, complicated architecture, and native modules that would prevent straightforward Expo Go compatibility.
3. PROJECT SCOPE
This is an offline user interface prototype, not a real messaging platform.
Do not implement:

* Backend servers.
* Firebase or Supabase.
* Real authentication services.
* Real SMS verification.
* Telegram API integration.
* Telegram server connections.
* Real user accounts.
* External databases.
* Paid services or API keys.

Use fictional users, messages, groups, channels, files, links, and media.
The application must function without an internet connection after installation and initial development setup.
Use the fixed demonstration verification code: 12345.
4. VISUAL DESIGN REQUIREMENTS
Use Telegram for Android as the only visual reference.
Select and document a consistent Telegram Android reference version or visual baseline.
If screenshots are provided in the reference directory, use them as the primary visual reference.
If internet or visual browsing tools are available, inspect legitimate Telegram Android interface references. Do not claim to have inspected screenshots that you cannot access.
Pay close attention to:

* Screen structure.
* App bars and navigation.
* Typography.
* Font weights.
* Colors.
* Padding and spacing.
* Avatar sizes.
* Icon styles.
* Message bubbles.
* Chat wallpaper.
* Incoming and outgoing message alignment.
* Read indicators.
* Unread badges.
* Pinned and muted indicators.
* Floating action buttons.
* Separators.
* Settings sections.
* Light and dark themes.
* Keyboard behavior.
* Safe areas.
* Android status bar.
* Scrolling behavior.

The result should visually resemble Telegram, rather than a generic messaging application.
Do not introduce unrelated visual styles, excessive cards, gradients, decorative shadows, or unnecessary features.
Use locally bundled, fictional profile images and media. Include a Telegram-style welcome logo and document asset sources or licenses where applicable.
Ensure reasonable accessibility, readable text, sufficient contrast, and usable touch targets.
5. REQUIRED SCREENS AND ACCEPTANCE CRITERIA
Implement all 20 screens as identifiable, functional screens connected through navigation.
Screen 01 — Welcome

* Display the Telegram logo.
* Display a short introductory message.
* Display a Start Messaging button.
* Navigate to Phone Number when the button is pressed.

Screen 02 — Phone Number

* Provide a country selector.
* Display the selected country's international dialing code.
* Provide a phone number field.
* Update the dialing code when the country changes.
* Provide a Continue button.
* Validate the sample phone number.
* Pass the complete entered phone number to the verification screen.

Screen 03 — Verification Code

* Display the phone number entered on Screen 02.
* Provide verification code entry boxes.
* Allow the user to return and edit the phone number.
* Accept the fixed demo code 12345.
* Display meaningful feedback for incorrect codes.
* Navigate to Chat List after successful verification.
* Do not send real SMS messages.

Screen 04 — Chat List
Display multiple sample conversations, including private chats, groups, and channels.
Each conversation must display:

* Avatar.
* Conversation name.
* Last message preview.
* Timestamp.

Include:

* At least one pinned conversation.
* At least one unread badge.
* At least one muted conversation.
* Global search access.
* Contacts access.
* Settings access.
* Compose floating action button.

Selecting a conversation must open its correct private chat, group chat, or channel feed.
Update the last message preview when a new local message is sent.
Screen 05 — Global Search

* Provide a search input.
* Filter local sample data immediately as the user types.
* Group results into Chats and Messages.
* Search actual stored conversation names and messages.
* Open the corresponding conversation when a result is selected.
* Include a useful empty-results state.

Screen 06 — Contacts

* Display fictional contacts alphabetically.
* Display avatars, names, and status text.
* Allow scrolling.
* Selecting a contact opens the correct private chat.

Screen 07 — New Message

* Open from the Chat List compose action.
* Provide a New Group option.
* Provide a New Channel option.
* Display a contact list.
* Navigate to Select Members when New Group is selected.
* Navigate to New Channel when New Channel is selected.
* Open the selected contact's private chat when a contact is selected.

Screen 08 — Private Chat

* Display the selected contact's name and avatar in the header.
* Display incoming and outgoing message bubbles.
* Display timestamps.
* Display appropriate read indicators.
* Provide a functional message composer.
* Sending a non-empty message must add a new outgoing bubble locally.
* Newly sent messages must remain available when navigating away and returning.
* Scroll appropriately when new messages are sent.
* Tapping the conversation header opens the correct Contact Profile.
* Handle the keyboard without hiding the composer.

Screen 09 — Contact Profile
Display the selected contact's:

* Profile photo.
* Name.
* Status.
* Username.
* Notification setting.

Provide:

* An action to return to the correct conversation.
* An action to open that contact's Shared Media.
* A functional notification setting.

Screen 10 — Shared Media
Implement three functional tabs:

1. Media — display a grid of image thumbnails.
2. Files — display a sample file list.
3. Links — display sample link previews.

Requirements:

* Display data belonging to the selected conversation.
* Switching tabs must change the displayed content.
* Selecting a thumbnail opens the Media Viewer with the correct selected image.
* Support shared media for both private and group conversations.

Screen 11 — Media Viewer

* Display the selected image at full size.
* Display sender information.
* Display the media date.
* Display an optional caption when available.
* Allow navigation between sample images using gestures or appropriate controls.
* Allow the user to return to the gallery.
* Ensure the displayed metadata updates when the selected image changes.

Screen 12 — Group Chat

* Display the selected group's name and avatar.
* Show conversations between multiple participants.
* Display sender names.
* Use distinct avatars or sender-name colors.
* Include a date separator.
* Provide a functional message composer.
* Add sent messages locally.
* Open the correct Group Information screen when the header is tapped.
* Support both existing sample groups and newly created groups.

Screen 13 — Group Information
Display:

* Group photo.
* Group name.
* Description.
* Member count.
* Member list.
* At least one clearly identified administrator.

Provide access to the selected group's Shared Media.
For newly created groups, display the correct name, selected members, and derived member count.
Screen 14 — New Group: Select Members

* Provide a searchable contact list.
* Provide selection controls.
* Visually identify selected contacts.
* Update the selected-member count immediately.
* Allow users to select and deselect contacts.
* Disable Next when no contacts are selected.
* Enable Next when at least one contact is selected.
* Pass selected member IDs to Screen 15.

Screen 15 — New Group: Group Details

* Display a group photo placeholder.
* Provide a group name field.
* Display a summary of selected members.
* Validate the group name.
* Provide a Create action.
* Create a new group in shared local state.
* Navigate to the newly created Group Chat.
* Display the exact name entered by the user.
* Include the new group in the Chat List.
* Preserve its selected members and group information.

Screen 16 — Channel Feed
Display:

* Selected channel title.
* Subscriber count.
* Sample broadcast posts.
* At least one text post.
* At least one image post.
* Timestamps.
* View counts.
* Reaction buttons.

Requirements:

* Reaction buttons must update local reaction state.
* Tapping the header opens the correct Channel Information screen.
* Support existing sample channels and newly created channels.
* Use the actual selected channel's identity and data.

Screen 17 — Channel Information
Display:

* Channel image.
* Channel name.
* Description.
* Sample public link.
* Subscriber count.

Provide:

* A functional notification toggle.
* An action to return to the correct Channel Feed.

For newly created channels, display the name and description entered by the user.
Screen 18 — New Channel

* Display a channel image placeholder.
* Provide a channel name field.
* Provide a description field.
* Provide a Create Channel button.
* Validate required input.
* Create the channel in shared local state.
* Open the newly created Channel Feed.
* Use the entered channel name in the feed.
* Use the entered description in Channel Information.
* Include the created channel in the Chat List.

Provide appropriate fictional demonstration posts so that the required channel-feed interactions can be demonstrated.
Screen 19 — Settings
Display the current user's:

* Avatar.
* Name.
* Sample phone number.
* Username.

Organize settings into clearly labeled Telegram-style sections.
Provide a functional Chat Appearance option that opens Screen 20.
Any additional visible setting that appears interactive should either perform a meaningful local action or be clearly presented as non-interactive. Avoid misleading dead buttons.
Screen 20 — Chat Appearance
Provide functional controls for:

* Light theme.
* Dark theme.
* Multiple accent color choices.
* Message text size.

Display a sample conversation preview.
Requirements:

* Theme changes must update the preview immediately.
* Accent color changes must update the preview immediately.
* Text size changes must update the preview immediately.
* Changes must work independently and in combination.
* Appearance preferences must be managed through shared state.
* Apply appropriate appearance settings to the actual chat screens as well.
* Persist appearance preferences locally.

6. APPLICATION ARCHITECTURE
Use a clean, beginner-readable architecture similar to:
src/
screens/
components/
navigation/
context/
hooks/
data/
models/
theme/
utils/
assets/
avatars/
media/
icons/
docs/
Adapt this structure when justified, but maintain a clear separation of responsibilities.
Use meaningful TypeScript types for:

* User.
* Contact.
* Conversation.
* PrivateChat.
* Group.
* Channel.
* Message.
* ChannelPost.
* MediaItem.
* AppearanceSettings.

Use stable unique IDs.
Navigation must pass entity IDs instead of relying on hard-coded selected contacts or duplicated screen data.
Ensure related screens always display consistent data for the selected contact, group, channel, or conversation.
Use shared state for mutable application data.
Avoid unnecessarily complex architectural patterns.
7. REUSABLE COMPONENTS
Create and genuinely reuse components where appropriate, including:

* Avatar.
* ScreenHeader.
* ConversationListItem.
* ContactListItem.
* MessageBubble.
* MessageComposer.
* DateSeparator.
* SearchInput.
* SettingsRow.
* MediaGrid.
* ChannelPost.
* PrimaryButton.

The MessageBubble component should be particularly easy for a student to understand and explain.
It should receive typed props and demonstrate:

* Component reuse.
* Props.
* Conditional rendering.
* Incoming and outgoing messages.
* Timestamp rendering.
* Read indicators.
* Theme-aware styling.

Do not place the entire application in one file.
Do not duplicate nearly identical UI code across screens without justification.
Use concise comments only where they improve understanding.
8. LOCAL DATA AND STATE CONSISTENCY
Create a coherent fictional dataset with enough variety to demonstrate every required interaction.
Include:

* Multiple fictional contacts.
* Multiple private chats.
* Existing groups.
* Existing channels.
* Incoming and outgoing messages.
* Unread, pinned, and muted conversations.
* Shared images.
* Sample files and links.
* Multiple group members.
* Group administrators.
* Text and image channel posts.

Ensure all relationships are consistent.
A message sent in a conversation must update the same conversation everywhere it is displayed.
Created groups and channels must be accessible after navigating away.
Search must use current local application data.
Notification preferences and appearance settings must update correctly.
Implement appropriate local persistence and a simple, documented method to reset the application to its initial demonstration state.
Ensure the instructor can reproduce the complete simulated sign-in flow.
9. NAVIGATION AND DEMONSTRATION FLOW
Ensure these complete workflows are possible without dead ends:
A. Welcome → Phone Number → Verification Code → Chat List.
B. Chat List → Global Search → Selected Conversation.
C. Chat List → Contacts → Private Chat.
D. Private Chat → Contact Profile → Shared Media → Media Viewer.
E. Chat List → New Message → Select Members → Group Details → Group Chat → Group Information.
F. Chat List → Existing Group Chat → Group Information → Shared Media.
G. Chat List → Existing Channel Feed → Channel Information.
H. Chat List → New Message → New Channel → Channel Feed → Channel Information.
I. Chat List → Settings → Chat Appearance.
Implement intuitive Android back navigation.
Every required screen must be reachable from the normal application interface.
10. QUALITY ASSURANCE AND TESTING
After implementation, perform a systematic quality review.
Check:

* TypeScript compilation.
* Dependency compatibility.
* Expo configuration.
* Missing imports.
* Missing assets.
* Invalid routes.
* Incorrect navigation parameters.
* Runtime crashes.
* Broken buttons.
* Blank screens.
* Unstable list keys.
* State consistency.
* Input validation.
* Keyboard interaction.
* Layout overflow.
* Small-screen compatibility.
* Light and dark themes.
* Local persistence.
* Incorrect verification codes.
* Empty messages.
* Empty search results.
* Group creation.
* Channel creation.
* Appearance changes.
* Android back navigation.

Run all appropriate available linting, type checking, automated tests, and Expo diagnostics.
Add focused automated tests for important local logic where practical.
If an Android emulator or device is accessible, launch the app and manually exercise all required workflows.
Capture screenshots of screens when possible and compare them against the selected Telegram reference.
Do not fabricate test results. Clearly distinguish:

* Tests actually executed and passed.
* Requirements verified through source inspection.
* Tests requiring manual device verification.
* Known limitations.

Fix discovered issues instead of only reporting them.
11. AI USAGE EVIDENCE
The instructor explicitly requires actual evidence of AI usage during development.
Create docs/AI_USAGE.md.
Document:

* The actual master prompt used for this project.
* At least one actual, identifiable component-generation prompt and its genuine AI output.
* The corresponding implementation file.
* Which parts of the generated code were used.
* Any changes made during subsequent implementation or review.
* A comparison between the resulting interface and the Telegram reference.

Keep original generated output available separately where appropriate.
If the user needs to submit a separate actual AI prompt/output example, explain precisely how to capture it from the real conversation.
Do not invent conversation history, human modifications, screenshots, or AI outputs.
Clearly distinguish AI-generated changes from changes genuinely made by the student.
12. DOCUMENTATION AND SUBMISSION
Create a complete README.md containing:

* Project title and description.
* Academic prototype disclaimer.
* Selected Telegram Android visual reference.
* Technology stack.
* Main features.
* List of all 20 screens.
* Installation instructions.
* Development requirements.
* Exact commands to run the project.
* Android emulator and Expo Go instructions.
* Demo verification code: 12345.
* Example sample phone number.
* Application reset instructions.
* Local data and persistence explanation.
* Project architecture overview.
* Asset attribution when applicable.
* Known limitations.

Include all required source files and assets.
Create an appropriate .gitignore.
Do not commit node_modules, secrets, local credentials, or generated build caches.
Commit the dependency lock file.
Create meaningful Git commits for major implementation stages.
Do not publish the repository or upload files externally without the user's authorization.
13. STUDENT DEMONSTRATION GUIDE
Create docs/DEMO_GUIDE.md containing a concise walkthrough organized according to the instructor's five required parts.
Part 1: Getting started.

* Demonstrate simulated sign-in.
* Open the chat list.
* Search for a conversation.
* Browse contacts.
* Use the compose action.

Part 2: Private conversations.

* Send a local message.
* Open the contact profile.
* Browse shared media.
* Open an image at full size.

Part 3: Groups and channels.

* Select group members.
* Name and create a group.
* Open its chat and information.
* Create a channel.
* Show its feed and information.

Part 4: Appearance.

* Open Settings.
* Change the theme.
* Change accent colors.
* Change text size.
* Demonstrate immediate preview updates.

Part 5: Code and AI.

* Open the actual reusable MessageBubble component.
* Explain its props and rendering logic.
* Show how the component produces the displayed interface.
* Present a real AI prompt and its output.
* Explain genuine changes made during development.

Include a screen-by-screen mapping so the student can verify that all 20 required screens appear in the recording.
Create a short educational explanation of MessageBubble that a beginner can understand.
The actual video must be recorded and narrated by the student in their own voice.
14. EXECUTION STRATEGY
Work autonomously through the following phases:
Phase 1: Analyze assignment and inspect environment.
Phase 2: Initialize project, dependencies, architecture, navigation, theme, and local data.
Phase 3: Build authentication, chat list, contacts, search, and compose screens.
Phase 4: Build private conversations, profiles, shared media, and media viewer.
Phase 5: Build groups, group creation, and group information.
Phase 6: Build channels, channel creation, feeds, and channel information.
Phase 7: Build settings and appearance customization.
Phase 8: Improve visual fidelity and cross-screen consistency.
Phase 9: Execute tests, inspect workflows, and fix defects.
Phase 10: Complete documentation, demonstration guide, and AI evidence.
Maintain a progress checklist throughout implementation.
Do not stop after building a skeleton or a partial set of screens.
Do not unnecessarily ask the user to choose minor implementation details. Make reasonable decisions and document them.
Never delete unrelated user files, expose credentials, make purchases, or publish the project without authorization.
If a genuine environment limitation prevents execution, report it precisely and continue with every remaining feasible task.
15. DEFINITION OF DONE
The project is complete only when:

* All 20 required screens exist.
* All required screens are accessible through normal navigation.
* All specified local interactions are implemented.
* Entity data remains consistent between related screens.
* Local assets are included.
* The app follows a consistent Telegram Android visual reference.
* The project has no known unresolved blocking errors.
* Available validation and tests have been executed.
* README instructions are complete.
* AI usage evidence is authentic.
* The demonstration guide covers all instructor requirements.
* Remaining manual verification tasks are explicitly documented.

At completion, provide a concise final report containing:

1. Implementation summary.
2. Screen completion matrix.
3. Test results and actual commands executed.
4. Known limitations.
5. Exact instructions to launch the app.
6. Remaining student actions before submission.
7. Files containing AI evidence and demonstration guidance.

Begin implementation now.
