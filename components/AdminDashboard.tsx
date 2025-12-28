
import React, { useState, useMemo } from 'react';
import { RideRequest, AdminCommission, RideStatus, AdminProfile } from '../types';

interface AdminDashboardProps {
  adminProfile: AdminProfile;
  rides: RideRequest[];
  commissions: AdminCommission[];
  onMarkCollected: (id: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ adminProfile, rides, commissions, onMarkCollected }) => {
  const [activeView, setActiveView] = useState<'OVERVIEW' | 'RIDES' | 'FINANCE'>('OVERVIEW');

  const stats = useMemo(() => {
    const totalRevenue = commissions.reduce((sum, c) => sum + c.amount, 0);
    const pendingCommission = commissions.filter(c => !c.collected).reduce((sum, c) => sum + c.amount, 0);
    const collectedCommission = commissions.filter(c => c.collected).reduce((sum, c) => sum + c.amount, 0);
    return { totalRevenue, pendingCommission, collectedCommission };
  }, [commissions]);

  return (
    <div className="h-full bg-gray-50 flex flex-col overflow-hidden">
      <div className="p-8 bg-indigo-950 text-white space-y-6">
        <div className="flex justify-between items-start">
           <div>
              <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none">Admin <span className="text-indigo-400">HQ</span></h2>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mt-1">Network: {adminProfile.name}</p>
           </div>
           <div className="bg-white/10 p-3 rounded-2xl border border-white/5 flex items-center space-x-3 shadow-xl">
              <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-sm font-black">
                 {adminProfile.name.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                 <p className="text-[10px] font-black text-white leading-none">{adminProfile.name}</p>
                 <p className="text-[7px] font-bold text-indigo-300 opacity-60 mt-1 uppercase">ADMIN</p>
              </div>
           </div>
        </div>

        <div className="flex space-x-1 bg-indigo-900/50 p-1 rounded-2xl border border-white/5">
           {(['OVERVIEW', 'RIDES', 'FINANCE'] as const).map(tab => (
             <button 
                key={tab} 
                onClick={() => setActiveView(tab)}
                className={`flex-1 py-3 text-[9px] font-black uppercase rounded-xl transition-all ${activeView === tab ? 'bg-indigo-600 shadow-lg text-white' : 'text-indigo-300 hover:bg-white/5'}`}
             >
                {tab === 'FINANCE' ? 'Fees & Settlement' : tab}
             </button>
           ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
        {activeView === 'OVERVIEW' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-white p-6 rounded-[2.8rem] shadow-sm border border-gray-100 flex flex-col justify-between aspect-square relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 w-20 h-20 bg-emerald-50 rounded-full group-hover:scale-150 transition-transform"></div>
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center text-xl relative z-10">💰</div>
                  <div className="relative z-10">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Fees</p>
                    <h4 className="text-2xl font-black text-gray-900 tracking-tighter">{stats.totalRevenue.toFixed(2)} <span className="text-[10px]">MAD</span></h4>
                  </div>
               </div>
               <div className="bg-white p-6 rounded-[2.8rem] shadow-sm border border-gray-100 flex flex-col justify-between aspect-square relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 w-20 h-20 bg-indigo-50 rounded-full group-hover:scale-150 transition-transform"></div>
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center text-xl relative z-10">🚗</div>
                  <div className="relative z-10">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Live Trips</p>
                    <h4 className="text-2xl font-black text-gray-900 tracking-tighter">{rides.filter(r => !['COMPLETED', 'CANCELLED'].includes(r.status)).length}</h4>
                  </div>
               </div>
            </div>

            <div className="bg-indigo-900 p-8 rounded-[3.5rem] flex items-center justify-between shadow-2xl relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-indigo-800 to-indigo-950"></div>
               <div className="relative z-10 flex items-center space-x-6">
                  <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-[2rem] border border-white/10 flex items-center justify-center text-3xl">💸</div>
                  <div>
                     <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Pending Payouts</p>
                     <h4 className="text-4xl font-black text-white italic tracking-tighter">{stats.pendingCommission.toFixed(2)} MAD</h4>
                  </div>
               </div>
               <button onClick={() => setActiveView('FINANCE')} className="relative z-10 bg-white text-indigo-900 px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl">Audit List</button>
            </div>
          </div>
        )}

        {activeView === 'RIDES' && (
          <div className="space-y-6 animate-in slide-in-from-right duration-500 pb-10">
             <div className="flex justify-between items-center px-4">
                <h4 className="text-xl font-black italic uppercase tracking-tighter">Fleet Log</h4>
                <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full animate-pulse">Live Tracking</span>
             </div>
             <div className="space-y-4">
                {rides.length === 0 ? (
                  <div className="py-24 text-center opacity-20 flex flex-col items-center grayscale bg-white rounded-[3rem] border border-gray-100">
                    <span className="text-6xl mb-4">📭</span>
                    <p className="text-[10px] font-black uppercase tracking-[0.5em]">No activity detected</p>
                  </div>
                ) : (
                  rides.map(r => (
                    <div key={r.id} className="bg-white p-7 rounded-[3rem] border border-gray-100 shadow-sm border-l-8 border-l-indigo-600 flex justify-between items-center">
                       <div className="space-y-1">
                          <p className="text-[10px] font-black text-indigo-600 uppercase">Trip #{r.id.substring(r.id.length-4)}</p>
                          <p className="text-lg font-black text-gray-950 uppercase truncate max-w-[150px]">{r.pickup.split(',')[0]}</p>
                          <p className="text-[8px] font-bold text-gray-400 uppercase">To: {r.destination.split(',')[0]}</p>
                       </div>
                       <div className="text-right">
                          <span className={`block px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest mb-2 ${r.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                             {r.status}
                          </span>
                          <p className="text-xs font-black text-gray-900">{r.fare} MAD</p>
                       </div>
                    </div>
                  ))
                )}
             </div>
          </div>
        )}

        {activeView === 'FINANCE' && (
          <div className="space-y-8 animate-in slide-in-from-left duration-500 pb-10">
             <div className="bg-indigo-950 p-10 rounded-[4rem] text-white shadow-3xl space-y-8 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-black"></div>
                <div className="relative">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-2">Platform Treasury Summary</p>
                  <h3 className="text-6xl font-black italic tracking-tighter leading-none mb-8">{stats.totalRevenue.toFixed(2)} MAD</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                     <div className="bg-white/5 backdrop-blur-xl p-5 rounded-[2.5rem] border border-white/5 shadow-inner">
                        <p className="text-[8px] font-black text-emerald-400 uppercase mb-2 tracking-widest">Collected (Damanecash)</p>
                        <p className="text-2xl font-black text-white italic tracking-tighter">{stats.collectedCommission.toFixed(2)} MAD</p>
                     </div>
                     <div className="bg-white/5 backdrop-blur-xl p-5 rounded-[2.5rem] border border-white/5 shadow-inner">
                        <p className="text-[8px] font-black text-amber-400 uppercase mb-2 tracking-widest">Awaiting Confirmation</p>
                        <p className="text-2xl font-black text-white italic tracking-tighter">{stats.pendingCommission.toFixed(2)} MAD</p>
                     </div>
                  </div>
                </div>
             </div>

             <div className="space-y-4">
                <div className="flex justify-between items-center px-4">
                   <h5 className="text-xs font-black uppercase text-gray-400 tracking-[0.3em] italic">Settlement Ledger</h5>
                   <span className="text-[8px] font-black text-indigo-600 uppercase border border-indigo-100 px-3 py-1 rounded-full bg-white">Audit Required</span>
                </div>

                {commissions.length === 0 ? (
                  <div className="py-24 text-center text-gray-300 uppercase font-black text-[10px] tracking-[0.4em] italic bg-white rounded-[3rem] border border-gray-100">
                     No commission records found
                  </div>
                ) : (
                  commissions.map(c => (
                    <div key={c.id} className={`bg-white p-6 rounded-[3rem] border border-gray-100 flex flex-col space-y-4 shadow-sm border-l-8 ${c.collected ? 'border-l-emerald-500 opacity-60' : 'border-l-amber-500 shadow-lg'}`}>
                       <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-4">
                             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${c.collected ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600 animate-pulse'}`}>
                                {c.collected ? '✅' : '💸'}
                             </div>
                             <div>
                                <p className="text-xl font-black text-gray-950 leading-none mb-1">{c.amount.toFixed(2)} MAD</p>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Driver: {c.driverName || 'Partner'} • ID: {c.driverId}</p>
                             </div>
                          </div>
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{new Date(c.timestamp).toLocaleDateString()}</p>
                       </div>
                       
                       {!c.collected && (
                          <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                             <div className="flex items-center space-x-2">
                                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                                <p className="text-[8px] font-black uppercase tracking-widest text-gray-500">Manual Payment Pending</p>
                             </div>
                             <button 
                                onClick={() => onMarkCollected(c.id)}
                                className="bg-indigo-600 text-white text-[9px] font-black px-6 py-2.5 rounded-xl uppercase tracking-widest shadow-xl active:scale-95 transition-all"
                             >
                                Mark as Collected
                             </button>
                          </div>
                       )}
                    </div>
                  ))
                )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
