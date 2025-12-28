
import React from 'react';
import { EmergencyContact } from '../types';

interface SafetyCenterProps {
  isOpen: boolean;
  onClose: () => void;
  emergencyContact?: EmergencyContact;
  rideId?: string;
}

const SafetyCenter: React.FC<SafetyCenterProps> = ({ isOpen, onClose, emergencyContact, rideId }) => {
  if (!isOpen) return null;

  const moroccanEmergencies = [
    { name: 'Police (Sûreté Nationale)', number: '19', icon: '👮' },
    { name: 'Gendarmerie Royale', number: '177', icon: '🚔' },
    { name: 'Ambulance / Fire (Protection Civile)', number: '15', icon: '🚑' },
  ];

  const handleDial = (number: string) => {
    window.location.href = `tel:${number}`;
  };

  const shareTrip = async () => {
    const trackingUrl = `https://go2ride.ma/track/${rideId || 'active-trip'}`;
    const shareData = {
      title: 'GO2RIDE Morocco - Trip Tracking',
      text: `I'm on my way with GO2RIDE! Track my trip live here:`,
      url: trackingUrl
    };

    try {
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        // Fallback to clipboard
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        alert("Trip tracking link copied to clipboard! You can now paste it into WhatsApp or SMS.");
      }
    } catch (err) {
      // User might have cancelled share
      console.debug("Share failed or cancelled", err);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/60 backdrop-blur-sm flex items-end justify-center animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-t-[2.5rem] shadow-2xl p-6 flex flex-col animate-in slide-in-from-bottom duration-300 max-h-[85vh] overflow-y-auto">
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6" onClick={onClose}></div>
        
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-red-100 p-2 rounded-xl text-red-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Safety Center</h2>
        </div>

        <div className="space-y-4">
          {/* Share Trip Card */}
          <button 
            onClick={shareTrip}
            className="w-full bg-emerald-50 p-4 rounded-3xl flex items-center justify-between border border-emerald-100 hover:bg-emerald-100 transition-colors group"
          >
            <div className="flex items-center space-x-4">
              <div className="bg-emerald-600 text-white p-3 rounded-2xl group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-bold text-emerald-900">Share Trip Progress</p>
                <p className="text-[10px] text-emerald-700 font-medium">Let family track your route</p>
              </div>
            </div>
            <span className="text-emerald-400">→</span>
          </button>

          {/* Moroccan Emergency Numbers */}
          <div className="bg-gray-50 rounded-3xl p-5 border border-gray-100">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Morocco Emergency Numbers</h3>
            <div className="grid grid-cols-1 gap-3">
              {moroccanEmergencies.map((item, idx) => (
                <div key={idx} onClick={() => handleDial(item.number)} className="bg-white p-3 rounded-2xl flex items-center justify-between shadow-sm border border-gray-50 active:scale-95 transition-all cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-sm font-bold text-gray-700">{item.name}</span>
                  </div>
                  <span className="bg-red-50 text-red-600 font-black px-3 py-1 rounded-full text-sm">Call {item.number}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Emergency Contact */}
          {emergencyContact && (
            <div className="bg-amber-50 rounded-3xl p-5 border border-amber-100">
              <h3 className="text-xs font-black text-amber-700 uppercase tracking-widest mb-3">Your Trusted Contact</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-amber-900">{emergencyContact.name}</p>
                  <p className="text-xs text-amber-700">{emergencyContact.phone}</p>
                </div>
                <button 
                  onClick={() => handleDial(emergencyContact.phone)}
                  className="bg-amber-500 text-white px-4 py-2 rounded-2xl font-bold text-sm shadow-lg shadow-amber-200"
                >
                  Alert Now
                </button>
              </div>
            </div>
          )}

          <button 
            onClick={onClose}
            className="w-full bg-gray-100 text-gray-600 font-bold py-4 rounded-3xl mt-4"
          >
            Close Safety Center
          </button>
        </div>
      </div>
    </div>
  );
};

export default SafetyCenter;
