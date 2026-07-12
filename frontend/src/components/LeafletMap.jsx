import React, { useEffect, useRef, useState } from 'react';

const LeafletMap = ({ latitude, longitude }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [resolvedAddress, setResolvedAddress] = useState("Resolving location details...");

  useEffect(() => {
    // Reverse Geocode using free OpenStreetMap Nominatim API (with compliance email param)
    const geocodeUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1&email=forensiscan-analyst@example.com`;
    
    // Custom user-agent or basic fetch
    fetch(geocodeUrl, {
      headers: {
        'Accept': 'application/json'
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.display_name) {
          setResolvedAddress(data.display_name);
        } else {
          setResolvedAddress("Unknown Location (No address found)");
        }
      })
      .catch((err) => {
        console.error("Geocoding failed: ", err);
        setResolvedAddress("Location details unavailable");
      });
  }, [latitude, longitude]);

  useEffect(() => {
    if (!window.L || !mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    try {
      const L = window.L;
      
      const map = L.map(mapContainerRef.current).setView([latitude, longitude], 13);
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);

      const cyberIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="w-6 h-6 bg-cyber-green rounded-full border-2 border-cyber-darker shadow-[0_0_12px_var(--color-cyber-green-glow)] flex items-center justify-center animate-pulse"><div class="w-2 h-2 bg-cyber-darker rounded-full"></div></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      // Bind dynamic resolved address description to marker popup!
      const popupContent = `
        <div class="font-mono text-xs text-slate-200">
          <b class="text-cyber-green uppercase tracking-wider text-[9px] block border-b border-cyber-border/40 pb-1 mb-1">Forensic GPS Geolocator</b>
          <b>Lat:</b> ${latitude.toFixed(6)}<br/>
          <b>Lon:</b> ${longitude.toFixed(6)}<br/>
          <span class="text-slate-300 font-medium block mt-1.5 leading-tight">${resolvedAddress}</span>
        </div>
      `;

      L.marker([latitude, longitude], { icon: cyberIcon })
        .addTo(map)
        .bindPopup(popupContent)
        .openPopup();
        
    } catch (error) {
      console.error("Leaflet initialization failed: ", error);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [latitude, longitude, resolvedAddress]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="text-xs text-slate-400 mb-2 font-mono flex flex-col gap-0.5 border-b border-cyber-border/40 pb-1.5">
        <div className="flex items-center justify-between">
          <span>🛰️ METADATA GPS GEOLOCATION ENGINE</span>
          <span className="text-cyber-green bg-cyber-green/10 border border-cyber-green/30 px-1.5 py-0.5 rounded text-[8px] font-bold">ACTIVE FEED</span>
        </div>
        <span className="text-[10px] text-cyber-green truncate mt-1 block leading-tight font-bold">
          📍 RESOLVED: {resolvedAddress}
        </span>
      </div>
      <div ref={mapContainerRef} className="flex-1 w-full h-[220px] rounded-lg overflow-hidden border border-cyber-border shadow-inner z-0" />
    </div>
  );
};

export default LeafletMap;
