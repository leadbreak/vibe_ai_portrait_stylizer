import React, { useState } from 'react';
import type { GeneratedImage } from '../types';
import { DownloadIcon, CloseIcon } from './icons/Icons';

interface EditModalProps {
  image: GeneratedImage;
  onClose: () => void;
  onRegenerate: (prompt: string) => Promise<void>;
}

const EditModal: React.FC<EditModalProps> = ({ image, onClose, onRegenerate }) => {
  const [editedPrompt, setEditedPrompt] = useState(image.prompt);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleRegenerateClick = async () => {
    setIsGenerating(true);
    await onRegenerate(editedPrompt);
    setIsGenerating(false);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
    >
      <div 
        className="bg-gray-800 border border-gray-700 rounded-lg shadow-2xl w-full max-w-6xl h-auto max-h-[90vh] flex flex-col md:flex-row overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full md:w-2/3 relative p-4 flex items-center justify-center bg-black/20">
            <a href={image.src} target="_blank" rel="noopener noreferrer" title="Open image in new tab" className="w-full h-full">
                <img src={image.src} alt={image.alt} className="w-full h-full object-contain rounded-md" />
            </a>
        </div>
        <div className="w-full md:w-1/3 p-6 flex flex-col bg-gray-900/50 overflow-y-auto">
          <div className="flex justify-between items-start">
            <h2 id="edit-modal-title" className="text-2xl font-bold text-white mb-4">Edit & Regenerate</h2>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-white transition-colors" aria-label="Close modal">
              <CloseIcon className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-grow flex flex-col">
            <label htmlFor="prompt-editor" className="text-sm font-semibold text-gray-400 mb-2">
              Generative Prompt
            </label>
            <textarea
              id="prompt-editor"
              value={editedPrompt}
              onChange={(e) => setEditedPrompt(e.target.value)}
              className="w-full h-48 bg-gray-800 border border-gray-600 rounded-md p-3 text-gray-200 text-sm resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              aria-label="Edit the prompt used to generate the image"
            />

            <div className="mt-6 space-y-3">
              <button
                onClick={handleRegenerateClick}
                disabled={isGenerating}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:text-gray-500 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-dashed rounded-full animate-spin border-white"></div>
                    <span>Generating...</span>
                  </>
                ) : (
                  'Regenerate (3 Images)'
                )}
              </button>
              <a
                href={image.src}
                download={`${image.alt.replace(/\s+/g, '-')}.png`}
                className="w-full inline-flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                title="Download Image"
              >
                <DownloadIcon className="w-5 h-5" />
                <span>Download</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditModal;