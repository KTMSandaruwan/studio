'use server';
/**
 * @fileOverview A flow to translate transcribed text to Sinhala.
 *
 * - translateTranscriptionToSinhala - A function that handles the translation process.
 * - TranslateTranscriptionToSinhalaInput - The input type for the translateTranscriptionToSinhala function.
 * - TranslateTranscriptionToSinhalaOutput - The return type for the translateTranscriptionToSinhala function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateTranscriptionToSinhalaInputSchema = z.object({
  text: z.string().describe('The text to translate to Sinhala.'),
});
export type TranslateTranscriptionToSinhalaInput = z.infer<typeof TranslateTranscriptionToSinhalaInputSchema>;

const TranslateTranscriptionToSinhalaOutputSchema = z.object({
  translatedText: z.string().describe('The translated text in Sinhala.'),
});
export type TranslateTranscriptionToSinhalaOutput = z.infer<typeof TranslateTranscriptionToSinhalaOutputSchema>;

export async function translateTranscriptionToSinhala(input: TranslateTranscriptionToSinhalaInput): Promise<TranslateTranscriptionToSinhalaOutput> {
  return translateTranscriptionToSinhalaFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateTranscriptionToSinhalaPrompt',
  input: {schema: TranslateTranscriptionToSinhalaInputSchema},
  output: {schema: TranslateTranscriptionToSinhalaOutputSchema},
  prompt: `Translate the following text to Sinhala:\n\n{{text}}`,
});

const translateTranscriptionToSinhalaFlow = ai.defineFlow(
  {
    name: 'translateTranscriptionToSinhalaFlow',
    inputSchema: TranslateTranscriptionToSinhalaInputSchema,
    outputSchema: TranslateTranscriptionToSinhalaOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
