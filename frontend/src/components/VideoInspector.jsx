import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, AlertTriangle, ShieldCheck } from 'lucide-react';

const VideoInspector = ({ videoUrl, bitrateData = {} }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [hoveredData, setHoveredData] = useState(null);
  const FPS = 30; // Standard FPS simulation

  const timeline = bitrateData.timeline || [];
  const splicingDetected = bitrateData.splicing_detected || false;
  const splicedFrames = bitrateData.spliced_frames || [];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      setCurrentFrame(Math.round(video.currentTime * FPS));
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [videoUrl]);

  const togglePlay = () => {
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const stepFrame = (frames) => {
    if (!videoRef.current) return;
    videoRef.current.pause();
    setIsPlaying(false);
    
    // Jump by frame time interval (1 / FPS)
    const frameTime = 1 / FPS;
    let newTime = videoRef.current.currentTime + (frames * frameTime);
    newTime = Math.max(0, Math.min(newTime, duration));
    videoRef.current.currentTime = newTime;
  };

  // Jump to specific frame from timeline click
  const jumpToFrame = (frameNum) => {
    if (!videoRef.current) return;
    const targetTime = frameNum / FPS;
    videoRef.current.currentTime = Math.max(0, Math.min(targetTime, duration));
    videoRef.current.pause();
    setIsPlaying(false);
  };

  // SVG dimensions for bitrate timeline
  const svgWidth = 600;
  const svgHeight = 120;
  const paddingX = 40;
  const paddingY = 15;

  // Find min/max values for scaling
  const bitrates = timeline.map(t => t.bitrate);
  const maxB = bitrates.length > 0 ? Math.max(...bitrates) : 5000;
  const minB = bitrates.length > 0 ? Math.min(...bitrates) : 1000;
  const rangeB = maxB - minB || 1000;

  // Helper to map frame & bitrate to SVG coords
  const getX = (frameIndex) => {
    if (timeline.length <= 1) return paddingX;
    return paddingX + (frameIndex / (timeline.length - 1)) * (svgWidth - 2 * paddingX);
  };

  const getY = (bitrate) => {
    const heightScale = (svgHeight - 2 * paddingY);
    // Inverse because SVG (0,0) is top-left
    return svgHeight - paddingY - ((bitrate - minB) / rangeB) * heightScale;
  };

  // Generate line path
  let pathD = '';
  if (timeline.length > 1) {
    pathD = timeline.reduce((acc, point, idx) => {
      const x = getX(idx);
      const y = getY(point.bitrate);
      return acc + (idx === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
    }, '');
  }

  return (
    <div className="glassmorphic-card p-4 flex flex-col h-full cyber-corners border border-cyber-border/40 shadow-2xl">
      <div className="text-[10px] font-mono text-slate-400 mb-3 border-b border-cyber-border/40 pb-2 tracking-wider">
        🎞️ FRAME-BY-FRAME INSPECTION & BITRATE ANOMALY ENGINE
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
        {/* Left column - Video Player + Controls */}
        <div className="flex flex-col gap-3">
          <div className="relative aspect-video rounded-lg overflow-hidden border border-cyber-border/60 bg-cyber-darker flex items-center justify-center shadow-inner">
            <video
              ref={videoRef}
              src={videoUrl}
              className="w-full h-full object-contain animate-fade-in"
              onClick={togglePlay}
            />
            
            {/* Corner Info HUD */}
            <div className="absolute top-2 left-2 bg-cyber-darker/80 px-2 py-1 rounded text-[10px] font-mono border border-cyber-border/60 text-slate-300">
              FRAME: <span className="text-cyber-green font-bold">{currentFrame}</span> / {Math.round(duration * FPS)}
            </div>
            <div className="absolute top-2 right-2 bg-cyber-darker/80 px-2 py-1 rounded text-[10px] font-mono border border-cyber-border/60 text-slate-300">
              TIME: <span className="text-cyber-green font-bold">{currentTime.toFixed(3)}s</span>
            </div>
          </div>

          {/* Forensic Playback Controls */}
          <div className="flex items-center justify-between bg-cyber-darker/60 p-2 rounded-lg border border-cyber-border/40">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => stepFrame(-1)}
                title="Previous Frame (1/30s)"
                className="p-1.5 rounded bg-cyber-darker border border-cyber-border/60 hover:bg-cyber-slate/30 text-slate-300 transition-colors shadow-inner"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <button
                onClick={togglePlay}
                className="px-4 py-1.5 rounded bg-cyber-green hover:bg-cyber-green/80 text-cyber-darker font-bold text-xs flex items-center gap-1.5 transition-all shadow-[0_0_8px_rgba(0,240,255,0.2)]"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? "PAUSE" : "PLAY"}
              </button>

              <button
                onClick={() => stepFrame(1)}
                title="Next Frame (1/30s)"
                className="p-1.5 rounded bg-cyber-darker border border-cyber-border/60 hover:bg-cyber-slate/30 text-slate-300 transition-colors shadow-inner"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="text-[9px] font-mono text-slate-500 hidden sm:block tracking-wider">
              * Click arrows to advance frame-by-frame
            </div>
          </div>
        </div>

        {/* Right column - Bitrate Anomaly Chart */}
        <div className="flex flex-col justify-between">
          <div className="bg-cyber-darker/50 p-3 rounded-lg border border-cyber-border/50 flex-1 flex flex-col justify-between relative min-h-[220px] shadow-inner">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[9px] text-slate-500 font-mono tracking-wider">FRAME BITRATE DISTRIBUTION (KBPS)</span>
              
              {splicingDetected ? (
                <span className="text-[9px] bg-cyber-red/10 border border-cyber-red/35 text-cyber-red px-2 py-0.5 rounded flex items-center gap-1 animate-pulse font-mono tracking-wider pulse-glow-red">
                  <AlertTriangle className="w-3 h-3 text-cyber-red" />
                  SPLICING SUSPECTED
                </span>
              ) : (
                <span className="text-[9px] bg-cyber-accent/10 border border-cyber-accent/35 text-cyber-accent px-2 py-0.5 rounded flex items-center gap-1 font-mono tracking-wider pulse-glow-emerald">
                  <ShieldCheck className="w-3 h-3 text-cyber-accent" />
                  INTEGRITY VERIFIED
                </span>
              )}
            </div>

            {/* Custom Responsive SVG Chart */}
            <div className="relative flex-1 flex items-center justify-center">
              {timeline.length > 0 ? (
                <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full select-none">
                  {/* Grid Lines */}
                  <line x1={paddingX} y1={paddingY} x2={svgWidth - paddingX} y2={paddingY} stroke="#1e294b" strokeDasharray="3 3" />
                  <line x1={paddingX} y1={svgHeight / 2} x2={svgWidth - paddingX} y2={svgHeight / 2} stroke="#1e294b" strokeDasharray="3 3" />
                  <line x1={paddingX} y1={svgHeight - paddingY} x2={svgWidth - paddingX} y2={svgHeight - paddingY} stroke="#1e294b" strokeDasharray="3 3" />

                  {/* Graph Line */}
                  <path d={pathD} fill="none" stroke="var(--color-cyber-green)" strokeWidth="1.5" className="drop-shadow-[0_0_2px_var(--color-cyber-green)]" />
                  
                  {/* Splicing Vertical Marker Lines */}
                  {timeline.map((point, idx) => {
                    if (point.anomaly) {
                      const x = getX(idx);
                      return (
                        <line
                          key={`anomaly-line-${idx}`}
                          x1={x}
                          y1={paddingY}
                          x2={x}
                          y2={svgHeight - paddingY}
                          stroke="var(--color-cyber-red)"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                      );
                    }
                    return null;
                  })}

                  {/* Interactive Nodes */}
                  {timeline.map((point, idx) => {
                    const x = getX(idx);
                    const y = getY(point.bitrate);
                    
                    // Show only anomalous points or high variance points as circles to avoid clutter
                    const isAnomalous = point.anomaly;
                    const showPoint = isAnomalous || (idx % 10 === 0) || (hoveredData?.idx === idx);
                    
                    if (showPoint) {
                      return (
                        <circle
                          key={idx}
                          cx={x}
                          cy={y}
                          r={isAnomalous ? 4.5 : 2.5}
                          fill={isAnomalous ? "var(--color-cyber-red)" : "var(--color-cyber-green)"}
                          stroke="#05070c"
                          strokeWidth="1.5"
                          className={isAnomalous ? "animate-pulse" : ""}
                          onMouseEnter={() => setHoveredData({ ...point, idx, x, y })}
                          onMouseLeave={() => setHoveredData(null)}
                          onClick={() => jumpToFrame(point.frame)}
                          style={{ cursor: 'pointer' }}
                        />
                      );
                    }
                    return null;
                  })}

                  {/* Current Frame Tracker Line */}
                  {currentFrame > 0 && currentFrame <= timeline.length && (
                    <line
                      x1={getX(currentFrame - 1)}
                      y1={paddingY}
                      x2={getX(currentFrame - 1)}
                      y2={svgHeight - paddingY}
                      stroke="var(--color-cyber-blue)"
                      strokeWidth="1.5"
                    />
                  )}
                </svg>
              ) : (
                <div className="text-slate-600 text-xs font-mono">Loading telemetry graph...</div>
              )}

              {/* Tooltip Popup inside graph area */}
              {hoveredData && (
                <div 
                  className="absolute bg-cyber-darker border border-cyber-border p-2 rounded text-[10px] font-mono shadow-2xl z-30 pointer-events-none"
                  style={{
                    left: `${Math.min(hoveredData.x - 30, svgWidth - 110)}px`,
                    top: `${Math.max(10, hoveredData.y - 50)}px`
                  }}
                >
                  <p className="text-slate-300">Frame: <span className="text-cyber-green font-bold">{hoveredData.frame}</span></p>
                  <p className="text-slate-300">Bitrate: <span className="text-cyber-green font-bold">{hoveredData.bitrate} kbps</span></p>
                  {hoveredData.anomaly && (
                    <p className="text-cyber-red font-bold mt-0.5 animate-pulse">Splicing Artifact</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono mt-1 px-1 border-t border-cyber-border/40 pt-1.5">
              <span>Avg: {bitrateData.avg_bitrate_kbps || 0} kbps</span>
              <span>Max: {bitrateData.max_bitrate_kbps || 0} kbps</span>
              <span>Min: {bitrateData.min_bitrate_kbps || 0} kbps</span>
            </div>
          </div>
          
          <div className="mt-2 p-2.5 bg-cyber-darker/60 rounded border border-cyber-border/55 text-[9px] text-slate-500 leading-relaxed font-mono">
            <span className="font-semibold text-cyber-green">Bitrate telemetry rules:</span> Video compression algorithms distribute data sizes smoothly. Cut splicing removes frames and resets compression profiles, creating immediate, extreme bitrate drops (red markers) followed by synthetic post-splice keyframe bursts. Click any red dot on the graph to jump video directly to the spliced frame index.
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoInspector;
