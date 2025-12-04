export enum ElementType {
  IMAGE = 'IMAGE',
  TEXT = 'TEXT',
}

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  content: string; // URL for image, text content for text
  opacity: number;
  // Specific style props can be added here
  color?: string;
  fontSize?: number;
  fontFamily?: string;
}

export interface Asset {
  id: string;
  url: string;
  type: 'upload' | 'ai';
  prompt?: string;
}

export interface DragState {
  isDragging: boolean;
  isResizing: boolean;
  isRotating: boolean;
  startX: number;
  startY: number;
  startLeft: number;
  startTop: number;
  startWidth: number;
  startHeight: number;
  startRotation: number;
  handle?: string; // n, s, e, w, ne, nw, se, sw, rotate
}
