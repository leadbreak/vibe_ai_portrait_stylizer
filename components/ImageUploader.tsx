import React, { useState, useCallback, useMemo } from 'react';
import { PhotoIcon } from './icons/Icons';

interface ImageUploaderProps {
  id: string;
  title: string;
  description: string;
  onFilesChange: (files: File[]) => void;
  multiple: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ id, title, description, onFilesChange, multiple }) => {
  const [previews, setPreviews] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const handleFileChange = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) {
      setPreviews([]);
      onFilesChange([]);
      return;
    }
    
    const fileArray = Array.from(files);
    const newPreviews = fileArray.map(file => URL.createObjectURL(file));
    setPreviews(newPreviews);
    onFilesChange(fileArray);
  }, [onFilesChange]);

  const onDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
  }, []);
  
  const onDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
    handleFileChange(e.dataTransfer.files);
  }, [handleFileChange]);

  const uploaderContent = useMemo(() => {
    if (previews.length > 0) {
      return (
        <div className="w-full max-h-48 overflow-y-auto p-2">
            <div className={`grid ${multiple ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'} gap-2`}>
            {previews.map((src, index) => (
                <img key={index} src={src} alt={`Preview ${index}`} className="w-full h-24 object-cover rounded-md" />
            ))}
            </div>
        </div>
      );
    }
    return (
      <div className="text-center p-6">
        <PhotoIcon className="mx-auto h-12 w-12 text-gray-500" />
        <p className="mt-2 text-sm text-gray-400">
          <span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-gray-500">{multiple ? 'PNG, JPG, WEBP up to 10MB each' : 'PNG, JPG, WEBP up to 10MB'}</p>
      </div>
    );
  }, [previews, multiple]);

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 flex flex-col h-full">
      {title && <h3 className="text-lg font-semibold text-gray-200">{title}</h3>}
      {description && <p className="text-sm text-gray-400 mb-4">{description}</p>}
      <div className="mt-2 flex-grow flex justify-center rounded-lg border-2 border-dashed border-gray-600 hover:border-indigo-500 transition-colors duration-200">
        <label
          htmlFor={id}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`relative cursor-pointer rounded-md font-semibold w-full flex flex-col justify-center items-center transition-colors duration-300 ${dragOver ? 'bg-indigo-900/50' : 'bg-gray-800/20'}`}
        >
          {uploaderContent}
          <input
            id={id}
            name={id}
            type="file"
            className="sr-only"
            multiple={multiple}
            accept="image/png, image/jpeg, image/webp"
            onChange={(e) => handleFileChange(e.target.files)}
          />
        </label>
      </div>
    </div>
  );
};

export default ImageUploader;