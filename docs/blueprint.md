# **App Name**: Senehasa Subtitle Generator

## Core Features:

- Video Selection: Allows the user to select a video file from their local file system using a file dialog.
- Transcription: Transcribes audio from the selected video file using the Whisper ASR model locally.
- Translation: Optionally translates the transcribed text to Sinhala language using an AI tool, if selected by the user. Can attempt Google Translate or other local or open translation LLMs as backup.
- Subtitle Generation: Generates an SRT subtitle file from the transcribed and translated (if applicable) text, adding correct time stamps and saving the SRT file to a user-defined location.
- Output Management: Allows users to choose the output folder and automatically open the folder when processing is complete. Display progress during the conversion using a GUI.
- Error Handling and Validation: Implements error handling to gracefully manage issues like file errors or failed translations. Provides user feedback via message boxes.
- Settings Persistence: Remembers translation setting for future use.

## Style Guidelines:

- Primary color: Light sky blue (#87CEEB) for a calm, reliable feel.
- Background color: Very light gray (#F0F0F0) to ensure legibility.
- Accent color: Soft lavender (#E6E6FA) to add a little sophistication while keeping with the overall gentle impression.
- Body and headline font: 'PT Sans', a humanist sans-serif font suitable for user interfaces.
- Use simple, flat icons for file operations and status indicators.
- Clean, organized layout with clear visual hierarchy to guide the user.
- Subtle progress animations to indicate background activity.