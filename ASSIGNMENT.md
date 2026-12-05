# Final Project

Course: MOBC4307-647
Opened: Monday, 23 November 2026, 12:00 AM
Due: Thursday, 31 December 2026, 12:00 AM

## Course Project: Recreate 20 Telegram Screens Using React Native and AI

All students will use Telegram as the reference application. Build the 20 screens described below, connect them through navigation, and record a video in your own voice demonstrating and explaining your work. Using an AI tool during development is required.

## Project Scope

Build a user interface prototype that runs on a phone or emulator. Choose Telegram for Android or iOS as your visual reference and follow that version consistently. Pay attention to screen layout, typography, spacing, icons, and message bubbles.

Use fictional contacts, conversations, and media. Simulate sign-in with a fixed verification code and use local data for messages, groups, channels, and settings. Backend services, real SMS verification, and integration with Telegram servers are outside the scope of the project.

## Required Screens

Implement all 20 screens. The table describes what each screen should display and what you should demonstrate.

Telegram interface screens and required interactions

1. **Welcome**
   Display the Telegram logo, a short introduction, and a Start Messaging button that opens the phone number screen.
2. **Phone Number**
   Include a country selector, dialing code, phone number field, and Continue button. Update the dialing code when the country changes. Use a sample phone number to continue.
3. **Verification Code**
   Show the phone number entered on the previous screen, code-entry boxes, and an option to edit the number. Entering the fixed demo code opens the chat list.
4. **Chat List**
   Show an avatar, name, message preview, and timestamp for each conversation. Include examples of a pinned chat, an unread badge, and a muted chat. Provide access to search, contacts, settings, and the compose action.
5. **Global Search**
   Filter local sample data as the user types. Group results into chats and messages, and open the corresponding conversation when a result is selected.
6. **Contacts**
   List sample contacts alphabetically with avatars, names, and status text. Tapping a contact opens a private chat with that person.
7. **New Message**
   Open this screen from the compose button. Show New Group, New Channel, and a list of contacts. Connect each option to the appropriate screen.
8. **Private Chat**
   Display incoming and outgoing message bubbles, timestamps, read indicators, and a message composer. Sending a message adds a bubble locally. Tapping the conversation header opens the contact profile.
9. **Contact Profile**
   Show the selected contact’s photo, name, status, username, and notification setting. Include actions to return to the conversation and open shared media.
10. **Shared Media**
    Provide three tabs for the selected conversation. Media displays a thumbnail grid, Files displays a file list, and Links displays link previews. Selecting a thumbnail opens the media viewer.
11. **Media Viewer**
    Display the selected image at full size with its sender, date, and optional caption. Allow the user to move between sample images and return to the gallery.
12. **Group Chat**
    Show a conversation with several participants. Use sender names, distinct avatars or name colors, a date separator, and a message composer. Tapping the group header opens group information.
13. **Group Information**
    Display the group photo, name, description, member count, and member list. Identify a sample administrator and provide access to the group’s shared media.
14. **New Group — Select Members**
    Provide a searchable contact list with selection controls. Mark the selected contacts, update the member count, and enable Next when at least one contact is selected.
15. **New Group — Group Details**
    Include a group photo placeholder, a name field, and a summary of the selected members. Tapping Create opens the group chat and displays the name entered by the user.
16. **Channel Feed**
    Display the channel title, subscriber count, and sample broadcast posts. Include a text post and an image post with timestamps, view counts, and reaction buttons. Tapping the header opens channel information.
17. **Channel Information**
    Show the channel image, name, description, sample public link, and subscriber count. Include a notification toggle and an action to return to the feed.
18. **New Channel**
    Include a channel image placeholder, name field, description field, and Create Channel button. Use the entered name in the channel feed and show the entered description on the channel information screen.
19. **Settings**
    Display the current user’s avatar, name, sample phone number, and username. Organize settings into labeled sections and connect Chat Appearance to Screen 20.
20. **Chat Appearance**
    Provide light and dark themes, accent color choices, and a text-size control. Include a conversation preview that updates immediately when the user changes a setting.

## Using AI During Development

Use an AI tool to help implement or refine the interface. For example, ask it to build a reusable message bubble, run the code, and compare the result with your Telegram reference. Save at least one prompt you actually used and its output. In your video, show where you used that output and explain any changes you made.

## Required Video Walkthrough

Record your screen and narrate the walkthrough in your own voice. Run the prototype on a phone or emulator and demonstrate all 20 screens. Organize the recording around these five parts:

1. **Getting started.** Complete the simulated sign-in, open the chat list, search for a conversation, browse contacts, and use the compose button.
2. **Private conversations.** Send a local message, open the contact profile, browse shared media, and select an image to view at full size.
3. **Groups and channels.** Select group members, name the group, and open its chat and information screen. Create a channel and show its feed and information screen.
4. **Appearance.** Open Settings and change the theme, accent color, and text size. Show the effect of each change in the preview.
5. **Code and AI.** Open the source code for one reusable component and explain how it produces the interface shown on the device. Present an actual AI prompt, its output, and how you used or revised it.

## Submission

Submit the following two links:

- **GitHub repository.** Include the React Native source code, sample assets, and a README with setup instructions and the demo verification code.
- **YouTube video.** Submit the link to your narrated walkthrough. You may set the video visibility to Unlisted.

Check that your instructor can open both links before submitting.

## Assessment Criteria

- Completion of all 20 required screens.
- Visual consistency with the chosen Telegram version.
- Working navigation and local interactions, with the correct contact, group, or channel shown across related screens.
- Demonstrated use of AI during development.
- Clarity of the narrated walkthrough and explanation of the code.
