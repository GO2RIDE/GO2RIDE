
import React, { useEffect, useRef, useState } from 'react';
import { Hotspot, ServicePoint } from '../types';

interface MapPlaceholderProps {
  pickup?: string;
  destination?: string;
  isDriver?: boolean;
  activeRide?: boolean;
  rideStatus?: string;
  hotspots?: Hotspot[];
  servicePoints?: ServicePoint[];
  inMedina?: boolean;
  trafficIntensity?: any;
  onMapClick?: (lat: number, lng: number) => void;
}

const MapPlaceholder: React.FC<MapPlaceholderProps> = ({ 
  isDriver, 
  activeRide,
  destination,
  inMedina = false,
  onMapClick
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const CASA_COORD = { lat: 33.5855, lng: -7.6331 };

  useEffect(() => {
    const initMap = async () => {
      if (!mapRef.current || !process.env.API_KEY) return;
      
      try {
        // Use the modern dynamic library loader
        const { Map } = await (window as any).google.maps.importLibrary("maps");
        
        const map = new Map(mapRef.current!, {
          center: CASA_COORD,
          zoom: 14,
          heading: 320,
          tilt: 65,
          mapId: "4504f200ca247565",
          disableDefaultUI: true,
          styles: [
            { "elementType": "geometry", "stylers": [{ "color": "#0a130f" }] },
            { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#1f2937" }] },
            { "featureType": "road.highway", "elementType": "geometry", "stylers": [{ "color": "#10b981" }, { "opacity": 0.1 }] }
          ]
        });

        map.addListener('click', (e: any) => {
          if (onMapClick && e.latLng) {
            onMapClick(e.latLng.lat(), e.latLng.lng());
          }
        });

        setMapInstance(map);
      } catch (e) {
        console.error("GO2RIDE Map Error:", e);
      }
    };

    const loadGoogleMaps = () => {
      if ((window as any).google?.maps) {
        initMap();
        return;
      }

      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        console.error("GO2RIDE: API_KEY is missing.");
        return;
      }

      // Check if the script is already being loaded by another component
      if (document.querySelector('script[src*="maps.googleapis.com"]')) {
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&v=weekly`;
      script.async = true;
      script.defer = true;
      script.onload = initMap;
      document.head.appendChild(script);
    };

    loadGoogleMaps();
  }, []);

  useEffect(() => {
    if (!mapInstance) return;

    if (activeRide) {
      mapInstance.setZoom(17);
      mapInstance.setTilt(70);
      mapInstance.panTo(CASA_COORD);
    } else if (destination) {
      mapInstance.setZoom(16);
      mapInstance.setTilt(45);
      mapInstance.panTo({ lat: CASA_COORD.lat + 0.005, lng: CASA_COORD.lng + 0.005 });
    } else {
      mapInstance.setZoom(14);
      mapInstance.setTilt(65);
      mapInstance.panTo(CASA_COORD);
    }
  }, [activeRide, destination, mapInstance]);

  return (
    <div className="relative w-full h-full bg-[#0a0f0d]">
      <div ref={mapRef} className="w-full h-full" id="map" />
      
      {inMedina && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-30 animate-in fade-in zoom-in duration-500">
           <div className="bg-amber-600/90 backdrop-blur-xl px-6 py-4 rounded-3xl border border-amber-400 shadow-2xl flex items-center space-x-3">
              <span className="text-2xl">🛑</span>
              <div className="text-left">
                 <p className="text-[10px] font-black text-white uppercase tracking-widest leading-none mb-1">Medina Zone Detected</p>
                 <p className="text-[9px] font-bold text-amber-100 uppercase opacity-80">Rerouting for car accessibility.</p>
              </div>
           </div>
        </div>
      )}

      {isDriver && !activeRide && (
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
           <div className="w-48 h-48 rounded-full border border-emerald-500/10 bg-emerald-500/5 flex items-center justify-center animate-pulse">
              <div className="w-12 h-12 bg-emerald-500 rounded-full shadow-[0_0_50px_rgba(16,185,129,0.6)] border-2 border-white/20"></div>
           </div>
        </div>
      )}

      <div className="absolute top-6 left-6 z-20 pointer-events-none opacity-40">
         <p className="text-[7px] font-black text-white uppercase tracking-[0.5em]">GO2RIDE Morocco • Unified GIS</p>
      </div>

      {!activeRide && !isDriver && (
        <div className="absolute bottom-10 left-6 z-20 pointer-events-none">
          <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
            <p className="text-[8px] font-black text-white/60 uppercase tracking-widest flex items-center gap-2">
              <span className="text-emerald-500">●</span> Tap map to drop pin destination
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapPlaceholder;
