import React from 'react';
import type { GeneratedImage } from '../types';
import { EditIcon } from './icons/Icons';

interface ResultCardProps {
  image: GeneratedImage;
  onSelect: () => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ image, onSelect }) => {
  return (
    <div 
      className="group relative overflow-hidden rounded-lg shadow-xl border border-gray-700 aspect-square cursor-pointer"
      onClick={onSelect}
      onKeyPress={(e) => e.key === 'Enter' && onSelect()}
      tabIndex={0}
      aria-label={`View and edit ${image.alt}`}
    >
      <img src={image.src} alt={image.alt} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
        <div className="text-center text-white">
          <EditIcon className="w-10 h-10 mx-auto" />
          <p className="mt-2 font-semibold">View & Edit</p>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
