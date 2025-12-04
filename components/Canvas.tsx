import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CanvasElement, ElementType, DragState } from '../types';
import { IconRotate } from './Icons';

interface CanvasProps {
  elements: CanvasElement[];
  setElements: React.Dispatch<React.SetStateAction<CanvasElement[]>>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  canvasRef: React.RefObject<HTMLDivElement>;
  canvasSize: { width: number; height: number };
}

const Canvas: React.FC<CanvasProps> = ({ 
  elements, 
  setElements, 
  selectedId,
  onSelect,
  canvasRef,
  canvasSize
}) => {
  const [dragState, setDragState] = useState<DragState | null>(null);

  // Deselect when clicking empty space
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current || (e.target as HTMLElement).id === 'canvas-click-area') {
      onSelect(null);
    }
  };

  const handleMouseDown = (e: React.MouseEvent, element: CanvasElement, handle?: string) => {
    e.stopPropagation();
    onSelect(element.id);

    const clientX = e.clientX;
    const clientY = e.clientY;

    setDragState({
      isDragging: !handle,
      isResizing: !!handle && handle !== 'rotate',
      isRotating: handle === 'rotate',
      startX: clientX,
      startY: clientY,
      startLeft: element.x,
      startTop: element.y,
      startWidth: element.width,
      startHeight: element.height,
      startRotation: element.rotation,
      handle,
    });
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragState || !selectedId) return;

    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;

    setElements(prev => prev.map(el => {
      if (el.id !== selectedId) return el;

      if (dragState.isDragging) {
        return { ...el, x: dragState.startLeft + dx, y: dragState.startTop + dy };
      }

      if (dragState.isResizing && dragState.handle) {
        let newX = el.x;
        let newY = el.y;
        let newWidth = el.width;
        let newHeight = el.height;

        if (dragState.handle.includes('e')) newWidth = Math.max(20, dragState.startWidth + dx);
        if (dragState.handle.includes('s')) newHeight = Math.max(20, dragState.startHeight + dy);
        if (dragState.handle.includes('w')) {
          const w = Math.max(20, dragState.startWidth - dx);
          newX = dragState.startLeft + (dragState.startWidth - w);
          newWidth = w;
        }
        if (dragState.handle.includes('n')) {
          const h = Math.max(20, dragState.startHeight - dy);
          newY = dragState.startTop + (dragState.startHeight - h);
          newHeight = h;
        }

        return { ...el, x: newX, y: newY, width: newWidth, height: newHeight };
      }

      if (dragState.isRotating) {
        const centerX = dragState.startLeft + dragState.startWidth / 2;
        const centerY = dragState.startTop + dragState.startHeight / 2;
        const startAngle = Math.atan2(dragState.startY - centerY, dragState.startX - centerX) * (180 / Math.PI);
        const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
        const rotationDelta = currentAngle - startAngle;
        
        return { ...el, rotation: (dragState.startRotation + rotationDelta) % 360 };
      }

      return el;
    }));
  }, [dragState, selectedId, setElements]);

  const handleMouseUp = useCallback(() => {
    setDragState(null);
  }, []);

  useEffect(() => {
    if (dragState) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, handleMouseMove, handleMouseUp]);

  const handleTextChange = (id: string, newText: string) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, content: newText } : el));
  };

  return (
    <div 
      id="canvas-click-area"
      className="flex-1 bg-[#121212] overflow-auto flex items-center justify-center p-8 relative"
      onMouseDown={handleCanvasClick}
    >
      <div 
        id="canvas-workspace"
        ref={canvasRef}
        className="bg-white relative shadow-2xl overflow-hidden transition-all duration-300"
        style={{ width: canvasSize.width, height: canvasSize.height, flexShrink: 0 }}
      >
        {elements.map(el => (
          <div
            key={el.id}
            onMouseDown={(e) => handleMouseDown(e, el)}
            style={{
              position: 'absolute',
              left: el.x,
              top: el.y,
              width: el.width,
              height: el.height,
              transform: `rotate(${el.rotation}deg)`,
              zIndex: el.zIndex,
              cursor: 'move',
              border: selectedId === el.id ? '2px solid #3b82f6' : '1px solid transparent',
            }}
            className="group"
          >
            {/* Content */}
            {el.type === ElementType.IMAGE && (
              <img 
                src={el.content} 
                alt="element" 
                className="w-full h-full object-cover pointer-events-none select-none" 
              />
            )}
            {el.type === ElementType.TEXT && (
              <div 
                className="w-full h-full flex items-center justify-center p-2 text-black text-center leading-tight overflow-hidden"
                style={{ fontSize: '16px' }}
                contentEditable={selectedId === el.id}
                suppressContentEditableWarning
                onBlur={(e) => handleTextChange(el.id, e.currentTarget.innerText)}
              >
                {el.content}
              </div>
            )}

            {/* Controls (Only if selected) */}
            {selectedId === el.id && (
              <>
                 {/* Resize Handles */}
                 {['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'].map((h) => (
                   <div
                     key={h}
                     className={`absolute w-3 h-3 bg-white border border-blue-500 rounded-full z-10 ${
                       h.length === 2 ? 'cursor-' + h + '-resize' : 'cursor-' + h + '-resize'
                     }`}
                     style={{
                       top: h.includes('n') ? -4 : h.includes('s') ? '100%' : '50%',
                       left: h.includes('w') ? -4 : h.includes('e') ? '100%' : '50%',
                       transform: 'translate(-50%, -50%)',
                     }}
                     onMouseDown={(e) => handleMouseDown(e, el, h)}
                   />
                 ))}
                 
                 {/* Rotate Handle */}
                 <div
                    className="absolute -top-12 left-1/2 -translate-x-1/2 w-8 h-8 bg-white border border-gray-300 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-50 shadow-sm"
                    onMouseDown={(e) => handleMouseDown(e, el, 'rotate')}
                 >
                    <IconRotate className="w-4 h-4 text-gray-700" />
                 </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Canvas;