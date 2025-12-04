import React, { useState, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Canvas from './components/Canvas';
import { CanvasElement, ElementType } from './types';
import { IconDownload } from './components/Icons';

const App: React.FC = () => {
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // Helper to maintain aspect ratio but limit initial size
  const addImageToCanvas = (url: string) => {
    const img = new Image();
    img.onload = () => {
      const maxInitialDimension = 400;
      let width = img.naturalWidth;
      let height = img.naturalHeight;

      // Scale down if too big
      if (width > maxInitialDimension || height > maxInitialDimension) {
        const ratio = width / height;
        if (width > height) {
          width = maxInitialDimension;
          height = maxInitialDimension / ratio;
        } else {
          height = maxInitialDimension;
          width = maxInitialDimension * ratio;
        }
      }

      const newElement: CanvasElement = {
        id: Date.now().toString(),
        type: ElementType.IMAGE,
        x: (canvasSize.width - width) / 2, // Center
        y: (canvasSize.height - height) / 2,
        width,
        height,
        rotation: 0,
        zIndex: elements.length + 1,
        content: url,
        opacity: 1,
      };
      setElements(prev => [...prev, newElement]);
      setSelectedId(newElement.id);
    };
    img.src = url;
  };

  const addTextToCanvas = (text: string) => {
    const newElement: CanvasElement = {
        id: Date.now().toString(),
        type: ElementType.TEXT,
        x: canvasSize.width / 2 - 150,
        y: canvasSize.height / 2 - 30,
        width: 300,
        height: 60,
        rotation: 0,
        zIndex: elements.length + 1,
        content: text,
        opacity: 1,
      };
      setElements(prev => [...prev, newElement]);
      setSelectedId(newElement.id);
  };

  const handleExport = async () => {
    if (!canvasRef.current) return;
    
    // We use html2canvas globally loaded from index.html
    const html2canvas = (window as any).html2canvas;
    if (!html2canvas) {
        alert("Export library not loaded.");
        return;
    }

    try {
        const canvas = await html2canvas(canvasRef.current, {
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            scale: 2, // Higher quality
            logging: false,
        });

        const image = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = image;
        link.download = `design-studio-export-${Date.now()}.png`;
        link.click();
    } catch (error) {
        console.error("Export failed", error);
        alert("Could not export image. Note: Images from external URLs without CORS headers might fail.");
    }
  };

  // Layer Management
  const handleLayerOrder = (id: string, direction: 'up' | 'down') => {
    const index = elements.findIndex(el => el.id === id);
    if (index === -1) return;
    
    const newElements = [...elements];
    if (direction === 'up' && index < newElements.length - 1) {
      [newElements[index], newElements[index + 1]] = [newElements[index + 1], newElements[index]];
    } else if (direction === 'down' && index > 0) {
      [newElements[index], newElements[index - 1]] = [newElements[index - 1], newElements[index]];
    }
    
    // Update Z-Index based on new array order
    const reindexed = newElements.map((el, idx) => ({ ...el, zIndex: idx + 1 }));
    setElements(reindexed);
  };

  const handleDeleteLayer = (id: string) => {
    setElements(prev => prev.filter(el => el.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleCanvasResize = (dim: 'w' | 'h', val: string) => {
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 0) {
      setCanvasSize(prev => ({
        ...prev,
        [dim === 'w' ? 'width' : 'height']: num
      }));
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden flex-col bg-[#121212] text-white font-sans">
      {/* Top Header */}
      <header className="h-14 bg-[#1e1e1e] border-b border-gray-800 flex items-center justify-between px-6 shrink-0 z-30 shadow-md">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-lg">DS</div>
            <h1 className="font-semibold text-lg tracking-tight hidden sm:block">DesignStudio <span className="text-xs font-normal text-purple-400 bg-purple-900/30 px-1.5 py-0.5 rounded border border-purple-500/30">GenAI</span></h1>
        </div>

        {/* Canvas Size Settings */}
        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-1 bg-[#252525] rounded px-2 py-1 border border-gray-700">
             <span className="text-gray-400 text-xs">W:</span>
             <input 
               type="number" 
               value={canvasSize.width} 
               onChange={(e) => handleCanvasResize('w', e.target.value)}
               className="w-12 bg-transparent text-white focus:outline-none text-right" 
             />
             <span className="text-gray-500 text-xs">px</span>
          </div>
          <span className="text-gray-600">x</span>
          <div className="flex items-center gap-1 bg-[#252525] rounded px-2 py-1 border border-gray-700">
             <span className="text-gray-400 text-xs">H:</span>
             <input 
               type="number" 
               value={canvasSize.height} 
               onChange={(e) => handleCanvasResize('h', e.target.value)}
               className="w-12 bg-transparent text-white focus:outline-none text-right" 
             />
             <span className="text-gray-500 text-xs">px</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
            <button 
                onClick={handleExport}
                className="flex items-center gap-2 bg-white text-black px-4 py-1.5 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors shadow-sm"
            >
                <IconDownload className="w-4 h-4" /> Export
            </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar 
          onAddImage={addImageToCanvas} 
          onAddText={addTextToCanvas}
          elements={elements}
          selectedId={selectedId}
          onSelectElement={setSelectedId}
          onDeleteElement={handleDeleteLayer}
          onReorderElement={handleLayerOrder}
        />
        <Canvas 
            elements={elements} 
            setElements={setElements} 
            selectedId={selectedId}
            onSelect={setSelectedId}
            canvasRef={canvasRef}
            canvasSize={canvasSize}
        />
      </div>
    </div>
  );
};

export default App;