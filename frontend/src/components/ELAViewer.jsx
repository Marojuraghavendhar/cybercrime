import React, { useState } from 'react';
import { Columns, HelpCircle } from 'lucide-react';

const ELAViewer = ({ originalUrl, elaBase64 }) => {
  const [sliderPosition, setSliderPosition] = useState(50); // percentage 0-100
  const [viewMode, setViewMode] = useState('slider'); // 'slider' | 'side-by-side'

  const elaUrl = elaBase64 ? `data:image/png;base64,${elaBase64}` : null;

  if (!elaUrl) {
    return (
      <div className="bg-cyber-darker/60 border border-cyber-border/50 rounded-lg p-6 text-center text-slate-400">
        <HelpCircle className="w-10 h-10 text-slate-600 mx-auto mb-2" />
        No ELA analysis available.
      </div>
    );
  }

  return (
    <div className="bg-cyber-darker/50 border border-cyber-border/40 rounded-lg p-4 flex flex-col h-full shadow-inner">
      <div className="flex items-center justify-between border-b border-cyber-border/40 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-slate-400 tracking-wider">🔬 ERROR LEVEL ANALYSIS (ELA) COMPARER</span>
        </div>
        <div className="flex bg-cyber-darker p-1 rounded-lg border border-cyber-border/60">
          <button
            onClick={() => setViewMode('slider')}
            className={`px-3 py-1 rounded text-xs transition-colors ${
              viewMode === 'slider'
                ? 'bg-cyber-green text-cyber-darker font-bold shadow-[0_0_8px_var(--color-cyber-green-glow)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            SLIDER COMPARER
          </button>
          <button
            onClick={() => setViewMode('side-by-side')}
            className={`px-3 py-1 rounded text-xs transition-colors ${
              viewMode === 'side-by-side'
                ? 'bg-cyber-green text-cyber-darker font-bold shadow-[0_0_8px_var(--color-cyber-green-glow)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            SIDE-BY-SIDE
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        {viewMode === 'slider' ? (
          <div className="relative select-none w-full max-w-[500px] aspect-video rounded-lg overflow-hidden border border-cyber-border/60 bg-cyber-darker flex items-center justify-center shadow-inner">
            {/* Original Image (Base layer) */}
            <img
              src={originalUrl}
              alt="Original"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
            
            {/* Label Original */}
            <span className="absolute bottom-3 left-3 bg-cyber-darker/80 px-2 py-0.5 rounded text-[9px] font-mono border border-cyber-border/60 text-slate-300 z-20">
              ORIGINAL
            </span>

            {/* ELA Image (Overlay Layer, clipped by slider width) */}
            <div 
              className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-10"
              style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
            >
              <img
                src={elaUrl}
                alt="Error Level Analysis"
                className="absolute inset-0 w-full h-full object-contain"
              />
              {/* Label ELA */}
              <span className="absolute bottom-3 right-3 bg-cyber-green/10 border border-cyber-green/35 text-cyber-green px-2 py-0.5 rounded text-[9px] font-mono z-20 shadow-[0_0_8px_var(--color-cyber-green-glow)]">
                ELA FORENSIC SCAN
              </span>
            </div>

            {/* Draggable vertical bar representing the split */}
            <div 
              className="absolute top-0 bottom-0 w-0.5 bg-cyber-green shadow-[0_0_10px_var(--color-cyber-green-glow)] pointer-events-none z-20"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 bg-slate-900 rounded-full border border-cyber-green flex items-center justify-center cursor-ew-resize shadow-md shadow-cyber-darker">
                <Columns className="w-3 h-3 text-cyber-green rotate-90" />
              </div>
            </div>

            {/* Transparent Slider Input overlaid for drag interactions */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            <div className="flex flex-col items-center">
              <div className="w-full aspect-video rounded-lg overflow-hidden border border-cyber-border/60 bg-cyber-darker flex items-center justify-center relative shadow-inner">
                <img src={originalUrl} alt="Original" className="max-h-full max-w-full object-contain" />
                <span className="absolute bottom-2 left-2 bg-cyber-darker/80 px-2 py-0.5 rounded text-[9px] font-mono border border-cyber-border/60 text-slate-300">
                  ORIGINAL
                </span>
              </div>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-full aspect-video rounded-lg overflow-hidden border border-cyber-border/60 bg-cyber-darker flex items-center justify-center relative shadow-inner">
                <img src={elaUrl} alt="ELA" className="max-h-full max-w-full object-contain" />
                <span className="absolute bottom-2 right-2 bg-cyber-green/10 border border-cyber-green/35 text-cyber-green px-2 py-0.5 rounded text-[9px] font-mono shadow-[0_0_8px_var(--color-cyber-green-glow)]">
                  ELA COMPRESSION DIF
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 p-3 bg-cyber-darker rounded border border-cyber-border text-[10px] text-slate-400 leading-relaxed font-mono">
        <span className="font-semibold text-cyber-green">How ELA works:</span> Digital manipulation modifies pixels and alters local compression integrity. ELA resaves the image at a known quality level (95%) and compares it to the original.
        <br />
        <span className="text-cyber-amber">What to look for:</span> Spliced or tampered elements will display higher difference rates (brighter glow or distinct color maps) than untouched areas, which typically show uniform noise levels.
      </div>
    </div>
  );
};

export default ELAViewer;
