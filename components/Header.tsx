import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-900/80 backdrop-blur-sm text-center py-6 border-b border-gray-700 shadow-lg">
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600">
          AI Portrait Stylizer
        </span>
      </h1>
      <p className="mt-2 text-lg text-gray-400 max-w-3xl mx-auto">
        A 3-step studio: Upload your photos, refine AI-generated prompts in the workspace, and see your portraits appear in the gallery.
      </p>
    </header>
  );
};

export default Header;