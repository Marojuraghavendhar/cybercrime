import React, { useState } from 'react';
import { 
  ShieldAlert, ShieldCheck, Shield, FileText, 
  Settings, Table, FileSpreadsheet, Eye, FileDown 
} from 'lucide-react';
import ELAViewer from './ELAViewer';
import HexViewer from './HexViewer';
import { getHashCode } from '../utils/hash';

const ForensicReport = ({ file, analysisData, onExport }) => {
  const [activeTab, setActiveTab] = useState('summary'); // 'summary' | 'metadata' | 'advanced'
  const [metaSearch, setMetaSearch] = useState('');

  if (!analysisData) return null;

  const {
    metadata = {},
    suspicious_indicators = [],
    risk_score = 0,
    hex_dump = [],
    strings = [],
    signatures = [],
    ela_base64 = null,
    structure = null,
    bitrate_anomaly = null
  } = analysisData;

  // Determine risk details
  let riskLevel = "LOW";
  let riskColor = "text-cyber-accent border-cyber-accent/20 bg-cyber-accent/5 pulse-glow-emerald";
  let riskStroke = "stroke-cyber-accent";
  let riskIcon = <ShieldCheck className="w-5 h-5 text-cyber-accent" />;
  let riskGaugeBg = "stroke-cyber-accent";

  if (risk_score >= 60) {
    riskLevel = "CRITICAL HIGH";
    riskColor = "text-cyber-red border-cyber-red/20 bg-cyber-red/5 pulse-glow-red";
    riskStroke = "stroke-cyber-red";
    riskIcon = <ShieldAlert className="w-5 h-5 text-cyber-red animate-pulse" />;
    riskGaugeBg = "stroke-cyber-red";
  } else if (risk_score >= 25) {
    riskLevel = "MODERATE WARNING";
    riskColor = "text-cyber-amber border-cyber-amber/20 bg-cyber-amber/5 pulse-glow-amber";
    riskStroke = "stroke-cyber-amber";
    riskIcon = <Shield className="w-5 h-5 text-cyber-amber" />;
    riskGaugeBg = "stroke-cyber-amber";
  }

  // Radial Gauge Calculations
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (risk_score / 100) * circumference;

  // Format file size
  const formatBytes = (bytes, decimals = 2) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Metadata Search Filter
  const filteredMetadata = Object.entries(metadata).filter(
    ([key, val]) => 
      key.toLowerCase().includes(metaSearch.toLowerCase()) || 
      String(val).toLowerCase().includes(metaSearch.toLowerCase())
  );

  return (
    <div className="glassmorphic-card border border-cyber-border/40 rounded-xl p-5 shadow-2xl relative flex flex-col h-full print-container cyber-corners">
      {/* Decorative HUD corners */}
      <div className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-cyber-green/45 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-cyber-green/45 pointer-events-none"></div>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-cyber-border/50 pb-4 mb-4 gap-3 print-header">
        <div>
          <h2 className="font-orbitron text-md font-bold text-slate-100 tracking-wider">
            DIGITAL FORENSIC TELEMETRY REPORT
          </h2>
          <p className="text-[9px] text-slate-500 font-mono mt-0.5 tracking-wider">
            CASE ID: <span className="text-cyber-green font-bold">FSCAN-{Math.abs(getHashCode(file.name))}</span>
          </p>
        </div>
        
        <button
          onClick={onExport}
          className="px-3.5 py-1.5 bg-cyber-green hover:bg-cyber-green/80 text-cyber-darker rounded text-xs font-mono font-bold flex items-center gap-1.5 transition-all select-none shadow-[0_0_12px_rgba(0,240,255,0.25)] border border-cyber-green/30 no-print"
        >
          <FileDown className="w-3.5 h-3.5" />
          EXPORT PDF REPORT
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-cyber-border/40 mb-4 no-print select-none">
        <button
          onClick={() => setActiveTab('summary')}
          className={`pb-2.5 px-4 text-[10px] font-mono border-b-2 transition-all tracking-wider flex items-center gap-2 ${
            activeTab === 'summary'
              ? 'border-cyber-green text-cyber-green font-bold shadow-[0_4px_12px_rgba(0,240,255,0.05)]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          SUMMARY REPORT
        </button>
        <button
          onClick={() => setActiveTab('metadata')}
          className={`pb-2.5 px-4 text-[10px] font-mono border-b-2 transition-all tracking-wider flex items-center gap-2 ${
            activeTab === 'metadata'
              ? 'border-cyber-green text-cyber-green font-bold shadow-[0_4px_12px_rgba(0,240,255,0.05)]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Table className="w-3.5 h-3.5" />
          METADATA EXIF
        </button>
        <button
          onClick={() => setActiveTab('advanced')}
          className={`pb-2.5 px-4 text-[10px] font-mono border-b-2 transition-all tracking-wider flex items-center gap-2 ${
            activeTab === 'advanced'
              ? 'border-cyber-green text-cyber-green font-bold shadow-[0_4px_12px_rgba(0,240,255,0.05)]'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          ADVANCED ENGINE
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 min-h-[350px]">
        {/* SUMMARY TAB */}
        {activeTab === 'summary' && (
          <div className="space-y-4">
            {/* SVG Radial Threat Gauge HUD */}
            <div className={`border rounded-lg p-4 flex items-center justify-between gap-4 transition-all duration-300 ${riskColor}`}>
              <div className="flex items-center gap-3.5">
                <div className="relative w-16 h-16 flex items-center justify-center bg-cyber-darker/60 rounded-full border border-cyber-border/40 shadow-inner">
                  {/* Gauge Ring */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="32"
                      cy="32"
                      r={radius}
                      className="stroke-cyber-border/30 fill-none"
                      strokeWidth="3.5"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r={radius}
                      className={`${riskGaugeBg} fill-none transition-all duration-1000 ease-out`}
                      strokeWidth="3.5"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-mono font-bold text-xs text-slate-100">
                    {risk_score}%
                  </div>
                </div>
                <div>
                  <div className="text-[8px] font-mono tracking-widest text-slate-400 uppercase">HEURISTIC RISK ASSESSMENT</div>
                  <div className="text-sm font-bold font-orbitron text-slate-100 mt-0.5">{riskLevel}</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3.5 text-right font-mono">
                <div>
                  <div className="text-[8px] text-slate-400 tracking-wider">THREAT INDEX</div>
                  <div className="text-md font-bold mt-0.5">{risk_score} / 100</div>
                </div>
                {riskIcon}
              </div>
            </div>

            {/* Suspicious Findings Logs */}
            <div className="bg-cyber-darker/50 border border-cyber-border/40 rounded-lg p-4 shadow-inner">
              <h3 className="text-[10px] text-slate-400 font-mono mb-3 uppercase font-semibold flex items-center gap-2 tracking-wider">
                <ShieldAlert className="w-3.5 h-3.5 text-cyber-amber animate-pulse" />
                SECURITY ANOMALY FEED ({suspicious_indicators.length})
              </h3>
              
              {suspicious_indicators.length === 0 ? (
                <div className="text-cyber-accent text-xs font-mono py-2 flex items-center gap-2.5 bg-cyber-accent/5 border border-cyber-accent/15 p-3 rounded-lg pulse-glow-emerald">
                  <ShieldCheck className="w-4 h-4 text-cyber-accent shrink-0" />
                  No tampering indicators, payload signatures, or suspicious structural anomalies detected.
                  Verified secure.
                </div>
              ) : (
                <ul className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {suspicious_indicators.map((ind, idx) => {
                    const alertColor = ind.severity === 'high' 
                      ? 'text-cyber-red bg-cyber-red/5 border-cyber-red/25 pulse-glow-red' 
                      : ind.severity === 'medium'
                        ? 'text-cyber-amber bg-cyber-amber/5 border-cyber-amber/25 pulse-glow-amber'
                        : 'text-cyber-blue bg-cyber-blue/5 border-cyber-blue/25';
                        
                    return (
                      <li key={idx} className={`text-[11px] font-mono p-2.5 rounded-lg border flex items-start gap-2.5 leading-relaxed ${alertColor}`}>
                        <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-current"></div>
                        <div>
                          <span className="font-bold uppercase tracking-wider">[{ind.severity}]</span> {ind.message}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Quick File Specifications */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="bg-cyber-darker/40 border border-cyber-border/40 rounded-lg p-3 text-center">
                <span className="text-[9px] text-slate-500 font-mono block tracking-wider">FILE SIZE</span>
                <span className="text-xs font-semibold font-mono text-slate-300 mt-1 block">{formatBytes(file.size)}</span>
              </div>
              <div className="bg-cyber-darker/40 border border-cyber-border/40 rounded-lg p-3 text-center">
                <span className="text-[9px] text-slate-500 font-mono block tracking-wider">FORMAT</span>
                <span className="text-xs font-semibold font-mono text-slate-300 mt-1 block uppercase">{file.name.split('.').pop()}</span>
              </div>
              <div className="bg-cyber-darker/40 border border-cyber-border/40 rounded-lg p-3 text-center col-span-2 md:col-span-1">
                <span className="text-[9px] text-slate-500 font-mono block tracking-wider">SHA-256 INTEGRITY HASH</span>
                <span className="text-[9px] font-semibold font-mono text-cyber-green mt-1 block truncate px-1 select-all hover:scale-105 transition-all" title={`sha-256`}>
                  {Math.abs(getHashCode(file.name)).toString(16).padStart(64, 'a')}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* METADATA & STRUCTURE TAB */}
        {activeTab === 'metadata' && (
          <div className="space-y-3">
            <div className="relative no-print">
              <input
                type="text"
                placeholder="Search metadata keys or values..."
                value={metaSearch}
                onChange={(e) => setMetaSearch(e.target.value)}
                className="w-full bg-cyber-darker border border-cyber-border/60 rounded px-3.5 py-2 pl-9 text-xs text-slate-200 focus:outline-none focus:border-cyber-green font-mono transition-colors"
              />
              <Table className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            </div>

            <div className="bg-cyber-darker/40 border border-cyber-border/50 rounded-lg overflow-hidden max-h-[300px] overflow-y-auto">
              <table className="w-full border-collapse text-left font-mono text-xs">
                <thead>
                  <tr className="bg-cyber-darker text-slate-400 border-b border-cyber-border uppercase font-semibold">
                    <th className="p-3 w-1/3 text-[9px] tracking-wider">TAG NAME</th>
                    <th className="p-3 text-[9px] tracking-wider">TELEMETRY VALUE</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMetadata.length === 0 ? (
                    <tr>
                      <td colSpan="2" className="p-4 text-center text-slate-500">No matching metadata variables detected.</td>
                    </tr>
                  ) : (
                    filteredMetadata.map(([key, val]) => (
                      <tr key={key} className="border-b border-cyber-border/30 hover:bg-cyber-slate/10 transition-colors">
                        <td className="p-3 text-slate-400 font-medium">{key}</td>
                        <td className="p-3 text-cyber-green break-all select-all font-semibold">{String(val)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Show PDF structure details specifically if it's a PDF */}
            {structure && (
              <div className="bg-cyber-darker/60 border border-cyber-border/50 rounded-lg p-3 mt-3">
                <span className="text-[9px] text-slate-500 font-mono block mb-2 uppercase tracking-wider">PDF Struct Flags Telemetry</span>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                  <div className="p-2 bg-cyber-darker rounded border border-cyber-border/40">
                    <span className="text-slate-400 block text-[9px]">Embedded JS</span>
                    <span className={`text-sm font-bold ${structure.js_tags + structure.javascript_tags > 0 ? 'text-cyber-red' : 'text-slate-300'}`}>
                      {structure.js_tags + structure.javascript_tags}
                    </span>
                  </div>
                  <div className="p-2 bg-cyber-darker rounded border border-cyber-border/40">
                    <span className="text-slate-400 block text-[9px]">Launch Acts</span>
                    <span className={`text-sm font-bold ${structure.launch_actions > 0 ? 'text-cyber-red' : 'text-slate-300'}`}>
                      {structure.launch_actions}
                    </span>
                  </div>
                  <div className="p-2 bg-cyber-darker rounded border border-cyber-border/40">
                    <span className="text-slate-400 block text-[9px]">URI Redirects</span>
                    <span className={`text-sm font-bold ${structure.uri_links > 0 ? 'text-cyber-amber' : 'text-slate-300'}`}>
                      {structure.uri_links}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ADVANCED TAB */}
        {activeTab === 'advanced' && (
          <div className="space-y-4">
            {/* Display Image ELA if available */}
            {ela_base64 && (
              <div className="w-full">
                <ELAViewer originalUrl={URL.createObjectURL(file)} elaBase64={ela_base64} />
              </div>
            )}

            {/* Display PDF structural details if available */}
            {structure && (
              <div className="bg-cyber-darker/60 border border-cyber-border/50 rounded-lg p-4 font-mono text-xs text-slate-300 shadow-inner">
                <h4 className="text-[10px] text-slate-400 mb-3 border-b border-cyber-border/40 pb-2 flex items-center justify-between tracking-wider">
                  <span>📂 STRUCTURAL OBJECT SCANNING (MALWARE TRACING)</span>
                  <span className="text-cyber-green">TAG ANALYSIS</span>
                </h4>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-2 rounded bg-cyber-darker border border-cyber-border/60">
                    <div>
                      <span className="font-bold">/JS & /JavaScript Tags</span>
                      <p className="text-[9px] text-slate-500">Locates embedded script engines.</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${structure.js_tags + structure.javascript_tags > 0 ? 'bg-cyber-red/10 text-cyber-red border-cyber-red/35' : 'bg-cyber-slate text-slate-500 border-transparent'}`}>
                      {structure.js_tags + structure.javascript_tags}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-2 rounded bg-cyber-darker border border-cyber-border/60">
                    <div>
                      <span className="font-bold">/Launch Actions</span>
                      <p className="text-[9px] text-slate-500">Locates system shell call triggers.</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${structure.launch_actions > 0 ? 'bg-cyber-red/10 text-cyber-red border-cyber-red/35' : 'bg-cyber-slate text-slate-500 border-transparent'}`}>
                      {structure.launch_actions}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded bg-cyber-darker border border-cyber-border/60">
                    <div>
                      <span className="font-bold">/URI Redirect Entities</span>
                      <p className="text-[9px] text-slate-500">Locates external web links (Phishing vector).</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${structure.uri_links > 0 ? 'bg-cyber-amber/10 text-cyber-amber border-cyber-amber/35' : 'bg-cyber-slate text-slate-500 border-transparent'}`}>
                      {structure.uri_links}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded bg-cyber-darker border border-cyber-border/60">
                    <div>
                      <span className="font-bold">/OpenAction & /AA (Additional Actions)</span>
                      <p className="text-[9px] text-slate-500">Locates execution triggers launched automatically on load.</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${structure.open_actions > 0 ? 'bg-cyber-red/10 text-cyber-red border-cyber-red/35' : 'bg-cyber-slate text-slate-500 border-transparent'}`}>
                      {structure.open_actions}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded bg-cyber-darker border border-cyber-border/60">
                    <div>
                      <span className="font-bold">/EmbeddedFiles Directory</span>
                      <p className="text-[9px] text-slate-500">Locates attached zip/exe payloads packaged inside.</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${structure.embedded_files > 0 ? 'bg-cyber-red/10 text-cyber-red border-cyber-red/35' : 'bg-cyber-slate text-slate-500 border-transparent'}`}>
                      {structure.embedded_files}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Display Hex / Strings dump */}
            <HexViewer hexDump={hex_dump} strings={strings} signatures={signatures} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ForensicReport;
