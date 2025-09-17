export interface GeneratedImage {
  id: string;
  src: string;
  alt: string;
  prompt: string;
}

export interface PromptCardData {
    id: string;
    file: File;
    previewUrl: string;
    prompt: string;
    improvedPrompt: string | null;
    generatedImages: GeneratedImage[];
    isGeneratingPrompt: boolean;
    isImproving: boolean;
}
