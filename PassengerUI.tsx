
import React, { useState, useEffect, useRef } from 'react';
import { getSmartFareEstimate, getMedinaGateSuggestion, transcribeVoiceAddress } from './services/gemini';
import { RideRequest, DriverProfile, PassengerProfile, ChatMessage, RideHistoryEntry, RideType } from './types';
import MapPlaceholder from './components/MapPlaceholder';

interface PassengerUIProps {
  onRideRequested: (ride: any) => void;
  onCancelRide: (reason: string) => void;
  onRateRide: (rating: number) => void;
  onUpdateRideData: (data: Partial<RideRequest>) => void;
  activeRide: RideRequest | null;
  driverProfile: DriverProfile;
  passengerProfile: PassengerProfile;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => void;
  history: RideHistoryEntry[];
}

interface PlaceResult {
  name: string;
  address: string;
  lat: number;
  lng: number;
  type: 'CITY' | 'STREET' | 'LANDMARK' | 'MARKET' | 'STATION' | 'CUSTOM';
}

const PassengerUI: React.FC<PassengerUIProps> = ({ 
  onRideRequested, onCancelRide, activeRide, driverProfile, passengerProfile 
}) => {
  const [pickup, setPickup] = useState('Current Location');
  const [destination, setDestination] = useState<PlaceResult | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [loading, setLoading] = useState(false);
  const [estimate, setEstimate] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<RideType>('GO_ECONOMY');
  const [inMedina, setInMedina] = useState(false);
  const [medinaGate, setMedinaGate] = useState<string | null>(null);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [searchResults, setSearchResults] = useState<PlaceResult[]>([]);
  
  const autocompleteService = useRef<any>(null);
  const geocoder = useRef<any>(null);

  useEffect(() => {
    // Initialize Google services once script is loaded
    if ((window as any).google?.maps?.places) {
      autocompleteService.current = new (window as any).google.maps.places.AutocompleteService();
      geocoder.current = new (window as any).google.maps.Geocoder();
    }
  }, [isSearching]);

  useEffect(() => {
    if (!searchQuery || !autocompleteService.current) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(() => {
      autocompleteService.current.getPlacePredictions({
        input: searchQuery,
        componentRestrictions: { country: "MA" }, // NO LIMITS - ALL MOROCCO
      }, (predictions: any[]) => {
        if (predictions) {
          const results: PlaceResult[] = predictions.map(p => ({
            name: p.structured_formatting.main_text,
            address: p.description,
            lat: 0, // Will be fetched on selection via Geocoder
            lng: 0,
            type: p.types.includes('locality') ? 'CITY' : p.types.includes('establishment') ? 'MARKET' : 'STREET'
          }));
          setSearchResults(results);
        }
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const validateMedina = async () => {
      if (pickup.length > 5 && pickup !== 'Current Location') {
        const res = await getMedinaGateSuggestion(pickup);
        if (res.isRestricted) {
          setInMedina(true);
          setMedinaGate(res.suggestedGate);
        } else {
          setInMedina(false);
        }
      }
    };
    validateMedina();
  }, [pickup]);

  const selectDestination = async (place: PlaceResult) => {
    setLoading(true);
    
    // If coordinates are missing (from autocomplete), fetch them
    if (place.lat === 0 && geocoder.current) {
      geocoder.current.geocode({ address: place.address }, (results: any, status: string) => {
        if (status === "OK" && results[0]) {
          const location = results[0].geometry.location;
          const updatedPlace = { ...place, lat: location.lat(), lng: location.lng() };
          finalizeSelection(updatedPlace);
        } else {
          setLoading(false);
        }
      });
    } else {
      finalizeSelection(place);
    }
  };

  const finalizeSelection = async (place: PlaceResult) => {
    setDestination(place);
    setIsSearching(false);
    setSearchQuery(place.name);
    
    const fareRes = await getSmartFareEstimate(pickup, place.address, selectedType);
    setEstimate(fareRes);
    setLoading(false);
  };

  const handleMapPinDrop = (lat: number, lng: number) => {
    if (!geocoder.current) return;
    
    setLoading(true);
    geocoder.current.geocode({ location: { lat, lng } }, (results: any, status: string) => {
      if (status === "OK" && results[0]) {
        const customPlace: PlaceResult = {
          name: results[0].address_components[0].long_name || "Dropped Pin",
          address: results[0].formatted_address,
          lat, lng,
          type: 'CUSTOM'
        };
        finalizeSelection(customPlace);
      } else {
        setLoading(false);
      }
    });
  };

  const handleVoiceSearch = async () => {
    setIsVoiceRecording(true);
    setTimeout(async () => {
      setIsVoiceRecording(false);
      const res = await transcribeVoiceAddress("mock_base64");
      setSearchQuery(res.officialAddress);
      setIsSearching(true);
    }, 2000);
  };

  const requestRide = () => {
    if (!destination) return;
    onRideRequested({
      id: `ride_${Date.now()}`,
      pickup, 
      destination: destination.address,
      destinationName: destination.name,
      destinationCoords: { lat: destination.lat, lng: destination.lng },
      type: selectedType, 
      fare: estimate?.estimatedFare || 25,
      distanceText: estimate?.distanceText || "5.2 km",
      paymentMethod: 'CASH'
    });
  };

  const rideTypes: { id: RideType, icon: string, label: string }[] = [
    { id: 'GO_ECONOMY', icon: '🚕', label: 'Ride' },
    { id: 'GO_GRAND_TAXI', icon: '🚐', label: 'Shared' },
    { id: 'GO_LUXURY', icon: '💎', label: 'Luxury' },
    { id: 'GO2MOTO', icon: '🏍️', label: 'Moto' }
  ];

  return (
    <div className="h-full flex flex-col relative bg-gray-50 overflow-hidden">
      <div className="flex-1 min-h-[35%] relative">
        <MapPlaceholder 
          inMedina={inMedina} 
          activeRide={!!activeRide} 
          destination={destination?.name}
          onMapClick={handleMapPinDrop}
        />
        
        {inMedina && medinaGate && !activeRide && (
          <div className="absolute top-24 inset-x-6 z-40 animate-in slide-in-from-top duration-500">
            <div className="bg-amber-600 p-5 rounded-[2.5rem] shadow-2xl border border-white/20 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-3xl">🛑</span>
                <div>
                  <p className="text-[10px] font-black text-white uppercase tracking-widest leading-none mb-1">Medina Hub</p>
                  <p className="text-xs font-bold text-amber-50">Gate: {medinaGate}</p>
                </div>
              </div>
              <button onClick={() => setPickup(medinaGate)} className="bg-white text-amber-600 px-5 py-2.5 rounded-full text-[10px] font-black uppercase shadow-lg">Switch</button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-t-[3.5rem] shadow-[0_-20px_100px_rgba(0,0,0,0.5)] p-10 z-30 -mt-10 border-t border-gray-100 flex flex-col max-h-[85%] overflow-y-auto scrollbar-hide">
        {!activeRide ? (
          <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-emerald-500 bg-white shadow-sm"></div>
                <input value={pickup} onChange={e => setPickup(e.target.value)} className="w-full bg-gray-50 py-6 pl-14 pr-6 rounded-[2.2rem] text-sm font-black outline-none border-2 border-transparent focus:border-emerald-500 transition-all shadow-inner" placeholder="Current Location" />
              </div>

              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm"></div>
                <button 
                  onClick={() => setIsSearching(true)}
                  className="w-full bg-gray-50 py-6 pl-14 pr-16 rounded-[2.2rem] text-left text-sm font-black outline-none border-2 border-transparent hover:border-emerald-500 transition-all shadow-inner overflow-hidden truncate"
                >
                  {destination ? (
                    <span className="text-gray-900">{destination.name}</span>
                  ) : (
                    <span className="text-gray-400 italic">Where to? (Anywhere in Morocco)</span>
                  )}
                </button>
                <button onClick={handleVoiceSearch} className={`absolute right-6 top-1/2 -translate-y-1/2 text-2xl transition-all ${isVoiceRecording ? 'text-red-500 animate-pulse scale-125' : 'text-gray-300'}`}>🎤</button>
              </div>
            </div>

            <div className="flex space-x-4 overflow-x-auto scrollbar-hide">
              {rideTypes.map(type => (
                <button key={type.id} onClick={() => setSelectedType(type.id)} className={`flex-shrink-0 w-24 p-5 rounded-[2.5rem] border-2 flex flex-col items-center space-y-2 transition-all ${selectedType === type.id ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl scale-105' : 'bg-gray-50 border-gray-50 text-gray-400'}`}>
                  <span className="text-3xl">{type.icon}</span>
                  <span className="text-[10px] font-black uppercase tracking-tighter">{type.label}</span>
                </button>
              ))}
            </div>

            {estimate ? (
              <div className="bg-gray-950 p-10 rounded-[3.5rem] text-white space-y-8 animate-in zoom-in relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl grayscale select-none">🇲🇦</div>
                <div className="flex justify-between items-end relative z-10">
                  <div>
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-2">Ride Estimate</p>
                    <h4 className="text-6xl font-black italic tracking-tighter">{estimate.estimatedFare} <span className="text-xl">MAD</span></h4>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-black text-emerald-500 uppercase">{estimate.durationText}</p>
                    <p className="text-[9px] font-bold text-gray-400 mt-1 uppercase tracking-widest">{estimate.distanceText}</p>
                  </div>
                </div>
                <button onClick={requestRide} className="w-full bg-emerald-600 py-7 rounded-[2.5rem] font-black text-sm uppercase tracking-[0.4em] shadow-2xl active:scale-[0.98] transition-all border-t border-white/20">Book {selectedType.replace('GO_', '')}</button>
              </div>
            ) : (
              <div className="bg-gray-50 p-6 rounded-[2.5rem] border-2 border-dashed border-gray-100 text-center opacity-50">
                 <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Specify destination for pricing</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
            {activeRide.status === 'SEARCHING' || activeRide.status === 'OFFERED' ? (
              <div className="py-12 text-center space-y-10">
                <div className="relative w-36 h-36 mx-auto">
                   <div className="absolute inset-0 border-[8px] border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                   <div className="absolute inset-5 bg-emerald-50 rounded-full flex items-center justify-center text-6xl animate-pulse shadow-inner">🛰️</div>
                </div>
                <div className="space-y-4 px-6">
                   <h3 className="text-4xl font-black italic uppercase tracking-tighter leading-none">Scanning Fleet</h3>
                   <div className="flex items-center justify-center space-x-2">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                        Dispatching signal across Morocco...
                      </p>
                   </div>
                </div>
                <button onClick={() => onCancelRide('USER_REQUEST')} className="text-[11px] font-black text-gray-400 uppercase tracking-[0.5em] border-b-2 border-gray-100 pb-1 hover:text-red-500 transition-colors">Abort Search</button>
              </div>
            ) : (
              <div className="space-y-10">
                <div className="flex justify-between items-center">
                   <div>
                      <h2 className="text-4xl font-black italic uppercase tracking-tighter leading-none">{activeRide.status}</h2>
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-2">Partner is approaching</p>
                   </div>
                   <button onClick={() => window.location.href=`tel:${driverProfile.phoneNumber}`} className="bg-emerald-600 text-white p-7 rounded-[2.5rem] shadow-2xl active:scale-95 ring-8 ring-emerald-50 transition-all text-2xl">📞</button>
                </div>
                
                <div className="bg-gray-50 p-10 rounded-[4rem] border border-gray-100 flex items-center justify-between shadow-inner">
                   <div className="flex items-center space-x-6">
                      <div className="w-20 h-20 bg-white rounded-[2.5rem] overflow-hidden shadow-xl border-4 border-white">
                        <img src={driverProfile.photoUrl} alt="Driver" className="w-full h-full object-cover" />
                      </div>
                      <div>
                         <h4 className="text-2xl font-black text-gray-950 leading-none">{driverProfile.name}</h4>
                         <div className="flex items-center space-x-3 mt-3">
                           <span className="bg-black text-white text-[10px] font-black px-4 py-1.5 rounded-xl uppercase tracking-widest">{driverProfile.vehicle.plate}</span>
                           <span className="text-[11px] font-bold text-gray-400 uppercase italic">{driverProfile.vehicle.brand}</span>
                         </div>
                      </div>
                   </div>
                </div>
                <button onClick={() => onCancelRide('USER_REQUEST')} className="w-full bg-gray-100 py-6 rounded-[2.5rem] text-[11px] font-black uppercase tracking-widest text-gray-400">Cancel Booking</button>
              </div>
            )}
          </div>
        )}
      </div>

      {isSearching && (
        <div className="fixed inset-0 z-[400] bg-white animate-in slide-in-from-bottom duration-300 flex flex-col p-8">
           <div className="flex items-center space-x-4 mb-8">
              <button onClick={() => setIsSearching(false)} className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-xl font-black shadow-sm">←</button>
              <div className="flex-1 relative">
                 <input 
                    autoFocus
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search Morocco (Malls, Cities, Streets)..."
                    className="w-full bg-gray-100 p-6 rounded-[2.2rem] text-sm font-black outline-none border-2 border-transparent focus:border-emerald-500 shadow-inner"
                 />
                 {searchQuery && (
                   <button onClick={() => setSearchQuery('')} className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-gray-400 text-xl">×</button>
                 )}
              </div>
           </div>

           <div className="flex-1 overflow-y-auto scrollbar-hide space-y-6">
              <div className="flex justify-between items-center px-4">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Suggestions (Kingdom of Morocco)</p>
                 <button onClick={() => { setIsSearching(false); alert("Tap anywhere on the map to set destination!"); }} className="text-[10px] font-black text-emerald-600 uppercase tracking-widest border-b border-emerald-500 pb-0.5">📍 Use Map Pin</button>
              </div>
              
              <div className="space-y-4">
                {searchResults.length === 0 ? (
                  <div className="py-24 text-center opacity-30 flex flex-col items-center">
                     <span className="text-7xl mb-6">🏙️</span>
                     <p className="font-black uppercase tracking-[0.2em] text-sm">{searchQuery ? "Searching..." : "Type to Search"}</p>
                     <p className="text-[10px] font-bold uppercase mt-2 px-10 leading-relaxed text-gray-400">Search is unrestricted. Find any neighborhood, souk, or street across Casablanca, Rabat, Marrakech, and all cities.</p>
                  </div>
                ) : (
                  searchResults.map((place, i) => (
                    <button 
                      key={i} 
                      onClick={() => selectDestination(place)}
                      className="w-full p-6 text-left hover:bg-emerald-50 rounded-[2.5rem] flex items-center space-x-6 border border-gray-50 group transition-all"
                    >
                       <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-2xl group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm">
                          {place.type === 'MARKET' ? '🛍️' : place.type === 'CITY' ? '🏙️' : place.type === 'STATION' ? '🚉' : '📍'}
                       </div>
                       <div className="flex-1 overflow-hidden">
                          <h4 className="text-lg font-black text-gray-800 leading-none group-hover:text-emerald-700 transition-colors">{place.name}</h4>
                          <p className="text-[11px] font-bold text-gray-400 uppercase truncate mt-2">{place.address}</p>
                       </div>
                       <span className="text-gray-200 group-hover:text-emerald-500 text-xl font-black transition-colors">→</span>
                    </button>
                  ))
                )}
              </div>
           </div>

           <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between opacity-50 px-4">
              <div className="flex items-center space-x-3">
                <span className="text-lg">🗺️</span>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Kingdom GIS v3.0</p>
              </div>
              <p className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter">Verified Google Cloud Endpoint</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default PassengerUI;
