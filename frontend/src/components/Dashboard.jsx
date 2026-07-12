import React, { useState } from 'react';
import { Upload, ShieldCheck, ShieldAlert, Cpu, Terminal, X, File } from 'lucide-react';

const Dashboard = ({ targets = [], selectedTargetId, onFilesAdded, onSelectTarget, onRemoveTarget }) => {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcess(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcess(Array.from(e.target.files));
    }
  };

  const validateAndProcess = (fileList) => {
    const validExtensions = ['jpg', 'jpeg', 'png', 'mp4', 'pdf', 'svg'];
    const filteredFiles = fileList.filter(selectedFile => {
      const fileExt = selectedFile.name.split('.').pop().toLowerCase();
      return validExtensions.includes(fileExt);
    });

    if (filteredFiles.length > 0) {
      onFilesAdded(filteredFiles);
    } else {
      alert("Invalid format. Please select JPG, PNG, MP4, PDF, or SVG files.");
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="flex flex-col gap-4 font-mono text-xs">
      {/* Upload zone (always visible, smaller if we have queue files) */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative border border-dashed rounded-lg p-5 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer overflow-hidden group select-none ${
          isDragActive 
            ? 'border-cyber-green bg-cyber-green/5 shadow-[0_0_15px_var(--color-cyber-green-glow)]' 
            : 'border-cyber-border bg-cyber-darker/35 hover:border-cyber-green/45 hover:bg-cyber-darker/60'
        }`}
      >
        {/* Radar scan grid background */}
        <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none"></div>

        {/* Rotating Sonar Radar Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.07] pointer-events-none">
          <div className="w-24 h-24 rounded-full border border-cyber-green"></div>
          <div className="w-40 h-40 rounded-full border border-dashed border-cyber-green animate-spin" style={{ animationDuration: '20s' }}></div>
          <div className="w-56 h-56 rounded-full border border-cyber-green/30"></div>
          <div className="absolute w-[120px] h-[120px] top-1/2 left-1/2 -translate-x-full -translate-y-full overflow-hidden origin-bottom-right radar-sweep-line">
            <div className="w-full h-full bg-gradient-to-br from-cyber-green/40 to-transparent rounded-tl-full"></div>
          </div>
        </div>

        <div className="relative z-10 text-center flex flex-col items-center">
          <Upload className="w-5 h-5 text-slate-500 group-hover:text-cyber-green group-hover:scale-110 transition-all duration-300 mb-1.5" />
          <h4 className="font-orbitron font-semibold text-slate-300 text-xs tracking-[0.15em] uppercase mb-1">
            BATCH TARGET ACQUISITION
          </h4>
          <p className="text-slate-500 text-[10px] mb-2.5 tracking-wide">
            Drop files or <span className="text-cyber-green underline font-bold">browse</span> (.JPG, .PNG, .MP4, .PDF, .SVG)
          </p>
          <input 
            type="file" 
            onChange={handleFileInput} 
            accept=".jpg,.jpeg,.png,.mp4,.pdf,.svg" 
            multiple 
            className="hidden" 
            id="batch-file-input"
          />
          <label htmlFor="batch-file-input" className="absolute inset-0 cursor-pointer"></label>
        </div>
      </div>

      {/* Target scanning queue list */}
      {targets.length > 0 && (
        <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
          <span className="text-[9px] text-slate-500 font-bold block mb-1 tracking-wider uppercase">ACQUISITION QUEUE ({targets.length})</span>
          
          {targets.map((target) => {
            const isSelected = target.id === selectedTargetId;
            const fileType = target.file.name.split('.').pop().toUpperCase();
            
            // Format Risk states
            let riskBadge = null;
            if (target.status === 'completed' && target.analysisData) {
              const score = target.analysisData.risk_score;
              if (score >= 60) {
                riskBadge = <span className="px-2 py-0.5 rounded bg-cyber-red/10 border border-cyber-red/30 text-cyber-red font-bold text-[8px] tracking-widest pulse-glow-red">CRIT</span>;
              } else if (score >= 25) {
                riskBadge = <span className="px-2 py-0.5 rounded bg-cyber-amber/10 border border-cyber-amber/30 text-cyber-amber font-bold text-[8px] tracking-widest pulse-glow-amber">WARN</span>;
              } else {
                riskBadge = <span className="px-2 py-0.5 rounded bg-cyber-accent/10 border border-cyber-accent/30 text-cyber-accent font-bold text-[8px] tracking-widest pulse-glow-emerald">SAFE</span>;
              }
            } else if (target.status === 'scanning') {
              riskBadge = <Cpu className="w-3.5 h-3.5 text-cyber-green animate-spin" />;
            } else if (target.status === 'failed') {
              riskBadge = <span className="px-1.5 py-0.5 rounded bg-cyber-red/10 border border-cyber-red/20 text-cyber-red font-bold text-[8px]">ERR</span>;
            }

            return (
              <div 
                key={target.id}
                onClick={() => onSelectTarget(target.id)}
                className={`border rounded-lg p-2.5 flex items-center justify-between gap-3 cursor-pointer transition-all duration-300 ${
                  isSelected 
                    ? 'bg-cyber-slate/50 border-cyber-green/50 shadow-[0_0_12px_rgba(0,240,255,0.12)]' 
                    : 'bg-cyber-darker/40 border-cyber-border/40 hover:bg-cyber-slate/20 hover:border-cyber-border/70'
                }`}
              >
                <div className="flex items-center gap-2 overflow-hidden flex-1">
                  <div className="shrink-0 w-8 h-8 rounded bg-cyber-darker border border-cyber-border/80 flex items-center justify-center font-bold text-[8px] text-cyber-green/80 shadow-inner">
                    {fileType}
                  </div>
                  
                  <div className="overflow-hidden flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="font-semibold text-slate-200 truncate pr-2 text-xs">{target.file.name}</p>
                    </div>
                    <div className="flex flex-col gap-0.5 text-[9px] text-slate-500 mt-1">
                      <div className="flex items-center justify-between">
                        <span>{formatBytes(target.file.size)}</span>
                        {target.status === 'scanning' && (
                          <span className="text-cyber-green font-bold animate-pulse">Analyzing ({target.progress}%)</span>
                        )}
                      </div>
                      {target.status === 'scanning' && (
                        <div className="w-full bg-cyber-darker h-0.5 rounded-full overflow-hidden mt-0.5">
                          <div className="bg-cyber-green h-full rounded-full transition-all duration-300" style={{ width: `${target.progress}%` }}></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {riskBadge}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveTarget(target.id);
                    }}
                    className="p-1 hover:bg-cyber-darker rounded text-slate-500 hover:text-cyber-red transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
