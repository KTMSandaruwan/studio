'use server';
/**
 * @fileOverview A video audio transcription AI agent.
 *
 * - transcribeVideoAudio - A function that handles the video audio transcription process.
 * - TranscribeVideoAudioInput - The input type for the transcribeVideoAudio function.
 * - TranscribeVideoAudioOutput - The return type for the transcribeVideoAudio function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranscribeVideoAudioInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "A video file as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type TranscribeVideoAudioInput = z.infer<typeof TranscribeVideoAudioInputSchema>;

const TranscribeVideoAudioOutputSchema = z.object({
  transcription: z.string().describe('The transcription of the video audio.'),
});
export type TranscribeVideoAudioOutput = z.infer<typeof TranscribeVideoAudioOutputSchema>;

export async function transcribeVideoAudio(input: TranscribeVideoAudioInput): Promise<TranscribeVideoAudioOutput> {
  return transcribeVideoAudioFlow(input);
}

const prompt = ai.definePrompt({
  name: 'transcribeVideoAudioPrompt',
  input: {schema: TranscribeVideoAudioInputSchema},
  output: {schema: TranscribeVideoAudioOutputSchema},
  prompt: `You are an expert transcriptionist.

You will transcribe the audio from the following video file.

Video: {{media url=videoDataUri}}

Transcription:`,
});

const transcribeVideoAudioFlow = ai.defineFlow(
  {
    name: 'transcribeVideoAudioFlow',
    inputSchema: TranscribeVideoAudioInputSchema,
    outputSchema: TranscribeVideoAudioOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
