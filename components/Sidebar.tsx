import React, { useState, useRef } from 'react';
import { Asset, CanvasElement, ElementType } from '../types';
import { generateImage } from '../services/geminiService';
import { IconUpload, IconWand, IconType, IconLayers, IconTrash, IconArrowUp, IconArrowDown } from './Icons';

interface SidebarProps {
  onAddImage: (url: string) => void;
  onAddText: (text: string) => void;
  elements: CanvasElement[];
  selectedId: string | null;
  onSelectElement: (id: string) => void;
  onDeleteElement: (id: string) => void;
  onReorderElement: (id: string, direction: 'up' | 'down') => void;
}

enum Tab {
  UPLOADS = 'uploads',
  AI = 'ai',
  LAYERS = 'layers',
}

const Sidebar: React.FC<SidebarProps> = ({ 
  onAddImage, 
  onAddText,
  elements,
  selectedId,
  onSelectElement,
  onDeleteElement,
  onReorderElement
}) => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.UPLOADS);
  const [uploads, setUploads] = useState<Asset[]>([]);
  const [aiAssets, setAiAssets] = useState<Asset[]>([]);
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      const newAsset: Asset = {
        id: Date.now().toString(),
        url,
        type: 'upload',
      };
      setUploads(prev => [newAsset, ...prev]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const imageUrl = await generateImage(prompt);
      const newAsset: Asset = {
        id: Date.now().toString(),
        url: imageUrl,
        type: 'ai',
        prompt: prompt
      };
      setAiAssets(prev => [newAsset, ...prev]);
      setPrompt('');
    } catch (e) {
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-80 h-full bg-[#1e1e1e] border-r border-gray-800 flex flex-col flex-shrink-0 z-20 transition-all duration-300">
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-800">
        <button
          onClick={() => setActiveTab(Tab.UPLOADS)}
          className={`flex-1 py-4 text-sm font-medium flex justify-center items-center gap-2 ${
            activeTab === Tab.UPLOADS ? 'text-blue-500 bg-[#252525] border-b-2 border-blue-500' : 'text-gray-400 hover:text-white'
          }`}
          title="Uploads"
        >
          <IconUpload className="w-4 h-4" />
        </button>
        <button
          onClick={() => setActiveTab(Tab.AI)}
          className={`flex-1 py-4 text-sm font-medium flex justify-center items-center gap-2 ${
            activeTab === Tab.AI ? 'text-purple-500 bg-[#252525] border-b-2 border-purple-500' : 'text-gray-400 hover:text-white'
          }`}
          title="AI Generation"
        >
          <IconWand className="w-4 h-4" />
        </button>
        <button
          onClick={() => setActiveTab(Tab.LAYERS)}
          className={`flex-1 py-4 text-sm font-medium flex justify-center items-center gap-2 ${
            activeTab === Tab.LAYERS ? 'text-green-500 bg-[#252525] border-b-2 border-green-500' : 'text-gray-400 hover:text-white'
          }`}
          title="Layers"
        >
          <IconLayers className="w-4 h-4" />
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        
        {/* Uploads Tab */}
        {activeTab === Tab.UPLOADS && (
          <div className="space-y-4">
             <div 
               onClick={() => fileInputRef.current?.click()}
               className="border-2 border-dashed border-gray-700 rounded-lg p-6 flex flex-col items-center justify-center text-gray-400 hover:border-blue-500 hover:text-blue-500 cursor-pointer transition-colors"
             >
               <IconUpload className="w-8 h-8 mb-2" />
               <span className="text-sm">Click to Upload Image</span>
               <input 
                 type="file" 
                 ref={fileInputRef} 
                 className="hidden" 
                 accept="image/*"
                 onChange={handleFileUpload}
               />
             </div>

             <div className="border-t border-gray-800 pt-4">
                <button 
                  onClick={() => onAddText("Double click to edit")}
                  className="w-full py-2 bg-gray-800 rounded hover:bg-gray-700 text-white text-sm mb-4 flex items-center justify-center gap-2"
                >
                  <IconType className="w-4 h-4" /> Add Text
                </button>
             </div>

             <div className="grid grid-cols-2 gap-2">
               {uploads.map(asset => (
                 <div 
                   key={asset.id} 
                   className="aspect-square bg-gray-800 rounded overflow-hidden cursor-pointer hover:ring-2 ring-blue-500 group relative"
                   onClick={() => onAddImage(asset.url)}
                 >
                   <img src={asset.url} alt="upload" className="w-full h-full object-cover" />
                   <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="text-white text-xs font-bold">+ Add</span>
                   </div>
                 </div>
               ))}
             </div>
          </div>
        )}

        {/* AI Tab */}
        {activeTab === Tab.AI && (
          <div className="space-y-4">
            <div className="bg-[#252525] p-3 rounded-lg border border-gray-700">
              <label className="text-xs text-gray-400 block mb-2">Prompt (Gemini 2.5 Flash Image)</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe an image to generate..."
                className="w-full bg-black/30 border border-gray-700 rounded p-2 text-sm text-white focus:outline-none focus:border-purple-500 resize-none h-24 mb-2"
              />
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className={`w-full py-2 rounded text-sm font-medium transition-colors ${
                  isGenerating || !prompt.trim() 
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-500 hover:to-blue-500'
                }`}
              >
                {isGenerating ? 'Generating...' : 'Generate Asset'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
               {aiAssets.map(asset => (
                 <div 
                   key={asset.id} 
                   className="aspect-square bg-gray-800 rounded overflow-hidden cursor-pointer hover:ring-2 ring-purple-500 group relative"
                   onClick={() => onAddImage(asset.url)}
                 >
                   <img src={asset.url} alt={asset.prompt} className="w-full h-full object-cover" />
                   <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="text-white text-xs font-bold">+ Add</span>
                   </div>
                 </div>
               ))}
               {aiAssets.length === 0 && !isGenerating && (
                 <div className="col-span-2 text-center text-gray-600 py-10 text-sm">
                   No generated assets yet.
                 </div>
               )}
            </div>
          </div>
        )}

        {/* Layers Tab */}
        {activeTab === Tab.LAYERS && (
          <div className="space-y-2">
            {elements.length === 0 ? (
              <div className="text-center text-gray-500 text-sm py-10">No layers</div>
            ) : (
              // Use slice().reverse() to show top layers first in the list
              [...elements].reverse().map((el) => (
                <div 
                  key={el.id}
                  onClick={() => onSelectElement(el.id)}
                  className={`flex items-center gap-3 p-2 rounded cursor-pointer border ${
                    selectedId === el.id 
                      ? 'bg-[#252525] border-blue-500' 
                      : 'bg-[#1a1a1a] border-gray-800 hover:bg-[#252525]'
                  }`}
                >
                  <div className="w-10 h-10 bg-gray-900 rounded flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {el.type === ElementType.IMAGE ? (
                      <img src={el.content} className="w-full h-full object-cover" alt="layer" />
                    ) : (
                      <IconType className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-gray-400 mb-0.5 uppercase tracking-wider font-bold">
                        {el.type}
                    </div>
                    <div className="text-sm truncate text-gray-200">
                        {el.type === ElementType.TEXT ? el.content : 'Image Layer'}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                     <button 
                       onClick={(e) => { e.stopPropagation(); onReorderElement(el.id, 'up'); }}
                       className="text-gray-500 hover:text-white p-0.5 rounded"
                       title="Move Up"
                     >
                       <IconArrowUp className="w-3 h-3" />
                     </button>
                     <button 
                       onClick={(e) => { e.stopPropagation(); onReorderElement(el.id, 'down'); }}
                       className="text-gray-500 hover:text-white p-0.5 rounded"
                       title="Move Down"
                     >
                        <IconArrowDown className="w-3 h-3" />
                     </button>
                  </div>
                  
                  <button 
                     onClick={(e) => { e.stopPropagation(); onDeleteElement(el.id); }}
                     className="text-gray-500 hover:text-red-500 p-1.5 rounded ml-1"
                     title="Delete"
                  >
                     <IconTrash className="w-4 h-4" />
                  </button>

                </div>
              ))
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default Sidebar;