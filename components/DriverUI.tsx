
import React, { useState, useEffect } from 'react';
import { getRouteInsight } from '../services/gemini';
import MapPlaceholder from './MapPlaceholder';
import ChatSystem from './ChatSystem';
import SafetyCenter from './SafetyCenter';
import DriverProfileForm from './DriverProfileForm';
import { RideRequest, DriverProfile, ChatMessage, PassengerProfile, RideHistoryEntry, Transaction } from '../types';

interface DriverUIProps {
  pendingRides: RideRequest[];
  onAcceptRide: (ride: RideRequest) => void;
  onUpdateRideStatus: (status: RideRequest['status']) => void;
  onCancelRide: (reason: string) => void;
  onUpdateProfile: (profile: DriverProfile) => void;
  onWithdrawFunds: (amount: number, method: 'BANK' | 'CARD') => void;
  activeRide: RideRequest | null;
  profile: DriverProfile;
  passengerProfile: PassengerProfile;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => void;
  history: RideHistoryEntry[];
}

const DriverUI: React.FC<DriverUIProps> = ({ 
  pendingRides, 
  onAcceptRide, 
  activeRide, 
  profile, 
  passengerProfile,
  chatMessages,
  onSendMessage,
  onUpdateRideStatus,
  onCancelRide,
  onUpdateProfile,
  onWithdrawFunds,
  history
}) => {
  const [isOnline, setIsOnline] = useState(false);
  const [insight, setInsight] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSafetyOpen, setIsSafetyOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [payoutStatus, setPayoutStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS'>('IDLE');
  
  const [lastReadCount, setLastReadCount] = useState(0);
  const passengerMessages = chatMessages.filter(m => m.senderRole === 'PASSENGER');
  const unreadCount = passengerMessages.length - lastReadCount;

  useEffect(() => {
    if (activeRide) {
      getRouteInsight(activeRide.pickup, activeRide.destination).then(setInsight);
    }
  }, [activeRide]);

  useEffect(() => {
    if (isChatOpen) {
      setLastReadCount(passengerMessages.length);
    }
  }, [isChatOpen, passengerMessages.length]);

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount < 100 || amount > profile.digitalBalance) return;
    
    setPayoutStatus('LOADING');
    setTimeout(() => {
      onWithdrawFunds(amount, profile.bankAccount?.preferredMethod || 'BANK');
      setPayoutStatus('SUCCESS');
      setWithdrawAmount('');
      setTimeout(() => setPayoutStatus('IDLE'), 3000);
    }, 2000);
  };

  const verifyPickupCode = () => {
    if (!activeRide) return;
    if (inputCode === activeRide.pickupCode) {
      onUpdateRideStatus('PICKED_UP');
      setInputCode('');
      setCodeError(false);
    } else {
      setCodeError(true);
      setTimeout(() => setCodeError(false), 2000);
    }
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-gray-950">
      <div className="flex-1 opacity-60 grayscale-[0.3]">
        <MapPlaceholder isDriver activeRide={!!activeRide} trafficIntensity={insight?.trafficLevel} />
      </div>

      {/* Driver HUD */}
      <div className="absolute top-0 inset-x-0 p-4 flex justify-between items-start z-20 pointer-events-none">
        <div className="pointer-events-auto bg-black/90 backdrop-blur-md px-4 py-2 rounded-full flex items-center space-x-3 shadow-2xl border border-white/10">
          <button onClick={() => setIsProfileOpen(true)} className="w-8 h-8 rounded-full overflow-hidden border border-emerald-500/50">
            <img src={profile.photoUrl} alt="Me" className="w-full h-full object-cover" />
          </button>
          <div className="h-4 w-px bg-white/20"></div>
          <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-600'}`}></div>
          <span className="text-white font-black text-[9px] tracking-widest">{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
          <button onClick={() => setIsOnline(!isOnline)} className={`px-4 py-1.5 rounded-full text-[9px] font-black transition-all ${isOnline ? 'bg-red-500' : 'bg-emerald-600'} text-white`}>
            {isOnline ? 'STOP' : 'START'}
          </button>
        </div>
        
        <div className="flex flex-col items-end space-y-2 pointer-events-none">
          <button 
            onClick={() => setIsWalletOpen(true)}
            className="pointer-events-auto bg-black/90 backdrop-blur-md px-5 py-3 rounded-2xl text-white border border-white/5 flex flex-col items-end shadow-2xl hover:scale-105 transition-transform"
          >
            <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Available Balance</p>
            <span className="font-black text-emerald-400 text-sm">{profile.digitalBalance} MAD</span>
          </button>
        </div>
      </div>

      {/* Main Drawer */}
      <div className="bg-white rounded-t-[3rem] shadow-[0_-20px_60px_rgba(0,0,0,0.3)] p-8 z-10 -mt-8 border-t border-gray-100 max-h-[75%] overflow-y-auto scrollbar-hide">
        {activeRide ? (
          <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
             <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-gray-900 leading-none">
                    {activeRide.type === 'GO_COURIER' ? 'Delivery Task' : 'Trip Details'}
                  </h2>
                  <p className="text-[10px] font-black text-emerald-600 uppercase mt-2 tracking-widest">{activeRide.status.replace('_', ' ')}</p>
                </div>
                <div className="text-right">
                    <div className="bg-emerald-600 text-white font-black px-6 py-2.5 rounded-[1.2rem] shadow-xl shadow-emerald-100">
                        {activeRide.fare} MAD
                    </div>
                </div>
             </div>

             {activeRide.packageDetails?.storeName && (
               <div className="bg-emerald-950 text-white p-6 rounded-[2rem] shadow-xl space-y-4 animate-in zoom-in">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center space-x-3">
                     <span className="text-2xl">🏪</span>
                     <div>
                       <p className="text-[8px] font-black text-emerald-400 uppercase tracking-[0.2em]">Partner Pickup</p>
                       <p className="text-lg font-black">{activeRide.packageDetails.storeName}</p>
                     </div>
                   </div>
                   {activeRide.packageDetails.isShoppingTask && (
                     <span className="bg-emerald-500 text-[8px] font-black px-2 py-1 rounded-lg uppercase">Shopping List</span>
                   )}
                 </div>
                 
                 <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                   <p className="text-[9px] font-black text-emerald-400 uppercase mb-2">Instructions / List</p>
                   <p className="text-sm font-medium leading-relaxed italic">
                     {activeRide.packageDetails.shoppingList || 'No specific items listed. Pickup standard order.'}
                   </p>
                 </div>
               </div>
             )}
             
             <div className="bg-gray-50 p-5 rounded-[2.5rem] border border-gray-100 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm border border-gray-100">👤</div>
                  <div>
                    <p className="text-sm font-black text-gray-900">{passengerProfile.name}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{passengerProfile.phoneNumber}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => window.location.href=`tel:${passengerProfile.phoneNumber}`} className="bg-emerald-100 text-emerald-600 p-3.5 rounded-2xl shadow-sm active:scale-90 transition-all border border-emerald-50">📞</button>
                  <button onClick={() => setIsChatOpen(true)} className="bg-white p-3.5 rounded-2xl shadow-sm active:scale-90 transition-all border border-gray-100 relative">
                    <span className="text-xl">💬</span>
                    {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full border-2 border-white flex items-center justify-center text-[10px] text-white font-black">{unreadCount}</span>}
                  </button>
                </div>
             </div>

             {activeRide.status === 'PICKED_UP' ? (
                <button onClick={() => onUpdateRideStatus('COMPLETED')} className="w-full bg-emerald-600 text-white font-black uppercase tracking-[0.2em] py-5 rounded-2xl shadow-2xl active:scale-95 transition-all">
                  {activeRide.type === 'GO_COURIER' ? 'Mark as Delivered' : 'Complete Trip'}
                </button>
             ) : (
                <div className="bg-amber-50 p-6 rounded-[2.5rem] border border-amber-100 space-y-4">
                  <p className="text-xs font-black text-amber-700 uppercase text-center">Verify Pickup Code</p>
                  <div className="flex space-x-3">
                    <input type="text" maxLength={4} value={inputCode} onChange={(e) => setInputCode(e.target.value)} placeholder="0000" className={`flex-1 bg-white border-2 ${codeError ? 'border-red-500' : 'border-amber-200'} rounded-2xl py-4 text-center text-3xl font-black outline-none tracking-[0.4em]`} />
                    <button onClick={verifyPickupCode} className="bg-amber-500 text-white px-8 rounded-2xl font-black shadow-xl">✓</button>
                  </div>
                </div>
             )}
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-500">
             <div className="flex justify-between items-center">
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Opportunities Nearby</h3>
                <div className="bg-emerald-50 px-3 py-1.5 rounded-full flex items-center space-x-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
                  <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">Scanning Morocco</span>
                </div>
             </div>
             {pendingRides.length === 0 ? (
                <div className="py-20 text-center text-gray-300 font-black uppercase text-xs tracking-widest">Awaiting Requests...</div>
             ) : (
                pendingRides.map((ride, idx) => (
                  <div key={idx} className={`bg-white border-2 p-6 rounded-[2.5rem] shadow-sm transition-all flex justify-between items-center group relative overflow-hidden ${ride.packageDetails?.storeName ? 'border-emerald-200' : 'border-gray-50'}`}>
                    {ride.packageDetails?.storeName && (
                      <div className="absolute top-0 right-0 px-4 py-1 bg-emerald-500 text-white text-[7px] font-black uppercase tracking-widest rounded-bl-xl">
                        STORE PICKUP
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm">{ride.type === 'GO_COURIER' ? '🛵' : '🚗'}</span>
                        <p className="text-lg font-black text-gray-900 leading-tight">
                          {ride.packageDetails?.storeName || ride.pickup.split(',')[0]}
                        </p>
                      </div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">To {ride.destination.split(',')[0]}</p>
                      {ride.packageDetails?.isShoppingTask && (
                        <p className="text-[8px] font-black text-emerald-600 mt-1 uppercase tracking-tighter">Shopping Required</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-emerald-600 mb-2">{ride.fare} MAD</p>
                      <button onClick={() => onAcceptRide(ride)} className="bg-emerald-600 text-white font-black text-[9px] px-6 py-2.5 rounded-full uppercase tracking-widest hover:bg-black transition-colors">Accept Task</button>
                    </div>
                  </div>
                ))
             )}
          </div>
        )}
      </div>

      {/* Wallet / Withdraw Modal */}
      {isWalletOpen && (
        <div className="fixed inset-0 z-[160] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-[3rem] sm:rounded-3xl shadow-2xl p-8 flex flex-col max-h-[90vh] overflow-y-auto scrollbar-hide">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Wallet Balance</h3>
              <button onClick={() => setIsWalletOpen(false)} className="text-gray-400 text-2xl font-black">×</button>
            </div>

            <div className="bg-gradient-to-br from-emerald-600 to-emerald-900 p-8 rounded-[2.5rem] text-white shadow-2xl mb-8 relative overflow-hidden group">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl transition-transform group-hover:scale-150"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-2">Moroccan Dirhams</p>
              <h4 className="text-5xl font-black tracking-tighter mb-6">{profile.digitalBalance} <span className="text-xl">MAD</span></h4>
              <div className="flex items-center space-x-2 bg-white/10 p-3 rounded-2xl border border-white/10 backdrop-blur-sm">
                 <div className="text-xl">{profile.bankAccount?.preferredMethod === 'CARD' ? '⚡' : '🏛️'}</div>
                 <div className="flex-1">
                    <p className="text-[8px] font-black uppercase opacity-60">Payout Method</p>
                    <p className="text-[10px] font-bold">
                      {profile.bankAccount?.preferredMethod === 'CARD' 
                        ? `Fast Payout: Card Ending ${profile.bankAccount?.cardNumber?.slice(-4)}`
                        : `Bank: ${profile.bankAccount?.bankName || 'Not Set'}`}
                    </p>
                 </div>
                 <button onClick={() => { setIsWalletOpen(false); setIsProfileOpen(true); }} className="text-[8px] font-black uppercase underline">Change</button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Withdraw Amount (Min 100 MAD)</label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-gray-300">MAD</span>
                  <input 
                    type="number" 
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="0.00" 
                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-[2rem] py-5 pl-20 pr-6 text-2xl font-black outline-none focus:border-emerald-500 transition-all" 
                  />
                </div>
              </div>

              {payoutStatus === 'SUCCESS' ? (
                <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 text-center animate-in zoom-in">
                  <p className="text-emerald-700 font-black uppercase text-xs">Request Sent! ✅</p>
                  <p className="text-[10px] text-emerald-600 mt-1 font-bold">Funds will arrive in your account soon.</p>
                </div>
              ) : (
                <button 
                  onClick={handleWithdraw}
                  disabled={payoutStatus === 'LOADING' || !withdrawAmount || parseFloat(withdrawAmount) < 100 || parseFloat(withdrawAmount) > profile.digitalBalance}
                  className="w-full bg-black text-white font-black uppercase tracking-[0.2em] py-5 rounded-[2rem] shadow-xl disabled:opacity-50 active:scale-95 transition-all flex items-center justify-center space-x-3"
                >
                  {payoutStatus === 'LOADING' ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Confirm Withdrawal'}
                </button>
              )}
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
      
      <ChatSystem isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} senderRole="DRIVER" receiverName={passengerProfile.name} messages={chatMessages} onSendMessage={onSendMessage} />
      <SafetyCenter isOpen={isSafetyOpen} onClose={() => setIsSafetyOpen(false)} emergencyContact={profile.emergencyContact} rideId={activeRide?.id} />
    </div>
  );
};

export default DriverUI;
