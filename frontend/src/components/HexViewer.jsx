import React, { useState } from 'react';
import { Database, Search, FileCode, CheckCircle, ShieldAlert } from 'lucide-react';

const HexViewer = ({ hexDump = [], strings = [], signatures = [] }) => {
  const [activeSubTab, setActiveSubTab] = useState('hex'); // 'hex' | 'strings' | 'signatures'
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStrings = strings.filter(s => 
    s.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-4 h-full flex flex-col font-mono text-sm">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveSubTab('hex')}
            className={`px-3 py-1.5 rounded text-xs flex items-center gap-1.5 transition-colors ${
              activeSubTab === 'hex'
                ? 'bg-cyber-green/10 text-cyber-green border border-cyber-green/30 shadow-[0_0_8px_rgba(0,240,255,0.05)]'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            HEX DUMP
          </button>
          <button
            onClick={() => setActiveSubTab('strings')}
            className={`px-3 py-1.5 rounded text-xs flex items-center gap-1.5 transition-colors ${
              activeSubTab === 'strings'
                ? 'bg-cyber-green/10 text-cyber-green border border-cyber-green/30 shadow-[0_0_8px_rgba(0,240,255,0.05)]'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            EXTRACTED STRINGS ({strings.length})
          </button>
          <button
            onClick={() => setActiveSubTab('signatures')}
            className={`px-3 py-1.5 rounded text-xs flex items-center gap-1.5 transition-colors ${
              activeSubTab === 'signatures'
                ? 'bg-cyber-green/10 text-cyber-green border border-cyber-green/30 shadow-[0_0_8px_rgba(0,240,255,0.05)]'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            SIGNATURES ({signatures.length})
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-[300px] max-h-[450px] pr-1">
        {activeSubTab === 'hex' && (
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs overflow-x-auto leading-relaxed select-text font-jetbrains">
            {hexDump.length === 0 ? (
              <div className="text-slate-500 text-center py-8">No Hex dump data available. Analyze a file to inspect.</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-900">
                    <th className="py-1 pr-4 font-normal">OFFSET</th>
                    <th className="py-1 pr-6 font-normal">HEXADECIMAL</th>
                    <th className="py-1 font-normal">ASCII</th>
                  </tr>
                </thead>
                <tbody>
                  {hexDump.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/50">
                      <td className="text-blue-400 py-0.5 pr-4 select-all">{row.offset}</td>
                      <td className="text-cyber-green py-0.5 pr-6 select-all tracking-wider whitespace-nowrap">{row.hex}</td>
                      <td className="text-slate-300 py-0.5 select-all whitespace-pre tracking-wider">{row.ascii}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeSubTab === 'strings' && (
          <div className="flex flex-col h-full gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Filter strings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 pl-8 text-xs text-slate-200 focus:outline-none focus:border-cyber-green"
              />
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs max-h-[360px] overflow-y-auto">
              {filteredStrings.length === 0 ? (
                <div className="text-slate-500 text-center py-8">No matching strings found.</div>
              ) : (
                <ul className="space-y-1.5">
                  {filteredStrings.map((str, idx) => (
                    <li key={idx} className="text-slate-300 hover:text-cyber-green transition-colors break-all p-1 hover:bg-slate-900/40 rounded border border-transparent hover:border-slate-800">
                      <span className="text-slate-600 mr-2 select-none">[{idx + 1}]</span>
                      {str}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="text-[10px] text-slate-500 italic">
              * Showing printable ASCII character sequences (length &ge; 6) extracted from binary streams.
            </div>
          </div>
        )}

        {activeSubTab === 'signatures' && (
          <div className="space-y-3">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <h4 className="text-xs text-slate-400 mb-3 border-b border-slate-900 pb-1.5 uppercase font-semibold">Detected File Identifiers</h4>
              {signatures.length === 0 ? (
                <div className="flex items-center gap-2 text-xs text-emerald-400">
                  <CheckCircle className="w-4 h-4" />
                  No nested sub-file signatures or trailing payloads detected.
                </div>
              ) : (
                <div className="space-y-2">
                  {signatures.map((sig, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs bg-red-950/20 border border-red-900/30 p-2.5 rounded text-red-400">
                      <ShieldAlert className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                      <div>
                        <span className="font-bold">{sig}</span> - This signature indicates that files or data structures have been appended after the primary container stream (Steganography vector).
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="text-xs text-slate-400 space-y-2 bg-slate-950 p-4 rounded-lg border border-slate-800">
              <h5 className="font-bold text-slate-300">Forensic Signature Indicators Key:</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1.5">
                <div>
                  <span className="text-blue-400">PK\x03\x04:</span>
                  <p className="text-[11px] text-slate-500">ZIP archive magic bytes. Indicative of compressed files packaged inside the host container.</p>
                </div>
                <div>
                  <span className="text-blue-400">Rar!\x1a\x07:</span>
                  <p className="text-[11px] text-slate-500">RAR compressed folder container bytes. Suggests payload hideouts.</p>
                </div>
                <div>
                  <span className="text-blue-400">FFD9 / IEND Appends:</span>
                  <p className="text-[11px] text-slate-500">Trailing bytes located after the official JPEG EOI (End of Image) or PNG IEND markers.</p>
                </div>
                <div>
                  <span className="text-blue-400">%PDF:</span>
                  <p className="text-[11px] text-slate-500">Embedded PDF documents, typically indicating nested document structures inside image layers.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HexViewer;
