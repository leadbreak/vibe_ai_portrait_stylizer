import React from 'react';
import type { PromptCardData } from '../types';

interface PromptCardProps {
    data: PromptCardData;
    onUpdatePrompt: (id: string, newPrompt: string) => void;
    onImprovePrompt: (id: string) => void;
    onAcceptImprovement: (id: string) => void;
}

const PromptCard: React.FC<PromptCardProps> = ({ data, onUpdatePrompt, onImprovePrompt, onAcceptImprovement }) => {
    return (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 transition-all duration-300">
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                    <img 
                        src={data.previewUrl} 
                        alt={data.file.name}
                        className="w-16 h-16 object-cover rounded-md"
                    />
                     <div className="flex-grow">
                        <label htmlFor={`prompt-${data.id}`} className="text-sm font-semibold text-gray-400 mb-1 block">
                            Generated Prompt
                        </label>
                         {data.isGeneratingPrompt ? (
                            <div className="w-full h-20 bg-gray-700 animate-pulse rounded-md flex items-center justify-center">
                                <p className="text-gray-400 text-sm">Analyzing...</p>
                            </div>
                        ) : (
                            <textarea
                                id={`prompt-${data.id}`}
                                value={data.prompt}
                                onChange={(e) => onUpdatePrompt(data.id, e.target.value)}
                                className="w-full h-20 bg-gray-900 border border-gray-600 rounded-md p-2 text-gray-300 text-sm resize-y focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                placeholder="Prompt will be generated here..."
                            />
                        )}
                    </div>
                </div>

                <div>
                    <button 
                        onClick={() => onImprovePrompt(data.id)}
                        disabled={!data.prompt || data.isImproving}
                        className="text-sm bg-gray-600 hover:bg-gray-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-1 px-3 rounded-md transition-colors"
                    >
                        {data.isImproving ? 'Improving...' : 'Improve with AI'}
                    </button>
                </div>

                {data.improvedPrompt && (
                    <div className="p-3 bg-indigo-900/50 border border-indigo-700 rounded-md">
                        <p className="text-sm font-semibold text-indigo-200">AI Suggestion:</p>
                        <p className="text-sm text-gray-300 mt-1">{data.improvedPrompt}</p>
                        <button 
                            onClick={() => onAcceptImprovement(data.id)}
                            className="mt-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-1 px-3 rounded-md transition-colors"
                        >
                            Accept Suggestion
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
};

export default PromptCard;