import React from 'react';
import { FileText, Image as ImageIcon, Video, HelpCircle, ShieldAlert, BookOpen } from 'lucide-react';
import LeafletMap from './LeafletMap';
import VideoInspector from './VideoInspector';

const FileViewer = ({ file, analysisData }) => {
  if (!file) {
    return (
      <div className="glassmorphic-card border border-cyber-border/40 rounded-xl p-8 flex flex-col items-center justify-center min-h-[350px] text-slate-500 font-mono text-xs select-none shadow-2xl cyber-corners">
        <HelpCircle className="w-12 h-12 text-cyber-green/40 mb-3 animate-pulse" />
        <span className="text-slate-300 font-bold tracking-widest uppercase">WAITING FOR TARGET TELEMETRY...</span>
        <span className="text-[9px] text-slate-500 mt-2 tracking-wider">UPLOAD EVIDENCE FILES TO INITIATE SCAN</span>
      </div>
    );
  }

  const fileType = file.name.split('.').pop().toLowerCase();
  const fileUrl = URL.createObjectURL(file);

  return (
    <div className="glassmorphic-card border border-cyber-border/45 rounded-xl p-4 flex flex-col h-full gap-4 relative shadow-2xl cyber-corners">
      {/* HUD styling corners */}
      <div className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-cyber-green/45 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-cyber-green/45 pointer-events-none"></div>

      <div className="flex items-center justify-between border-b border-cyber-border/40 pb-2">
        <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-ping"></span>
          🔍 EVIDENCE TARGET PREVIEW
        </span>
        <span className="text-[9px] font-mono text-cyber-green bg-cyber-green/10 border border-cyber-green/35 px-2.5 py-0.5 rounded shadow-[0_0_8px_rgba(0,240,255,0.1)]">
          {fileType.toUpperCase()} CONTEXT
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        {/* IMAGE PREVIEW */}
        {(fileType === 'jpg' || fileType === 'jpeg' || fileType === 'png') && (
          <div className="space-y-4 flex flex-col h-full justify-between">
            <div className="aspect-video w-full max-h-[300px] rounded-lg overflow-hidden border border-cyber-border/40 bg-cyber-darker flex items-center justify-center relative shadow-inner">
              <img
                src={fileUrl}
                alt="Forensic Target Preview"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            {/* GPS Map integration if GPS coordinates are found */}
            {analysisData?.gps ? (
              <div className="mt-2 flex-1">
                <LeafletMap 
                  latitude={analysisData.gps.latitude} 
                  longitude={analysisData.gps.longitude} 
                />
              </div>
            ) : (
              <div className="bg-cyber-darker/50 border border-cyber-border/30 rounded-lg p-3.5 text-center text-[10px] text-slate-500 font-mono flex items-center justify-center gap-2 shadow-inner">
                <ShieldAlert className="w-4 h-4 text-slate-600 shrink-0" />
                No embedded EXIF GPS coordinates detected. Map skipped.
              </div>
            )}
          </div>
        )}

        {/* VIDEO PREVIEW */}
        {fileType === 'mp4' && (
          <div className="w-full h-full">
            <VideoInspector 
              videoUrl={fileUrl} 
              bitrateData={analysisData?.bitrate_anomaly || {}} 
            />
          </div>
        )}

        {/* PDF PREVIEW */}
        {fileType === 'pdf' && (
          <div className="space-y-4 flex flex-col justify-between h-full font-mono text-xs text-slate-300">
            {/* Visual Document HUD */}
            <div className="aspect-video w-full rounded-lg border border-cyber-border/40 bg-cyber-darker flex flex-col items-center justify-center p-6 relative shadow-inner">
              <div className="absolute inset-0 cyber-grid opacity-15 pointer-events-none"></div>
              <BookOpen className="w-12 h-12 text-cyber-green mb-3 drop-shadow-[0_0_12px_rgba(0,240,255,0.3)] animate-pulse" />
              <h4 className="font-bold text-slate-200 text-xs text-center truncate w-full px-4 tracking-wider">{file.name}</h4>
              <p className="text-slate-500 text-[9px] mt-1.5 uppercase tracking-widest font-semibold">PORTABLE DOCUMENT FORMAT</p>
              
              {analysisData?.metadata?.Pages && (
                <div className="absolute bottom-3 right-3 bg-cyber-slate border border-cyber-border/60 px-2 py-0.5 rounded text-[9px] text-slate-400">
                  PAGES: <span className="text-cyber-green font-bold">{analysisData.metadata.Pages}</span>
                </div>
              )}
            </div>

            {/* Quick Text Preview Area (extracted from strings analysis) */}
            <div className="bg-cyber-darker/50 border border-cyber-border/40 rounded-lg p-3.5 flex-1 flex flex-col shadow-inner">
              <span className="text-[9px] text-slate-400 font-mono block mb-2 uppercase border-b border-cyber-border/40 pb-1.5 font-bold tracking-wider">
                📜 Extracted Structured Text Snippets (Forensic Scan)
              </span>
              
              <div className="flex-1 max-h-[160px] overflow-y-auto space-y-1.5 pr-1 leading-normal">
                {analysisData?.strings && analysisData.strings.length > 0 ? (
                  analysisData.strings.slice(0, 8).map((str, idx) => (
                    <p key={idx} className="text-slate-300 bg-cyber-darker/80 p-2 rounded border border-cyber-border/40 text-[10px] truncate hover:border-cyber-green/30 transition-colors cursor-default" title={str}>
                      <span className="text-cyber-green/50 mr-2 font-bold">&gt;</span>{str}
                    </p>
                  ))
                ) : (
                  <div className="text-slate-600 text-center py-6 text-[10px] italic">
                    No text snippet logs available.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileViewer;
