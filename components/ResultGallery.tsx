import React from 'react';
import type { GeneratedImage } from '../types';
import ResultCard from './ResultCard';
import { PhotoIcon } from './icons/Icons';

interface ResultGalleryProps {
    images: GeneratedImage[];
    onImageSelect: (image: GeneratedImage) => void;
}

const ResultGallery: React.FC<ResultGalleryProps> = ({ images, onImageSelect }) => {
    return (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 h-full flex flex-col">
            {images.length === 0 ? (
                <div className="flex-grow flex flex-col items-center justify-center text-center text-gray-500">
                    <PhotoIcon className="w-16 h-16" />
                    <p className="mt-4 font-semibold">Your gallery is empty.</p>
                    <p className="text-sm">Generated portraits will appear here.</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4 overflow-y-auto pr-2 -mr-2">
                    {images.map(image => (
                        <ResultCard
                            key={image.id}
                            image={image}
                            onSelect={() => onImageSelect(image)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ResultGallery;