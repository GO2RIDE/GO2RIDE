
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getRouteInsight } from './services/gemini';
import MapPlaceholder from './components/MapPlaceholder';
import ChatSystem from './components/ChatSystem';
import SafetyCenter from './components/SafetyCenter';
import DriverProfileForm from './components/DriverProfileForm';
import { RideRequest, DriverProfile, ChatMessage, PassengerProfile, RideHistoryEntry, Hotspot, RideStatus } from './types';

interface ShopperUIProps {
  pendingRides: RideRequest[];
  onAcceptRide: (ride: RideRequest) => void;
  onUpdateRideStatus: (status: RideStatus) => void;
  onCancelRide: (reason: string) => void;
  onUpdateProfile: (profile: DriverProfile) => void;
  onWithdrawFunds: (amount: number, method: 'BANK' | 'CARD') => void;
  onUpdateRideData: (data: Partial<RideRequest>) => void;
  onNotifyArrival: () => void;
  activeRide: RideRequest | null;
  profile: DriverProfile;
  passengerProfile: PassengerProfile;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => void;
  history: RideHistoryEntry[];
}

const ShopperUI: React.FC<ShopperUIProps> = ({ 
  pendingRides, 
  onAcceptRide, 
  activeRide, 
  profile, 
  passengerProfile,
  chatMessages,
  onSendMessage,
  onUpdateRideStatus,
  onUpdateRideData,
  onNotifyArrival,
  onUpdateProfile,
  onWithdrawFunds,
  onCancelRide,
  history,
}) => {
  const [isOnline, setIsOnline] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [receiptAmount, setReceiptAmount] = useState<string>('');
  const [offerTimer, setOfferTimer] = useState(30);
  const [isCashCollected, setIsCashCollected] = useState(false);

  const hotspots: Hotspot[] = useMemo(() => [
    { id: '1', lat: 40, lng: 30, intensity: 0.9, label: 'Gauthier' },
    { id: '2', lat: 80, lng: 70, intensity: 0.7, label: 'Maarif' },
    { id: '3', lat: 20, lng: 80, intensity: 0.5, label: 'Casa Voyageurs' }
  ], []);

  useEffect(() => {
    let timer: any;
    if (pendingRides.length > 0 && !activeRide) {
      setOfferTimer(30);
      timer = setInterval(() => setOfferTimer(t => Math.max(0, t - 1)), 1000);
    }
    return () => clearInterval(timer);
  }, [pendingRides, activeRide]);

  useEffect(() => {
    if (!activeRide) {
      setIsCashCollected(false);
      setReceiptAmount('');
    }
  }, [activeRide]);

  const updateReceipt = (val: string) => {
    setReceiptAmount(val);
    if (activeRide) {
      onUpdateRideData({ packageDetails: { ...activeRide.packageDetails!, itemsCost: parseFloat(val) || 0 } });
    }
  };

  const currentStatusSteps: { id: RideStatus; label: string; icon: string }[] = [
    { id: 'HEADING_TO_STORE', label: 'Go to Store', icon: '🛵' },
    { id: 'ARRIVED_AT_STORE', label: 'Arrived', icon: '🏪' },
    { id: 'PICKING_UP', label: 'Shopping', icon: '🛒' },
    { id: 'PICKED_UP', label: 'Collected', icon: '📦' },
    { id: 'HEADING_TO_CLIENT', label: 'Delivery', icon: '📍' }
  ];

  const getNextStatus = (current: RideStatus): RideStatus => {
    const idx = currentStatusSteps.findIndex(s => s.id === current);
    return idx < currentStatusSteps.length - 1 ? currentStatusSteps[idx + 1].id : 'ARRIVED';
  };

  const totalToCollect = activeRide ? (activeRide.fare + (activeRide.packageDetails?.itemsCost || 0)) : 0;

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-gray-950">
      <div className="flex-1 opacity-50 transition-opacity duration-1000">
        <MapPlaceholder isDriver activeRide={!!activeRide} rideStatus={activeRide?.status} hotspots={isOnline && !activeRide ? hotspots : []} />
      </div>

      {/* Driver HUD */}
      <div className="absolute top-0 inset-x-0 p-5 flex flex-col space-y-3 z-20 pointer-events-none">
        <div className="flex justify-between items-start">
          <div className="pointer-events-auto bg-black/95 backdrop-blur-2xl px-5 py-2.5 rounded-full flex items-center space-x-3 shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-white/10">
            <button onClick={() => setIsProfileOpen(true)} className="w-9 h-9 rounded-full overflow-hidden border-2 border-orange-500 shadow-lg">
              <img src={profile.photoUrl} alt="Me" className="w-full h-full object-cover" />
            </button>
            <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-orange-500 animate-pulse' : 'bg-gray-600'}`}></div>
            <button onClick={() => setIsOnline(!isOnline)} className={`px-5 py-2 rounded-full text-[10px] font-black tracking-widest transition-all ${isOnline ? 'bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)]' : 'bg-orange-600'} text-white`}>
              {isOnline ? 'GO OFFLINE' : 'GO ONLINE'}
            </button>
          </div>
          
          <div className="pointer-events-auto flex items-center bg-black/95 backdrop-blur-2xl pl-5 pr-3 py-2.5 rounded-full border border-white/5 shadow-2xl">
             <div className="text-right mr-3">
                <p className="text-[7px] font-black text-orange-400 uppercase tracking-widest">Balance (Credit)</p>
                <p className="text-xs font-black text-white">{profile.digitalBalance} MAD</p>
             </div>
             <div className="relative w-10 h-10">
                <div className="w-full h-full border-2 border-orange-500/20 rounded-full flex items-center justify-center">
                   <span className="text-[10px] font-black text-white">💰</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Incoming Flash Offer */}
      {!activeRide && isOnline && pendingRides.length > 0 && offerTimer > 0 && (
        <div className="absolute inset-0 z-[100] bg-black animate-in slide-in-from-bottom duration-500 flex flex-col p-8 pt-20 overflow-hidden">
          <div className="relative z-10 flex justify-between items-center mb-10">
            <div>
               <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic">Accept Offer</h2>
               <p className="text-orange-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1">New Delivery Match Nearby</p>
            </div>
            <div className="relative w-16 h-16 flex items-center justify-center">
               <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle cx="32" cy="32" r="28" fill="transparent" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                  <circle cx="32" cy="32" r="28" fill="transparent" stroke="#ea580c" strokeWidth="4" strokeDasharray={`${(offerTimer/30)*176}, 176`} />
               </svg>
               <span className="text-2xl font-black text-white">{offerTimer}</span>
            </div>
          </div>

          <div className="relative z-10 flex-1 space-y-6">
            <div className="bg-white/5 backdrop-blur-3xl border border-white/10 p-8 rounded-[3.5rem] space-y-10 shadow-2xl">
              <div className="flex justify-between items-start">
                <div>
                   <p className="text-[10px] font-black text-orange-400 uppercase tracking-[0.4em] mb-2">Service Fee</p>
                   <h3 className="text-6xl font-black text-white tracking-tighter">{pendingRides[0].fare} <span className="text-xl">MAD</span></h3>
                   <div className="mt-4 inline-flex items-center space-x-2 bg-orange-600/20 text-orange-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight">
                      <span>CASH ON DELIVERY</span>
                   </div>
                </div>
                <div className="bg-white/10 p-5 rounded-[2.5rem] text-4xl shadow-xl">📦</div>
              </div>

              <div className="space-y-8 pt-8 border-t border-white/5">
                 <div className="flex items-start space-x-5">
                    <div className="w-1.5 h-1.5 mt-2.5 rounded-full bg-orange-500 ring-4 ring-orange-500/20"></div>
                    <div>
                       <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Store Pickup</p>
                       <p className="text-xl font-black text-white">{pendingRides[0].packageDetails?.storeName || 'Merchant Center'}</p>
                    </div>
                 </div>
                 <div className="flex items-start space-x-5">
                    <div className="w-1.5 h-1.5 mt-2.5 rounded-full bg-red-500 ring-4 ring-red-500/20"></div>
                    <div>
                       <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Customer Delivery</p>
                       <p className="text-xl font-black text-white">{pendingRides[0].destination.split(',')[0]}</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-5 pb-10 pt-6">
             <button 
                onClick={() => onAcceptRide(pendingRides[0])}
                className="w-full bg-orange-600 text-white font-black py-7 rounded-[3rem] uppercase tracking-[0.4em] shadow-[0_0_60px_rgba(234,88,12,0.5)] active:scale-95 transition-all text-2xl border-t border-white/20"
             >
                Confirm Offer
             </button>
             <button onClick={() => setOfferTimer(0)} className="w-full text-white/30 font-black py-4 uppercase text-[10px] tracking-widest hover:text-white transition-colors">Skip Opportunity</button>
          </div>
        </div>
      )}

      {/* Main Logistics Drawer */}
      <div className="bg-white rounded-t-[3.5rem] shadow-[0_-30px_100px_rgba(0,0,0,0.5)] p-10 z-10 -mt-10 border-t border-gray-50 max-h-[85%] overflow-y-auto scrollbar-hide">
        {activeRide ? (
          <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
             {/* Progress Stepper */}
             <div className="flex justify-between items-center relative px-4">
                <div className="absolute top-5 inset-x-0 h-1 bg-gray-100 -z-10 mx-10"></div>
                {currentStatusSteps.map((step, i) => {
                  const isActive = activeRide.status === step.id;
                  const isDone = currentStatusSteps.findIndex(s => s.id === activeRide.status) > i;
                  return (
                    <div key={step.id} className="flex flex-col items-center flex-1">
                       <div className={`w-11 h-11 rounded-[1.2rem] flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-orange-600 text-white scale-110 shadow-2xl rotate-3' : isDone ? 'bg-orange-50 text-orange-600' : 'bg-gray-50 text-gray-300'}`}>
                         <span className="text-base">{isDone ? '✓' : step.icon}</span>
                       </div>
                       <p className={`text-[7px] font-black uppercase mt-3 tracking-tighter ${isActive ? 'text-orange-600' : 'text-gray-400'}`}>{step.label}</p>
                    </div>
                  );
                })}
             </div>

             <div className="bg-gray-50 p-7 rounded-[3rem] border border-gray-100 flex items-center justify-between group">
                <div className="flex items-center space-x-5">
                   <div className="w-14 h-14 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-2xl group-hover:rotate-6 transition-transform">👤</div>
                   <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Delivery For</p>
                      <h4 className="text-2xl font-black text-gray-900 leading-none">{passengerProfile.name}</h4>
                   </div>
                </div>
                <div className="flex space-x-3">
                   <button onClick={() => window.location.href=`tel:${passengerProfile.phoneNumber}`} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:bg-orange-50 transition-colors">📞</button>
                   <button onClick={() => setIsChatOpen(true)} className="bg-orange-600 text-white p-5 rounded-2xl shadow-xl relative active:scale-90 transition-transform"><span className="text-xl">💬</span></button>
                </div>
             </div>

             {activeRide.status === 'ARRIVED' && !isCashCollected ? (
                <div className="bg-orange-50 border-2 border-orange-100 p-8 rounded-[3.5rem] text-center space-y-6 animate-in zoom-in">
                   <p className="text-xs font-black text-orange-600 uppercase tracking-widest">Collect Total Cash</p>
                   <div className="space-y-1">
                      <h3 className="text-5xl font-black text-orange-950 tracking-tighter">{totalToCollect} <span className="text-xl">MAD</span></h3>
                      <p className="text-[10px] font-bold text-orange-400 uppercase">Items: {activeRide.packageDetails?.itemsCost || 0} + Service: {activeRide.fare}</p>
                   </div>
                   <button 
                     onClick={() => setIsCashCollected(true)}
                     className="w-full bg-orange-600 text-white font-black py-6 rounded-[2rem] uppercase tracking-widest shadow-xl"
                   >
                     Payment Received ✓
                   </button>
                </div>
             ) : (
                <div className="space-y-6">
                  <div className="bg-orange-950 text-white p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
                    <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                    <p className="text-[10px] font-black text-orange-400 uppercase tracking-[0.3em] mb-6 border-b border-white/10 pb-4">Task Instructions</p>
                    <div className="space-y-4">
                      <p className="text-base font-semibold leading-relaxed italic opacity-95">"{activeRide.packageDetails?.shoppingList || 'Securely transport order to customer address.'}"</p>
                    </div>
                    {activeRide.status === 'PICKING_UP' && (
                      <div className="mt-10 pt-8 border-t border-white/10 space-y-5 animate-in slide-in-from-top">
                        <div className="flex justify-between items-center">
                            <p className="text-[9px] font-black text-orange-400 uppercase tracking-widest">Item Purchase Cost (MAD)</p>
                            <span className="text-[8px] font-bold text-white/30 uppercase italic">Confirm receipt...</span>
                        </div>
                        <input type="number" value={receiptAmount} onChange={e => updateReceipt(e.target.value)} placeholder="0.00" className="w-full bg-white/5 border-2 border-white/10 rounded-[2rem] p-6 text-3xl font-black outline-none focus:border-orange-500 focus:bg-white/10 transition-all text-white placeholder:text-white/10 shadow-inner" />
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => onUpdateRideStatus(getNextStatus(activeRide.status))}
                    className="w-full bg-orange-600 text-white font-black uppercase tracking-[0.4em] py-7 rounded-[3rem] shadow-[0_20px_60px_rgba(234,88,12,0.3)] active:scale-[0.97] transition-all text-lg border-t border-white/20"
                  >
                    {activeRide.status === 'HEADING_TO_STORE' && 'Confirm Arrival at Store'}
                    {activeRide.status === 'ARRIVED_AT_STORE' && 'Start Shopping / Enter Merchant'}
                    {activeRide.status === 'PICKING_UP' && 'Confirm Order Picked Up'}
                    {activeRide.status === 'PICKED_UP' && 'Start Delivery Route'}
                    {activeRide.status === 'HEADING_TO_CLIENT' && 'I Have Arrived'}
                    {activeRide.status === 'ARRIVED' && 'Complete Delivery & Finish'}
                  </button>
                </div>
             )}
          </div>
        ) : (
          <div className="space-y-10">
             <div className="flex justify-between items-center">
                <div>
                   <h3 className="text-3xl font-black text-gray-950 tracking-tighter uppercase italic">Market Hub</h3>
                   <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">Global demand scanner active</p>
                </div>
             </div>

             {!isOnline ? (
                <div className="py-24 flex flex-col items-center justify-center opacity-40 text-center space-y-8 grayscale">
                   <div className="w-32 h-32 bg-gray-100 rounded-[3.5rem] flex items-center justify-center text-5xl shadow-inner rotate-3">⏸️</div>
                   <div className="space-y-2">
                      <p className="text-sm font-black uppercase tracking-[0.4em] text-gray-900">Partner Offline</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Tap 'Go Online' to start matching with orders</p>
                   </div>
                </div>
             ) : (
                <div className="py-24 flex flex-col items-center justify-center text-center space-y-8">
                   <div className="relative">
                      <div className="w-20 h-20 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center text-2xl animate-pulse">📡</div>
                   </div>
                   <div className="space-y-2">
                      <p className="text-sm font-black uppercase tracking-[0.4em] text-gray-900">Tracking Demand</p>
                      <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest animate-pulse">Optimizing positioning...</p>
                   </div>
                </div>
             )}
          </div>
        )}
      </div>

      {isProfileOpen && <DriverProfileForm profile={profile} onSave={(p) => { onUpdateProfile(p); setIsProfileOpen(false); }} onCancel={() => setIsProfileOpen(false)} />}
      <ChatSystem isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} senderRole="COURIER" receiverName={passengerProfile.name} messages={chatMessages} onSendMessage={onSendMessage} />
    </div>
  );
};

export default ShopperUI;
