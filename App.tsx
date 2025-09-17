import React, { useState, useCallback } from 'react';
import type { GeneratedImage, PromptCardData } from './types';
import { generatePromptFromImage, applyPromptToFaceImage, improvePrompt } from './services/geminiService';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import Loader from './components/Loader';
import Footer from './components/Footer';
import EditModal from './components/EditModal';
import PromptManager from './components/PromptManager';
import ResultGallery from './components/ResultGallery';

const App: React.FC = () => {
  const [faceFile, setFaceFile] = useState<File | null>(null);
  const [facePreview, setFacePreview] = useState<string | null>(null);
  const [referenceFiles, setReferenceFiles] = useState<File[]>([]);
  const [promptData, setPromptData] = useState<PromptCardData[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const allGeneratedImages = promptData.flatMap(p => p.generatedImages);

  const handleFaceFileChange = (files: File[]) => {
    const file = files[0] || null;
    setFaceFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFacePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFacePreview(null);
    }
  };
  
  const handleReferenceFilesChange = (files: File[]) => {
    setReferenceFiles(files);
    setPromptData([]);
  };

  const handleGeneratePrompts = useCallback(async () => {
    if (referenceFiles.length === 0) {
      setError('Please upload at least one reference image.');
      return;
    }
    setIsLoading(true);
    setLoadingMessage('Generating prompts from reference images...');
    setError(null);
    
    const initialPromptData = referenceFiles.map(file => ({
      id: `${file.name}-${Date.now()}`,
      file: file,
      previewUrl: URL.createObjectURL(file),
      prompt: '',
      improvedPrompt: null,
      generatedImages: [],
      isGeneratingPrompt: true,
      isImproving: false,
    }));
    setPromptData(initialPromptData);

    try {
      const promptPromises = referenceFiles.map(file => generatePromptFromImage(file));
      const prompts = await Promise.all(promptPromises);
      
      setPromptData(prevData => prevData.map((data, index) => ({
        ...data,
        prompt: prompts[index],
        isGeneratingPrompt: false,
      })));

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during prompt generation.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [referenceFiles]);
  
  const handleUpdatePrompt = (id: string, newPrompt: string) => {
    setPromptData(prev => prev.map(p => p.id === id ? { ...p, prompt: newPrompt, improvedPrompt: null } : p));
  };

  const handleImprovePrompt = async (id: string) => {
    const targetPrompt = promptData.find(p => p.id === id);
    if (!targetPrompt || !targetPrompt.prompt) return;

    setPromptData(prev => prev.map(p => p.id === id ? { ...p, isImproving: true } : p));
    
    try {
        const improved = await improvePrompt(targetPrompt.prompt);
        setPromptData(prev => prev.map(p => p.id === id ? { ...p, improvedPrompt: improved, isImproving: false } : p));
    } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'Failed to improve prompt.');
        setPromptData(prev => prev.map(p => p.id === id ? { ...p, isImproving: false } : p));
    }
  };

  const handleAcceptImprovement = (id: string) => {
    setPromptData(prev => prev.map(p => {
        if (p.id === id && p.improvedPrompt) {
            return { ...p, prompt: p.improvedPrompt, improvedPrompt: null };
        }
        return p;
    }));
  };

  const handleGeneratePortraits = useCallback(async () => {
    if (!faceFile) {
      setError('Please upload your face photo first.');
      return;
    }
    if (promptData.every(p => !p.prompt)) {
      setError('Please generate or write prompts before creating portraits.');
      return;
    }
    
    setIsLoading(true);
    setLoadingMessage('Generating all portraits...');
    setError(null);

    // Clear previous images before generating new ones for a fresh gallery
    setPromptData(prev => prev.map(p => ({ ...p, generatedImages: [] })));

    const generationTasks = promptData.flatMap(p => {
      if (!p.prompt) return [];
      return [1, 2].map(i => ({ promptData: p, run: i }));
    });
    
    let completed = 0;
    
    for (const task of generationTasks) {
      try {
        completed++;
        setLoadingMessage(`Generating portrait ${completed} of ${generationTasks.length}...`);
        
        const result = await applyPromptToFaceImage(faceFile, task.promptData.prompt);
        
        if (result.imageDataBase64) {
          const newImage: GeneratedImage = {
            id: `result-${task.promptData.id}-${Date.now()}-${task.run}`,
            src: `data:image/png;base64,${result.imageDataBase64}`,
            alt: result.altText || `Generated portrait for ${task.promptData.file.name}`,
            prompt: task.promptData.prompt,
          };
          setPromptData(prev => prev.map(p => p.id === task.promptData.id ? { ...p, generatedImages: [...p.generatedImages, newImage] } : p));
        }
      } catch (err) {
        console.error(`Failed to generate image for prompt: ${task.promptData.prompt}`, err);
      }
    }

    setIsLoading(false);
    setLoadingMessage('');

  }, [faceFile, promptData]);


  const handleRegenerate = async (basePrompt: string) => {
    if (!faceFile) return;
    
    setIsLoading(true);
    setLoadingMessage('Generating 3 new variations...');
    setIsModalOpen(false);

    try {
        for (let i = 0; i < 3; i++) {
            setLoadingMessage(`Generating variation ${i + 1} of 3...`);
            const result = await applyPromptToFaceImage(faceFile, basePrompt);
            if (result.imageDataBase64) {
                const newImage: GeneratedImage = {
                    id: `regen-${i}-${Date.now()}`,
                    src: `data:image/png;base64,${result.imageDataBase64}`,
                    alt: result.altText || `Regenerated portrait`,
                    prompt: basePrompt,
                };
                
                const promptCardExists = promptData.some(p => p.prompt === basePrompt);
                
                if (promptCardExists) {
                    setPromptData(prev => prev.map(p => p.prompt === basePrompt ? { ...p, generatedImages: [...p.generatedImages, newImage]} : p));
                } else {
                    const newCard: PromptCardData = {
                        id: `regen-card-${Date.now()}`,
                        file: faceFile, 
                        previewUrl: facePreview || '',
                        prompt: basePrompt,
                        improvedPrompt: null,
                        generatedImages: [newImage],
                        isGeneratingPrompt: false,
                        isImproving: false,
                    };
                    setPromptData(prev => [...prev, newCard]);
                }
            }
        }
    } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred during regeneration.');
    } finally {
        setIsLoading(false);
        setLoadingMessage('');
    }
  };

  const openModal = (image: GeneratedImage) => {
    setSelectedImage(image);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedImage(null);
  };

  const canGeneratePrompts = referenceFiles.length > 0 && !isLoading;
  const canGeneratePortraits = faceFile !== null && promptData.length > 0 && promptData.some(p => p.prompt !== '') && !isLoading;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col font-sans">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
          
          {/* Panel 1: Inputs */}
          <div className="lg:col-span-1 flex flex-col gap-8">
            <h2 className="text-2xl font-bold text-center text-gray-200">Step 1: Inputs</h2>
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 flex flex-col h-full min-h-[300px]">
              <h3 className="text-lg font-semibold text-gray-200">Your Face Photo</h3>
              <p className="text-sm text-gray-400 mb-4">Upload one clear photo of your face.</p>
              {facePreview ? (
                <div className="relative flex-grow rounded-lg overflow-hidden">
                    <img src={facePreview} alt="Face preview" className="w-full h-full object-contain" />
                    <button 
                        onClick={() => handleFaceFileChange([])} 
                        className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/80 transition-colors"
                        aria-label="Remove image"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
              ) : (
                <ImageUploader
                  id="face-uploader"
                  title=""
                  description=""
                  onFilesChange={handleFaceFileChange}
                  multiple={false}
                />
              )}
            </div>
            <ImageUploader
              id="ref-uploader"
              title="Reference Images"
              description="Upload images for style, background, and clothing."
              onFilesChange={handleReferenceFilesChange}
              multiple={true}
            />
          </div>

          {/* Panel 2: Workspace */}
          <div className="lg:col-span-1 flex flex-col">
              <h2 className="text-2xl font-bold text-center text-gray-200 mb-8">Step 2: Workspace</h2>
              {error && (
                <div className="my-4 text-center bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
                  <strong className="font-bold">Error: </strong>
                  <span className="block sm:inline">{error}</span>
                </div>
              )}
              {isLoading && <Loader message={loadingMessage} />}
              <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                <PromptManager 
                  promptData={promptData}
                  canGeneratePrompts={canGeneratePrompts}
                  canGeneratePortraits={canGeneratePortraits}
                  onGeneratePrompts={handleGeneratePrompts}
                  onUpdatePrompt={handleUpdatePrompt}
                  onImprovePrompt={handleImprovePrompt}
                  onAcceptImprovement={handleAcceptImprovement}
                  onGeneratePortraits={handleGeneratePortraits}
                />
              </div>
          </div>
          
          {/* Panel 3: Gallery */}
          <div className="lg:col-span-1 flex flex-col">
              <h2 className="text-2xl font-bold text-center text-gray-200 mb-8">Step 3: Gallery</h2>
              <ResultGallery images={allGeneratedImages} onImageSelect={openModal} />
          </div>

        </div>
      </main>
      <Footer />
      {isModalOpen && selectedImage && faceFile && (
        <EditModal 
          image={selectedImage}
          onClose={closeModal}
          onRegenerate={handleRegenerate}
        />
      )}
    </div>
  );
};

export default App;