'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import {
  FileVideo,
  Download,
  Loader2,
  Languages,
  Film,
  XCircle,
  UploadCloud,
} from 'lucide-react';
import { transcribeVideoAudio } from '@/ai/flows/transcribe-video-audio';
import { translateTranscriptionToSinhala } from '@/ai/flows/translate-transcription-to-sinhala';
import { generateSrt } from '@/lib/srt';
import { cn } from '@/lib/utils';

type ProgressState = {
  message: string;
  percentage: number;
};

export function SubtitleGenerator() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [translate, setTranslate] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<ProgressState>({
    message: '',
    percentage: 0,
  });
  const [generatedSrt, setGeneratedSrt] = useState<string | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedTranslateSetting = localStorage.getItem(
      'senehasa-translate-setting'
    );
    if (savedTranslateSetting !== null) {
      setTranslate(JSON.parse(savedTranslateSetting));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      'senehasa-translate-setting',
      JSON.stringify(translate)
    );
  }, [translate]);

  const handleFile = (file: File | undefined) => {
    if (file) {
      if (!file.type.startsWith('video/')) {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Please select a valid video file.',
        });
        return;
      }
      setSelectedFile(file);
      setGeneratedSrt(null);
      setProgress({ message: 'Analyzing video...', percentage: 0 });

      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        setVideoDuration(video.duration);
        setProgress({ message: '', percentage: 0 });
      };
      video.onerror = () => {
        toast({
          variant: 'destructive',
          title: 'Error reading video',
          description: 'Could not read video metadata. Please try another file.',
        });
        resetState();
      };
      video.src = URL.createObjectURL(file);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0]);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  const resetState = () => {
    setSelectedFile(null);
    setVideoDuration(null);
    setIsGenerating(false);
    setProgress({ message: '', percentage: 0 });
    setGeneratedSrt(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile || videoDuration === null) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please select a video file first.',
      });
      return;
    }

    setIsGenerating(true);
    setGeneratedSrt(null);

    try {
      setProgress({ message: 'Reading video file...', percentage: 10 });
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onload = async () => {
        const videoDataUri = reader.result as string;

        setProgress({
          message: 'Transcribing audio... this may take a while.',
          percentage: 30,
        });
        const { transcription } = await transcribeVideoAudio({ videoDataUri });

        if (!transcription) {
          throw new Error('Transcription failed to produce any text.');
        }

        let finalText = transcription;
        if (translate) {
          setProgress({ message: 'Translating to Sinhala...', percentage: 70 });
          const { translatedText } = await translateTranscriptionToSinhala({
            text: transcription,
          });
          finalText = translatedText;
        }

        setProgress({ message: 'Generating SRT file...', percentage: 90 });
        const srtContent = generateSrt(finalText, videoDuration);
        setGeneratedSrt(srtContent);

        setProgress({ message: 'Done!', percentage: 100 });
        toast({
          title: 'Success!',
          description: 'Your subtitle file has been generated.',
        });

        setTimeout(() => setIsGenerating(false), 1000); // Keep success message for a bit
      };
      reader.onerror = () => {
        throw new Error('Could not read the video file.');
      };
    } catch (error) {
      console.error(error);
      const errorMessage =
        error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: errorMessage,
      });
      setIsGenerating(false);
      setProgress({ message: 'Failed.', percentage: 0 });
    }
  };

  const handleDownload = () => {
    if (!generatedSrt || !selectedFile) return;
    const blob = new Blob([generatedSrt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fileNameWithoutExt = selectedFile.name.split('.').slice(0, -1).join('.');
    a.download = `${fileNameWithoutExt}.${translate ? 'si' : 'en'}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl">
      <CardHeader>
        <CardTitle className="text-3xl font-headline flex items-center gap-2">
          <Film className="w-8 h-8 text-primary" />
          Senehasa Subtitle Generator
        </CardTitle>
        <CardDescription>
          Choose a video, and we'll generate subtitles for you using AI.
        </CardDescription>
      </CardHeader>
      <CardContent
        className="space-y-6"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div
          className={cn(
            'relative space-y-2 border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-300',
            isDragging
              ? 'border-primary bg-accent'
              : 'border-border/50',
            selectedFile ? 'border-solid' : ''
          )}
        >
          {isDragging && (
             <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
              <UploadCloud className="w-16 h-16 text-primary animate-bounce" />
            </div>
          )}
          <Label htmlFor="video-file">1. Choose Video File</Label>
          <div className="flex flex-col gap-2 items-center">
            <Input
              id="video-file"
              type="file"
              accept="video/mp4,video/x-m4v,video/*,.mkv,.avi,.mov"
              onChange={handleFileChange}
              ref={fileInputRef}
              className="hidden"
            />
            {selectedFile ? (
               <div className="flex items-center gap-2 text-sm text-muted-foreground bg-accent py-1 px-3 rounded-lg">
                <FileVideo className="h-5 w-5 text-primary"/>
                <span className="truncate max-w-xs font-medium">{selectedFile.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={resetState}
                >
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <p className="text-muted-foreground">Drag & drop a video file here, or click to select</p>
            )}
             <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <FileVideo className="mr-2 h-4 w-4" />
              {selectedFile ? "Select Another Video" : "Select Video"}
            </Button>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="translate"
            checked={translate}
            onCheckedChange={(checked) => setTranslate(checked as boolean)}
          />
          <Label
            htmlFor="translate"
            className="flex items-center gap-2 cursor-pointer text-sm"
          >
            <Languages className="h-4 w-4" />
            2. Translate to Sinhala (Optional)
          </Label>
        </div>

        {isGenerating && (
          <div className="space-y-2 pt-4">
            <Progress value={progress.percentage} className="w-full" />
            <p className="text-sm text-muted-foreground text-center animate-pulse">
              {progress.message}
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <Button
          onClick={handleGenerate}
          disabled={isGenerating || !selectedFile || videoDuration === null}
          className="w-full sm:w-auto text-base py-6"
          size="lg"
        >
          {isGenerating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Languages className="mr-2 h-4 w-4" />
          )}
          {isGenerating ? 'Generating...' : '3. Generate Subtitles'}
        </Button>
        {generatedSrt && !isGenerating && (
          <Button onClick={handleDownload} className="w-full sm:w-auto" size="lg">
            <Download className="mr-2 h-4 w-4" />
            Download .srt File
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
