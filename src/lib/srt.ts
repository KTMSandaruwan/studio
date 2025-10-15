/**
 * Formats a number of seconds into an SRT timestamp string.
 * @param totalSeconds The total seconds to format.
 * @returns A string in the format HH:MM:SS,ms.
 */
function formatTimestamp(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const milliseconds = Math.round(
    (totalSeconds - Math.floor(totalSeconds)) * 1000
  );

  const pad = (num: number, size = 2) => num.toString().padStart(size, '0');

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(milliseconds, 3)}`;
}

/**
 * Splits a long string of text into smaller chunks based on sentence endings.
 * @param text The text to split.
 * @param maxWordsPerChunk A fallback max number of words if sentences are too long.
 * @returns An array of text chunks.
 */
function splitTextIntoChunks(
  text: string,
  maxWordsPerChunk: number = 15
): string[] {
  if (!text) return [];

  // Split by sentences, keeping the punctuation.
  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];

  const chunks: string[] = [];
  sentences.forEach((sentence) => {
    const trimmedSentence = sentence.trim();
    if (trimmedSentence) {
      const words = trimmedSentence.split(/\s+/);
      if (words.length > maxWordsPerChunk) {
        // If a sentence is too long, split it further.
        for (let i = 0; i < words.length; i += maxWordsPerChunk) {
          chunks.push(words.slice(i, i + maxWordsPerChunk).join(' '));
        }
      } else {
        chunks.push(trimmedSentence);
      }
    }
  });

  return chunks;
}

/**
 * Generates SRT content from a string of text and video duration.
 * @param text The transcription or translation.
 * @param videoDuration The total duration of the video in seconds.
 * @returns A string containing the full SRT file content.
 */
export function generateSrt(text: string, videoDuration: number): string {
  const chunks = splitTextIntoChunks(text);
  if (chunks.length === 0 || videoDuration <= 0) {
    return '';
  }

  const timePerChunk = videoDuration / chunks.length;

  return (
    chunks
      .map((chunk, index) => {
        const startTime = index * timePerChunk;
        const endTime = (index + 1) * timePerChunk;

        // Ensure the very last subtitle ends exactly at the video duration.
        const finalEndTime = index === chunks.length - 1 ? videoDuration : endTime;

        // Prevent a subtitle from having a start time equal to or after its end time.
        if (finalEndTime <= startTime) return null;

        return `${
          index + 1
        }\n${formatTimestamp(startTime)} --> ${formatTimestamp(
          finalEndTime
        )}\n${chunk}`;
      })
      .filter(Boolean) // Remove any null entries
      .join('\n\n') + '\n\n'
  );
}
