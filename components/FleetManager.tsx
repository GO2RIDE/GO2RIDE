
import React, { useState } from 'react';
import { DriverProfile, MaintenanceRecord, FuelLog } from '../types';

interface FleetManagerProps {
  profile: DriverProfile;
  onUpdate: (profile: DriverProfile) => void;
  onClose: () => void;
}

const FleetManager: React.FC<FleetManagerProps> = ({ profile, onUpdate, onClose }) => {
  const [activeTab, setActiveTab] = useState<'HEALTH' | 'FUEL'>('HEALTH');
  const [fuelInput, setFuelInput] = useState({ amount: '', price: '' });

  const addFuelLog = () => {
    const amount = parseFloat(fuelInput.amount);
    const price = parseFloat(fuelInput.price);
    if (!amount || !price) return;

    const newLog: FuelLog = {
      id: Math.random().toString(36).substr(2, 9),
      amount,
      price,
      timestamp: Date.now()
    };

    onUpdate({
      ...profile,
      fuelLogs: [newLog, ...(profile.fuelLogs || [])]
    });
    setFuelInput({ amount: '', price: '' });
  };

  return (
    <div className="fixed inset-0 z-[250] bg-black/90 backdrop-blur-3xl flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md h-[85vh] sm:rounded-[3rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-500">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
           <div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tighter italic">FLEET<span className="text-emerald-600">HUB</span></h2>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Vehicle Health & Ops</p>
           </div>
           <button onClick={onClose} className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-gray-100 flex items-center justify-center text-2xl">×</button>
        </div>

        <div className="p-2 bg-gray-100/50 flex space-x-1 mx-8 mt-6 rounded-2xl">
           <button onClick={() => setActiveTab('HEALTH')} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl transition-all ${activeTab === 'HEALTH' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'}`}>Condition</button>
           <button onClick={() => setActiveTab('FUEL')} className={`flex-1 py-3 text-[10px] font-black uppercase rounded-xl transition-all ${activeTab === 'FUEL' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'}`}>Fuel Log</button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
           {activeTab === 'HEALTH' ? (
             <div className="space-y-6">
                <div className="bg-emerald-950 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-400/10 rounded-full blur-3xl"></div>
                   <p className="text-[10px] font-black uppercase text-emerald-400 mb-4 tracking-widest">Insurance Expiry</p>
                   <h4 className="text-2xl font-black italic">June 20, 2025</h4>
                   <div className="mt-6 w-full h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 w-[70%]" />
                   </div>
                   <p className="text-[8px] font-black uppercase mt-3 opacity-60">Status: Safe Zone</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 space-y-4">
                      <p className="text-[10px] font-black text-gray-400 uppercase">Oil Change</p>
                      <h5 className="text-xl font-black">2,450 km</h5>
                      <span className="inline-block px-3 py-1 bg-amber-100 text-amber-600 text-[8px] font-black rounded-lg uppercase">Remaining</span>
                   </div>
                   <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 space-y-4">
                      <p className="text-[10px] font-black text-gray-400 uppercase">Tires Check</p>
                      <h5 className="text-xl font-black">Normal</h5>
                      <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-600 text-[8px] font-black rounded-lg uppercase">Status OK</span>
                   </div>
                </div>
             </div>
           ) : (
             <div className="space-y-6 animate-in slide-in-from-right">
                <div className="bg-gray-950 p-8 rounded-[2.5rem] text-white shadow-2xl space-y-6">
                   <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">New Fuel Entry</p>
                   <div className="grid grid-cols-2 gap-4">
                      <input type="number" value={fuelInput.amount} onChange={e => setFuelInput({...fuelInput, amount: e.target.value})} placeholder="Amount (L)" className="bg-white/10 p-5 rounded-2xl outline-none text-xl font-black border border-white/5" />
                      <input type="number" value={fuelInput.price} onChange={e => setFuelInput({...fuelInput, price: e.target.value})} placeholder="Price (MAD)" className="bg-white/10 p-5 rounded-2xl outline-none text-xl font-black border border-white/5" />
                   </div>
                   <button onClick={addFuelLog} className="w-full bg-emerald-600 py-5 rounded-[1.8rem] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Add Record</button>
                </div>
                
                <div className="space-y-4">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Monthly History</p>
                   {profile.fuelLogs?.map(log => (
                     <div key={log.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 flex justify-between items-center">
                        <div>
                           <p className="font-black text-lg">{log.amount} Liters</p>
                           <p className="text-[10px] font-bold text-gray-400 uppercase">{new Date(log.timestamp).toLocaleDateString()}</p>
                        </div>
                        <p className="text-xl font-black text-emerald-600">{log.price} MAD</p>
                     </div>
                   ))}
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default FleetManager;
