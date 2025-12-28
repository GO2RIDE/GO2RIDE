
import React, { useState, useEffect, useMemo } from 'react';
import MapPlaceholder from './components/MapPlaceholder';
import DriverProfileForm from './components/DriverProfileForm';
import { RideRequest, DriverProfile, PassengerProfile, ChatMessage, RideHistoryEntry, Transaction, AdminCommission } from './types';

interface DriverUIProps {
  pendingRides: RideRequest[];
  onAcceptRide: (ride: RideRequest) => void;
  onUpdateRideStatus: (status: RideRequest['status']) => void;
  onUpdateProfile: (profile: DriverProfile) => void;
  onPayCommission: () => void;
  commissions: AdminCommission[];
  activeRide: RideRequest | null;
  profile: DriverProfile;
  passengerProfile: PassengerProfile;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onCancelRide: (reason: string) => void;
  onWithdrawFunds: (amount: number) => void;
  onNotifyArrival: () => void;
  history: RideHistoryEntry[];
}

const DriverUI: React.FC<DriverUIProps> = ({ 
  pendingRides, onAcceptRide, activeRide, profile, passengerProfile, onUpdateRideStatus, onUpdateProfile, onCancelRide, onPayCommission, commissions
}) => {
  const [isOnline, setIsOnline] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(profile.status === 'PENDING_APPROVAL');
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [offerTimer, setOfferTimer] = useState<number>(15);
  const [isCashCollected, setIsCashCollected] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    onUpdateProfile({ ...profile, isAvailable: isOnline && !activeRide });
  }, [isOnline, activeRide]);

  useEffect(() => {
    let interval: any;
    if (pendingRides.length > 0 && isOnline && !activeRide) {
       setOfferTimer(15);
       interval = setInterval(() => {
          setOfferTimer(t => Math.max(0, t - 1));
       }, 1000);
    }
    return () => clearInterval(interval);
  }, [pendingRides.length, isOnline, activeRide]);

  useEffect(() => {
    if (!activeRide) setIsCashCollected(false);
  }, [activeRide]);

  const DEBT_LIMIT = -50;
  const isSuspended = profile.flaggedUntil > Date.now();
  const isDebtLocked = profile.digitalBalance < DEBT_LIMIT;

  const totalOwed = useMemo(() => {
    return commissions
      .filter(c => c.driverId === profile.id && !c.collected)
      .reduce((sum, c) => sum + c.amount, 0);
  }, [commissions, profile.id]);

  const handleDamanecashPayment = () => {
    setPaymentLoading(true);
    setTimeout(() => {
      onPayCommission();
      setPaymentLoading(false);
    }, 2000);
  };

  const cancelReasons = [
    { id: 'VEHICLE_ISSUE', label: 'Vehicle trouble' },
    { id: 'EMERGENCY', label: 'Personal emergency' },
    { id: 'CLIENT_NO_SHOW', label: 'Client not present' },
  ];

  if (isSuspended) {
    return (
      <div className="h-full bg-red-950 flex flex-col items-center justify-center p-12 text-center space-y-12">
        <div className="w-32 h-32 bg-white/10 rounded-[3rem] flex items-center justify-center text-7xl shadow-2xl animate-pulse">🔒</div>
        <div className="space-y-4">
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">Access Restricted</h2>
          <p className="text-red-200 text-sm leading-relaxed px-6 font-medium">Account suspended for 24h due to cancellation abuse. Access restored in {Math.ceil((profile.flaggedUntil - Date.now()) / 3600000)} hours.</p>
        </div>
      </div>
    );
  }

  const currentRide = pendingRides[0];
  const netEarnings = currentRide ? (currentRide.fare - currentRide.platformFee) : 0;
  // Estimate fuel cost at ~15 MAD per liter (average Morocco price)
  const fuelCost = currentRide ? ((currentRide.estimatedFuelLiters || 0.5) * 15) : 0;
  const profitability = netEarnings - fuelCost;

  return (
    <div className="h-full flex flex-col relative bg-gray-950 overflow-hidden">
      <div className="flex-1 opacity-50 grayscale-[0.2]">
        <MapPlaceholder isDriver activeRide={!!activeRide} />
      </div>

      {/* INCOMING REQUEST MODAL (TRANSITIONED FROM FLUTTER POP-UP DESIGN) */}
      {!activeRide && isOnline && pendingRides.length > 0 && offerTimer > 0 && !isDebtLocked && (
        <div className="absolute inset-0 z-[150] bg-black/95 backdrop-blur-3xl flex flex-col animate-in slide-in-from-bottom duration-500 p-8 pt-20">
           <div className="flex-1 space-y-8">
              <div className="flex justify-between items-start">
                 <div>
                    <h2 className="text-5xl font-black text-white tracking-tighter italic uppercase">New Trip</h2>
                    <p className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.4em] mt-2 animate-pulse">Incoming Fleet Signal</p>
                 </div>
                 <div className="relative w-16 h-16 flex items-center justify-center">
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                       <circle cx="32" cy="32" r="28" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                       <circle cx="32" cy="32" r="28" fill="transparent" stroke="#10b981" strokeWidth="4" strokeDasharray={`${(offerTimer/15)*176}, 176`} strokeLinecap="round" />
                    </svg>
                    <span className="text-2xl font-black text-white">{offerTimer}</span>
                 </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-[3.5rem] p-8 space-y-6 shadow-2xl relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-6 opacity-10 text-6xl rotate-12">⛽</div>
                 
                 <div className="flex justify-between items-center relative z-10">
                    <div>
                       <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-1">Profitability Hint</p>
                       <h4 className="text-6xl font-black text-white italic tracking-tighter">
                         {netEarnings.toFixed(0)} 
                         <span className="text-xl ml-2 uppercase">MAD</span>
                       </h4>
                       <div className="flex items-center space-x-3 mt-3">
                          <div className="bg-white/10 px-3 py-1 rounded-full flex items-center space-x-2 border border-white/10">
                             <span className="text-xs">⛽</span>
                             <p className="text-[10px] font-black text-emerald-100 uppercase tracking-tight">{currentRide.estimatedFuelLiters} Liters Est.</p>
                          </div>
                          <div className={`px-3 py-1 rounded-full flex items-center space-x-2 border border-white/10 ${profitability > 20 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                             <p className="text-[10px] font-black uppercase tracking-tight">{profitability > 20 ? 'HIGH PROFIT' : 'STANDARD'}</p>
                          </div>
                       </div>
                    </div>
                    <div className="bg-white/10 p-5 rounded-[2.5rem] text-4xl shadow-xl flex items-center justify-center">🚗</div>
                 </div>

                 <div className="space-y-6 pt-6 border-t border-white/5 relative z-10">
                    <div className="flex items-start space-x-5">
                       <div className="w-1.5 h-1.5 mt-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                       <div>
                          <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Pickup Zone</p>
                          <p className="text-xl font-black text-white leading-tight uppercase">{currentRide.pickup.split(',')[0]}</p>
                       </div>
                    </div>
                    <div className="flex items-start space-x-5">
                       <div className="w-1.5 h-1.5 mt-2.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
                       <div>
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Destination</p>
                          <p className="text-xl font-black text-white/60 leading-tight uppercase">{currentRide.destination.split(',')[0]}</p>
                       </div>
                    </div>
                 </div>
              </div>
              
              <div className="flex items-center space-x-4 bg-white/5 p-4 rounded-3xl border border-white/5">
                 <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center text-xl">ℹ️</div>
                 <p className="text-[10px] font-bold text-gray-400 leading-relaxed uppercase">Platform fee (12%) and fuel cost ({fuelCost.toFixed(0)} MAD) already subtracted from hint.</p>
              </div>
           </div>

           <div className="space-y-4 pb-12">
              <button 
                onClick={() => onAcceptRide(currentRide)}
                className="w-full bg-emerald-600 text-white font-black py-7 rounded-[2.5rem] text-2xl uppercase tracking-[0.4em] shadow-[0_0_60px_rgba(16,185,129,0.5)] active:scale-95 transition-all border-t border-white/20"
              >
                Accept Trip
              </button>
              <button onClick={() => setOfferTimer(0)} className="w-full text-white/20 font-black py-4 uppercase text-[10px] tracking-widest hover:text-white transition-colors">Decline Offer</button>
           </div>
        </div>
      )}

      {/* Driver HUD Controls */}
      <div className="absolute top-0 inset-x-0 p-6 flex justify-between items-start z-20 pointer-events-none">
        <div className="pointer-events-auto bg-black/95 backdrop-blur-3xl px-5 py-3 rounded-full flex items-center space-x-4 border border-white/10 shadow-2xl">
          <button onClick={() => setIsProfileOpen(true)} className="w-10 h-10 rounded-2xl overflow-hidden border-2 border-emerald-50 bg-white">
            <img src={profile.photoUrl} alt="Avatar" className="w-full h-full object-cover" />
          </button>
          <div className="h-6 w-px bg-white/10"></div>
          <button 
            disabled={isDebtLocked}
            onClick={() => setIsOnline(!isOnline)} 
            className={`px-6 py-2 rounded-full text-[10px] font-black transition-all ${isDebtLocked ? 'bg-gray-800 text-gray-500' : isOnline ? 'bg-red-500 shadow-lg' : 'bg-emerald-600'} text-white uppercase`}
          >
            {isDebtLocked ? 'DEBT LOCKED' : isOnline ? 'GO OFFLINE' : 'GO ONLINE'}
          </button>
        </div>
        
        <button 
          onClick={() => setIsWalletOpen(true)}
          className="pointer-events-auto bg-black/95 backdrop-blur-3xl p-5 rounded-[2rem] border border-white/5 flex flex-col items-end shadow-2xl group active:scale-95 transition-all relative"
        >
           {(totalOwed > 0 || isDebtLocked) && <span className="absolute -top-1 -left-1 w-5 h-5 bg-red-600 rounded-full border-2 border-black flex items-center justify-center text-[10px] font-black text-white animate-bounce">!</span>}
           <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-1 group-hover:text-white transition-colors">Balance</p>
           <h4 className={`text-2xl font-black italic ${profile.digitalBalance < 0 ? 'text-red-500' : 'text-white'}`}>
              {profile.digitalBalance.toFixed(2)} <span className="text-xs">MAD</span>
           </h4>
        </button>
      </div>

      <div className="bg-white rounded-t-[3.5rem] shadow-[0_-25px_100px_rgba(0,0,0,0.6)] p-10 z-30 -mt-10 border-t border-gray-100 max-h-[75%] overflow-y-auto scrollbar-hide">
        {activeRide ? (
          <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
             <div className="flex justify-between items-center">
                <div>
                   <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">{activeRide.status}</p>
                   <h2 className="text-4xl font-black italic tracking-tighter uppercase">In Service</h2>
                </div>
                <div className="bg-emerald-600 text-white px-8 py-4 rounded-[2rem] text-3xl font-black shadow-2xl border-t border-white/20">
                   {activeRide.fare} MAD
                </div>
             </div>

             <div className="bg-gray-50 p-10 rounded-[3.5rem] border border-gray-100 flex items-center justify-between group shadow-inner">
                <div className="flex items-center space-x-6">
                   <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-4xl shadow-xl transition-transform group-hover:rotate-6">👤</div>
                   <div>
                      <h4 className="text-2xl font-black text-gray-950 leading-none">{passengerProfile.name}</h4>
                      <p className="text-[10px] font-black text-gray-400 uppercase mt-2 truncate max-w-[150px]">{activeRide.pickup.split(',')[0]}</p>
                   </div>
                </div>
                <button onClick={() => window.location.href=`tel:${passengerProfile.phoneNumber}`} className="bg-emerald-600 text-white p-7 rounded-[2rem] shadow-2xl active:scale-95 transition-all ring-8 ring-emerald-50 text-2xl">📞</button>
             </div>

             {activeRide.status === 'ARRIVED' && activeRide.paymentMethod === 'CASH' && !isCashCollected ? (
                <div className="bg-emerald-50 border-2 border-emerald-100 p-8 rounded-[3rem] text-center space-y-6 animate-in zoom-in">
                   <p className="text-xs font-black text-emerald-600 uppercase tracking-widest">Collect Cash</p>
                   <div className="space-y-1">
                      <h3 className="text-5xl font-black text-emerald-900 tracking-tighter">{activeRide.fare} <span className="text-xl">MAD</span></h3>
                      <p className="text-[9px] font-bold text-emerald-400 uppercase italic">Commission: {activeRide.platformFee} MAD</p>
                   </div>
                   <button 
                     onClick={() => setIsCashCollected(true)}
                     className="w-full bg-emerald-600 text-white font-black py-6 rounded-[2rem] uppercase tracking-widest shadow-xl"
                   >
                     Payment Received ✓
                   </button>
                </div>
             ) : (
                <div className="space-y-4">
                  <button 
                    onClick={() => onUpdateRideStatus(activeRide.status === 'ACCEPTED' ? 'PICKED_UP' : activeRide.status === 'PICKED_UP' ? 'ARRIVED' : 'COMPLETED')} 
                    className="w-full bg-emerald-600 text-white font-black py-8 rounded-[3rem] uppercase tracking-[0.5em] shadow-2xl active:scale-95 transition-all border-t border-white/20 text-lg"
                  >
                    {activeRide.status === 'ACCEPTED' ? 'Arrived at Pickup' : activeRide.status === 'PICKED_UP' ? 'Arrived at Destination' : 'Complete Trip'}
                  </button>
                  
                  {activeRide.status !== 'PICKED_UP' && (
                    <button onClick={() => setIsCancelModalOpen(true)} className="w-full text-red-500 font-black uppercase tracking-widest text-[10px] py-4">Cancel (Penalty Applies)</button>
                  )}
                </div>
             )}
          </div>
        ) : (
          <div className="space-y-8">
             <div className="flex justify-between items-center">
                <h3 className="text-3xl font-black italic uppercase tracking-tighter">Radar Morocco</h3>
                <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-4 py-1.5 rounded-full border border-emerald-100 animate-pulse">Scanning Hub...</span>
             </div>
             
             {isDebtLocked && (
               <div className="bg-red-50 border-2 border-red-100 p-6 rounded-[2.5rem] animate-in slide-in-from-top flex items-center space-x-4">
                  <span className="text-4xl">🚫</span>
                  <div className="flex-1">
                     <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Debt Lock Active</p>
                     <p className="text-[11px] font-bold text-red-900 leading-snug">Balance below -50 MAD. Top up via <span className="underline">Damanecash</span> to resume.</p>
                  </div>
               </div>
             )}

             {!isOnline ? (
                <div className="py-24 text-center space-y-8 opacity-30 grayscale transition-all">
                   <div className="text-7xl mx-auto">🛰️</div>
                   <p className="text-[11px] font-black uppercase tracking-[0.4em] text-gray-900 leading-loose">Waiting for Connection...<br/>You are currently offline</p>
                </div>
             ) : (
                <div className="py-24 text-center space-y-8 animate-in fade-in duration-500">
                   <div className="relative w-32 h-32 mx-auto">
                      <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <div className="absolute inset-4 bg-emerald-50 rounded-full flex items-center justify-center text-4xl animate-pulse">📡</div>
                   </div>
                   <p className="text-[11px] font-black uppercase tracking-[0.4em] text-gray-900 leading-loose">Scanning for Requests...<br/>High demand in your area</p>
                </div>
             )}
          </div>
        )}
      </div>

      {/* Cancellation Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-xl flex items-end justify-center p-0 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-[3.5rem] p-10 space-y-8 animate-in slide-in-from-bottom">
            <div className="flex justify-between items-center">
              <h3 className="text-3xl font-black italic tracking-tighter uppercase text-red-600">Cancel <span className="text-black">Trip</span></h3>
              <button onClick={() => setIsCancelModalOpen(false)} className="text-2xl">×</button>
            </div>
            <div className="space-y-3">
              {cancelReasons.map(reason => (
                <button 
                  key={reason.id}
                  onClick={() => { onCancelRide(reason.id); setIsCancelModalOpen(false); }}
                  className="w-full p-6 bg-gray-50 border-2 border-gray-50 rounded-2xl text-left font-black uppercase text-sm text-gray-400 hover:border-red-500 hover:text-red-600 transition-all"
                >
                  {reason.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* COMMISSION HUB DRAWER */}
      {isWalletOpen && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-xl flex items-end justify-center animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-md h-[90vh] rounded-t-[4rem] shadow-2xl flex flex-col animate-in slide-in-from-bottom duration-500 overflow-hidden">
              <div className="p-10 border-b border-gray-100 flex justify-between items-center">
                 <div>
                    <h3 className="text-3xl font-black italic tracking-tighter uppercase">Commission <span className="text-emerald-600">Hub</span></h3>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Platform Accounting System</p>
                 </div>
                 <button onClick={() => setIsWalletOpen(false)} className="w-14 h-14 bg-gray-50 rounded-3xl flex items-center justify-center text-2xl font-black shadow-inner transition-transform active:scale-90">×</button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
                 <div className={`p-8 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group transition-all duration-700 ${profile.digitalBalance < 0 ? 'bg-gradient-to-br from-red-600 to-red-900 shadow-red-200' : 'bg-gradient-to-br from-emerald-600 to-emerald-900 shadow-emerald-200'}`}>
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-2">Platform Balance</p>
                    <h4 className="text-6xl font-black tracking-tighter mb-4 italic">{profile.digitalBalance.toFixed(2)} <span className="text-xl">MAD</span></h4>
                    
                    {totalOwed > 0 && (
                       <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 mt-4 animate-in zoom-in">
                          <p className="text-[10px] font-black uppercase tracking-widest mb-1">Outstanding Commission</p>
                          <p className="text-2xl font-black italic mb-4">{totalOwed.toFixed(2)} MAD</p>
                          <button 
                            onClick={handleDamanecashPayment}
                            disabled={paymentLoading}
                            className="w-full bg-white text-gray-900 font-black py-4 rounded-xl uppercase tracking-widest text-[10px] shadow-xl flex items-center justify-center space-x-2 active:scale-95 transition-all"
                          >
                             {paymentLoading ? (
                               <div className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                             ) : (
                               <>
                                 <span>Pay via Damanecash</span>
                                 <span className="text-lg">🇲🇦</span>
                               </>
                             )}
                          </button>
                       </div>
                    )}
                 </div>
                 <div className="space-y-3">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Recent Transactions</p>
                    {profile.payoutHistory.map((tx: Transaction) => (
                       <div key={tx.id} className="bg-gray-50 border border-gray-100 p-6 rounded-[2.5rem] flex items-center justify-between">
                          <div>
                             <p className="text-sm font-black text-gray-900 leading-none mb-1">{tx.description}</p>
                             <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{new Date(tx.date).toLocaleDateString()}</p>
                          </div>
                          <p className={`text-lg font-black italic ${tx.type === 'COMMISSION_DEBT' || tx.type === 'PENALTY' ? 'text-red-500' : 'text-emerald-500'}`}>
                             {tx.type === 'COMMISSION_DEBT' || tx.type === 'PENALTY' ? '-' : '+'}{tx.amount.toFixed(2)}
                          </p>
                       </div>
                    ))}
                 </div>
              </div>
           </div>
        </div>
      )}

      {isProfileOpen && (
        <DriverProfileForm 
          profile={profile} 
          onSave={(p) => { onUpdateProfile(p); setIsProfileOpen(false); }}
          onCancel={() => setIsProfileOpen(false)}
        />
      )}
    </div>
  );
};

export default DriverUI;
