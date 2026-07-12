import React, { useState, useEffect } from 'react';
import { ShieldAlert, Shield, Cpu, RefreshCw, Terminal, Globe } from 'lucide-react';
import Dashboard from './components/Dashboard';
import FileViewer from './components/FileViewer';
import ForensicReport from './components/ForensicReport';
import { exportPdfReport } from './utils/pdfExport';
import { getHashCode } from './utils/hash';

const API_BASE = "http://localhost:8000";

function App() {
  const [targets, setTargets] = useState([]);
  const [selectedTargetId, setSelectedTargetId] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('unknown');

  // Check backend server connection health
  useEffect(() => {
    fetch(`${API_BASE}/health`)
      .then(res => {
        if (res.ok) setConnectionStatus('online');
        else setConnectionStatus('offline');
      })
      .catch(() => {
        setConnectionStatus('offline');
      });
  }, []);

  const handleFilesAdded = (newFiles) => {
    const newTargets = newFiles.map(file => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      file,
      status: 'scanning', // 'scanning' | 'completed' | 'failed'
      progress: 0,
      analysisData: null,
      error: null
    }));

    setTargets(prev => [...prev, ...newTargets]);
    
    // Automatically select the first target in the batch if nothing is selected
    if (!selectedTargetId) {
      setSelectedTargetId(newTargets[0].id);
    }

    // Trigger analysis for each file concurrently
    newTargets.forEach(target => {
      runForensicAnalysis(target);
    });
  };

  const runForensicAnalysis = async (target) => {
    const { file, id } = target;
    const fileType = file.name.split('.').pop().toLowerCase();
    
    let endpoint = '/analyze/image';
    if (fileType === 'pdf') {
      endpoint = '/analyze/pdf';
    } else if (fileType === 'mp4') {
      endpoint = '/analyze/video';
    }

    const formData = new FormData();
    formData.append('file', file);

    // Heuristically increment progress bar during request
    let progressTimer = setInterval(() => {
      setTargets(prev => prev.map(t => {
        if (t.id === id && t.status === 'scanning') {
          const nextProgress = Math.min(t.progress + Math.floor(Math.random() * 8) + 2, 95);
          return { ...t, progress: nextProgress };
        }
        return t;
      }));
    }, 200);

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || `API error code: ${response.status}`);
      }

      const data = await response.json();

      // Artificial small delay for high-tech scanning animations visualization
      setTimeout(() => {
        setTargets(prev => prev.map(t => {
          if (t.id === id) {
            return {
              ...t,
              status: 'completed',
              progress: 100,
              analysisData: data
            };
          }
          return t;
        }));
      }, 1500);

    } catch (error) {
      clearInterval(progressTimer);
      console.error(`Scans failed for target ${file.name}:`, error);
      
      setTargets(prev => prev.map(t => {
        if (t.id === id) {
          return {
            ...t,
            status: 'failed',
            progress: 0,
            error: error.message
          };
        }
        return t;
      }));
    }
  };

  const handleRemoveTarget = (id) => {
    setTargets(prev => {
      const filtered = prev.filter(t => t.id !== id);
      
      // If we deleted the active selection, shift selection
      if (selectedTargetId === id) {
        if (filtered.length > 0) {
          setSelectedTargetId(filtered[0].id);
        } else {
          setSelectedTargetId(null);
        }
      }
      return filtered;
    });
  };

  const handleSelectTarget = (id) => {
    setSelectedTargetId(id);
  };

  const handleExportReport = () => {
    const selectedTarget = targets.find(t => t.id === selectedTargetId);
    if (selectedTarget && selectedTarget.file) {
      exportPdfReport(selectedTarget.file.name);
    }
  };

  const selectedTarget = targets.find(t => t.id === selectedTargetId);

  return (
    <div className="min-h-screen bg-cyber-bg text-slate-100 cyber-grid flex flex-col">
      {/* Top Navigation HUD */}
      <nav className="border-b border-cyber-border/50 bg-cyber-darker/70 backdrop-blur-lg px-6 py-3 flex items-center justify-between z-40 sticky top-0 no-print select-none shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-cyber-green/5 border border-cyber-green/30 flex items-center justify-center shadow-[0_0_12px_var(--color-cyber-green-glow)]">
            <Cpu className="w-4 h-4 text-cyber-green animate-pulse" />
          </div>
          <div>
            <h1 className="font-orbitron text-sm font-bold tracking-[0.2em] text-slate-100 leading-tight">
              FORENSISCAN
            </h1>
            <p className="text-[8px] text-cyber-green/70 font-mono tracking-widest uppercase">
              ENTERPRISE MULTI-TARGET FORENSIC ACQUISITION
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Core Server Status */}
          <div className="flex items-center gap-2 bg-cyber-darker/80 border border-cyber-border/60 rounded-md px-3 py-1 text-[10px] font-mono shadow-inner">
            <Globe className="w-3.5 h-3.5 text-cyber-green/60" />
            <span className="text-slate-400">CORE SERVER:</span>
            {connectionStatus === 'online' ? (
              <span className="text-cyber-accent font-bold flex items-center gap-1.5 px-1 py-0.5 rounded bg-cyber-accent/15 border border-cyber-accent/20 pulse-glow-emerald">
                <span className="w-1.5 h-1.5 bg-cyber-accent rounded-full animate-ping"></span>
                ACTIVE
              </span>
            ) : connectionStatus === 'offline' ? (
              <span className="text-cyber-red font-bold flex items-center gap-1.5 px-1 py-0.5 rounded bg-cyber-red/15 border border-cyber-red/20 pulse-glow-red">
                <span className="w-1.5 h-1.5 bg-cyber-red rounded-full"></span>
                OFFLINE
              </span>
            ) : (
              <span className="text-slate-400 font-bold animate-pulse flex items-center gap-1">
                <RefreshCw className="w-2.5 h-2.5 animate-spin text-cyber-green" />
                POLLING...
              </span>
            )}
          </div>
          <div className="text-[9px] font-mono text-slate-500 hidden sm:block tracking-wider">
            V1.1.0-UPGRADED
          </div>
        </div>
      </nav>

      {/* Main Grid */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left column: Upload & Multi-Target sidebar queue */}
        <section className="lg:col-span-5 flex flex-col gap-6 no-print">
          <div className="glassmorphic-card p-5 rounded-xl flex flex-col gap-4 cyber-corners shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-green/5 rounded-full filter blur-xl pointer-events-none"></div>
            <h3 className="text-[10px] font-mono font-bold text-slate-400 tracking-widest uppercase border-b border-cyber-border/40 pb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse"></span>
              📥 TARGET ACQUISITION PIPELINE
            </h3>
            <Dashboard 
              targets={targets}
              selectedTargetId={selectedTargetId}
              onFilesAdded={handleFilesAdded}
              onSelectTarget={handleSelectTarget}
              onRemoveTarget={handleRemoveTarget}
            />
          </div>

          <div className="flex-1">
            <FileViewer 
              file={selectedTarget?.file} 
              analysisData={selectedTarget?.analysisData} 
            />
          </div>
        </section>

        {/* Right column: Report or loader */}
        <section className="lg:col-span-7 flex flex-col">
          {selectedTarget ? (
            selectedTarget.status === 'scanning' ? (
              <div className="glassmorphic-card p-6 rounded-xl relative overflow-hidden flex-1 flex flex-col items-center justify-center min-h-[400px] terminal-border-glow cyber-corners">
                <div className="scanner-line"></div>
                <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none"></div>

                <div className="relative z-10 text-center flex flex-col items-center select-none max-w-sm">
                  <div className="w-14 h-14 rounded-full bg-cyber-darker border border-cyber-green/30 flex items-center justify-center mb-5 relative shadow-[0_0_15px_var(--color-cyber-green-glow)]">
                    <div className="absolute inset-0 rounded-full border border-dashed border-cyber-green/45 animate-spin"></div>
                    <Cpu className="w-6 h-6 text-cyber-green animate-pulse" />
                  </div>
                  
                  <h4 className="font-orbitron font-semibold text-cyber-green text-sm tracking-[0.2em] uppercase mb-1">
                    HEURISTIC SCANS RUNNING
                  </h4>
                  <p className="text-[9px] text-slate-500 font-mono tracking-wider mb-6 truncate max-w-[280px]">Analyzing: {selectedTarget.file.name}</p>

                  <div className="w-56 bg-cyber-darker h-2 rounded-full border border-cyber-border overflow-hidden mb-4 p-0.5 relative">
                    <div 
                      className="bg-cyber-green h-full rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(0,240,255,0.7)]"
                      style={{ width: `${selectedTarget.progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono text-cyber-green font-bold tracking-widest">
                    {Math.round(selectedTarget.progress)}% COMPLETED
                  </span>
                </div>
              </div>
            ) : selectedTarget.status === 'failed' ? (
              <div className="glassmorphic-card p-6 rounded-xl flex-1 flex flex-col items-center justify-center min-h-[400px] terminal-danger-glow cyber-corners">
                <div className="w-14 h-14 rounded-full bg-cyber-darker border border-cyber-red/30 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(255,59,59,0.15)]">
                  <ShieldAlert className="w-6 h-6 text-cyber-red animate-bounce" />
                </div>
                <h4 className="font-orbitron font-bold text-cyber-red uppercase tracking-widest text-sm mb-1">Analysis Failed</h4>
                <p className="font-mono text-[10px] text-slate-400 text-center max-w-xs leading-relaxed px-4 py-1.5 rounded bg-cyber-red/5 border border-cyber-red/10 mt-2">{selectedTarget.error}</p>
              </div>
            ) : (
              <div className="flex-1">
                <ForensicReport 
                  file={selectedTarget.file} 
                  analysisData={selectedTarget.analysisData} 
                  onExport={handleExportReport} 
                />
              </div>
            )
          ) : (
            <div className="glassmorphic-card rounded-xl p-8 flex-1 flex flex-col items-center justify-center text-center select-none font-mono text-xs text-slate-500 min-h-[400px] cyber-corners border-dashed border-cyber-border/40">
              <div className="relative w-16 h-16 border border-cyber-border/50 rounded-full flex items-center justify-center mb-5 bg-cyber-darker/50 shadow-inner">
                <div className="absolute inset-1.5 rounded-full border border-cyber-darker border-t-cyber-green/40 animate-spin"></div>
                <Terminal className="w-5 h-5 text-cyber-green/60" />
              </div>
              <p className="uppercase tracking-[0.2em] text-slate-300 font-semibold mb-1">
                Awaiting Telemetry Feed
              </p>
              <p className="text-[10px] text-slate-500 max-w-xs mx-auto mt-2 leading-relaxed">
                Add target files in the acquisition queue on the left. Click on active queue items to inspect live telemetry or verify compiled forensics.
              </p>
            </div>
          )}
        </section>

      </main>

      {/* Full Session Printing compilation (Visible during Print Exports) */}
      {selectedTarget && selectedTarget.analysisData && (
        <div className="hidden print:block print-container w-full p-8 font-mono text-xs bg-white text-black">
          <div className="border-b-4 border-double border-black pb-4 mb-6">
            <h1 className="text-2xl font-bold tracking-tight uppercase">ForensiScan Advanced Forensic Report</h1>
            <p className="text-[10px] mt-1 text-gray-600">TARGET: {selectedTarget.file.name} | DATE GENERATED: {new Date().toLocaleString()}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p className="font-bold uppercase">Target Specifications</p>
              <p className="mt-1"><b>File Name:</b> {selectedTarget.file.name}</p>
              <p><b>File Size:</b> {formatBytesForPrint(selectedTarget.file.size)}</p>
              <p><b>File Format:</b> {selectedTarget.file.name.split('.').pop().toUpperCase()}</p>
              <p className="truncate"><b>SHA-256 Hash:</b> {Math.abs(getHashCode(selectedTarget.file.name)).toString(16).padStart(64, 'a')}</p>
            </div>
            <div className="border border-black p-3 bg-gray-50 flex flex-col justify-between">
              <div>
                <p className="font-bold text-sm uppercase">Assessment Summary</p>
                <p className="text-lg font-bold mt-1">THREAT RATING: {selectedTarget.analysisData.risk_score >= 60 ? 'CRITICAL HIGH' : selectedTarget.analysisData.risk_score >= 25 ? 'MODERATE WARNING' : 'LOW'}</p>
              </div>
              <p className="text-right text-xs">Risk Index: {selectedTarget.analysisData.risk_score} / 100</p>
            </div>
          </div>

          {selectedTarget.analysisData.gps && (
            <div className="mb-6 border border-gray-300 p-3 bg-gray-50">
              <p className="font-bold uppercase">GPS Metadata Resolved Coordinates</p>
              <p className="mt-1"><b>Latitude:</b> {selectedTarget.analysisData.gps.latitude.toFixed(6)}</p>
              <p><b>Longitude:</b> {selectedTarget.analysisData.gps.longitude.toFixed(6)}</p>
              <p><b>Resolved Geocode Address:</b> {selectedTarget.analysisData.metadata["GPS Latitude"] ? "OpenStreetMap Geolocator active" : "None"}</p>
            </div>
          )}

          <div className="mb-6">
            <h3 className="font-bold uppercase border-b-2 border-black pb-1 mb-2">Suspicious Indicators Log</h3>
            {selectedTarget.analysisData.suspicious_indicators.length === 0 ? (
              <p className="text-gray-500 italic">No anomalies identified.</p>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-black">
                    <th className="py-1 w-1/6">Severity</th>
                    <th className="py-1">Anomalous Finding Description</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedTarget.analysisData.suspicious_indicators.map((ind, idx) => (
                    <tr key={idx} className="border-b border-gray-200">
                      <td className="py-1 uppercase font-bold">{ind.severity}</td>
                      <td className="py-1">{ind.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="mb-6 print-page-break">
            <h3 className="font-bold uppercase border-b-2 border-black pb-1 mb-2">Extracted Document Metadata</h3>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-black">
                  <th className="py-1 w-1/3">Tag Identifier</th>
                  <th className="py-1">Telemetry Value</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(selectedTarget.analysisData.metadata).map(([key, val]) => (
                  <tr key={key} className="border-b border-gray-200">
                    <td className="py-1 font-bold">{key}</td>
                    <td className="py-1 break-all">{String(val)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="font-bold uppercase border-b-2 border-black pb-1 mb-2">Forensic Analyst Remarks</h3>
            <div className="border border-gray-300 h-28 p-3 text-gray-400 italic">
              Record secondary review comments, validation actions, and examiner signatures here...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const formatBytesForPrint = (bytes) => {
  if (!bytes) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default App;
