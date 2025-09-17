import React from 'react';
import type { PromptCardData } from '../types';
import PromptCard from './PromptCard';

interface PromptManagerProps {
    promptData: PromptCardData[];
    canGeneratePrompts: boolean;
    canGeneratePortraits: boolean;
    onGeneratePrompts: () => void;
    onUpdatePrompt: (id: string, newPrompt: string) => void;
    onImprovePrompt: (id: string) => void;
    onAcceptImprovement: (id: string) => void;
    onGeneratePortraits: () => void;
}

const PromptManager: React.FC<PromptManagerProps> = (props) => {
    const {
        promptData,
        canGeneratePrompts,
        canGeneratePortraits,
        onGeneratePrompts,
        onUpdatePrompt,
        onImprovePrompt,
        onAcceptImprovement,
        onGeneratePortraits,
    } = props;

    const showPromptSection = promptData.length > 0 || canGeneratePrompts;

    if (!showPromptSection) return (
        <div className="text-center text-gray-500 p-8 border-2 border-dashed border-gray-700 rounded-lg">
            <p>Upload reference images to begin generating prompts in your workspace.</p>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="text-center">
                <button
                    onClick={onGeneratePrompts}
                    disabled={!canGeneratePrompts}
                    className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-900 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-lg text-md transition-all duration-300 shadow-lg shadow-teal-600/30 focus:outline-none focus:ring-4 focus:ring-teal-500/50"
                >
                    Generate Prompts from References
                </button>
            </div>

            {promptData.length > 0 && (
                <div className="space-y-4">
                    {promptData.map(data => (
                        <PromptCard 
                            key={data.id}
                            data={data}
                            onUpdatePrompt={onUpdatePrompt}
                            onImprovePrompt={onImprovePrompt}
                            onAcceptImprovement={onAcceptImprovement}
                        />
                    ))}
                </div>
            )}
            
            {promptData.length > 0 && (
                 <div className="text-center border-t border-gray-700 pt-6 mt-6">
                    <button
                        onClick={onGeneratePortraits}
                        disabled={!canGeneratePortraits}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg text-lg transition-all duration-300 shadow-lg shadow-indigo-600/30 focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
                    >
                        Generate All Portraits
                    </button>
                </div>
            )}
        </div>
    )
}

export default PromptManager;