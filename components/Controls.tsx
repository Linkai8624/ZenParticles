import React from 'react';
import { ShapeType } from '../types';
import { Settings, Maximize, Loader2, Video, VideoOff } from 'lucide-react';

interface ControlsProps {
  currentShape: ShapeType;
  onShapeChange: (s: ShapeType) => void;
  color: string;
  onColorChange: (c: string) => void;
  isLoading: boolean;
  cameraActive: boolean;
  onToggleFullscreen: () => void;
  onToggleCamera: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  currentShape,
  onShapeChange,
  color,
  onColorChange,
  isLoading,
  cameraActive,
  onToggleFullscreen,
  onToggleCamera
}) => {
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-6">
      
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-white text-3xl font-bold tracking-tighter drop-shadow-lg">ZEN PARTICLES</h1>
          <p className="text-white/60 text-sm mt-1 max-w-xs">
            Use your hands to shape the reality. Pinch to disperse, spread hands to scale.
          </p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={onToggleCamera}
                className={`p-3 rounded-full backdrop-blur-md transition-colors ${cameraActive ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'}`}
                title="Toggle Camera"
            >
                {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : (cameraActive ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />)}
            </button>
            <button 
                onClick={onToggleFullscreen}
                className="p-3 bg-white/10 rounded-full backdrop-blur-md text-white hover:bg-white/20 transition-colors"
                title="Fullscreen"
            >
                <Maximize className="w-6 h-6" />
            </button>
        </div>
      </div>

      {/* Loading Indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-black/50 backdrop-blur-xl p-6 rounded-2xl flex flex-col items-center gap-4 border border-white/10">
            <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
            <span className="text-white font-medium">Initializing Vision AI...</span>
          </div>
        </div>
      )}

      {/* Bottom Controls */}
      <div className="pointer-events-auto self-center md:self-end flex flex-col gap-4 bg-black/40 backdrop-blur-xl p-4 rounded-2xl border border-white/10 min-w-[300px]">
        
        {/* Shape Selector */}
        <div className="flex flex-col gap-2">
            <label className="text-xs text-white/50 uppercase font-bold tracking-widest flex items-center gap-2">
                <Settings className="w-3 h-3" /> Model
            </label>
            <div className="grid grid-cols-3 gap-2">
                {Object.values(ShapeType).map((s) => (
                    <button
                        key={s}
                        onClick={() => onShapeChange(s)}
                        className={`text-xs py-2 px-1 rounded-lg transition-all border ${
                            currentShape === s 
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.3)]' 
                            : 'bg-white/5 border-transparent text-white/70 hover:bg-white/10'
                        }`}
                    >
                        {s}
                    </button>
                ))}
            </div>
        </div>

        {/* Color Picker */}
        <div className="flex flex-col gap-2 mt-2">
             <label className="text-xs text-white/50 uppercase font-bold tracking-widest">
                Particle Color
            </label>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {['#06b6d4', '#ec4899', '#a855f7', '#f59e0b', '#84cc16', '#ffffff'].map((c) => (
                    <button
                        key={c}
                        onClick={() => onColorChange(c)}
                        className={`w-8 h-8 rounded-full border-2 shadow-lg transition-transform hover:scale-110 ${color === c ? 'border-white scale-110' : 'border-transparent'}`}
                        style={{ backgroundColor: c, boxShadow: `0 0 10px ${c}40` }}
                    />
                ))}
                <input 
                    type="color" 
                    value={color}
                    onChange={(e) => onColorChange(e.target.value)}
                    className="w-8 h-8 rounded-full overflow-hidden border-0 p-0 opacity-0 absolute"
                    id="color-input"
                />
                 <label htmlFor="color-input" className="w-8 h-8 rounded-full border-2 border-white/20 flex items-center justify-center cursor-pointer hover:bg-white/10 text-white/50 text-xs">
                    +
                </label>
            </div>
        </div>

        {/* Instructions */}
        <div className="mt-2 pt-4 border-t border-white/10 text-[10px] text-white/40 flex justify-between">
            <span>Left Hand: Form</span>
            <span>Right Hand: Scale</span>
        </div>
      </div>
    </div>
  );
};
