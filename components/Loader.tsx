
import React from 'react';

interface LoaderProps {
  message: string;
}

const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 my-8 bg-gray-800/50 border border-gray-700 rounded-lg">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div>
      <p className="mt-4 text-lg font-semibold text-gray-300">Working on it...</p>
      <p className="text-gray-400">{message}</p>
    </div>
  );
};

export default Loader;
