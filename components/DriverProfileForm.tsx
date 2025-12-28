
import React, { useState } from 'react';
import { DriverProfile, VerificationStatus, MoroccanBank, MOROCCAN_BANKS, VehicleType } from '../types';
import { auditDriverDocuments } from '../services/gemini';

interface DriverProfileFormProps {
  profile: DriverProfile;
  onSave?: (profile: DriverProfile) => void;
  onCancel: () => void;
}

const DriverProfileForm: React.FC<DriverProfileFormProps> = ({ profile, onSave, onCancel }) => {
  const [formData, setFormData] = useState<DriverProfile>(profile);
  const [activeTab, setActiveTab] = useState<'INFO' | 'VEHICLE' | 'DOCS' | 'FINANCE'>('INFO');
  const [isVerifying, setIsVerifying] = useState(false);
  
  const handleImageUpload = (key: keyof DriverProfile['documents'], e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          documents: { ...prev.documents, [key]: reader.result as string }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const submitForReview = async () => {
    setIsVerifying(true);
    // Simulate real-time Moroccan document analysis via Gemini
    const res = await auditDriverDocuments(formData.documents, { name: formData.name, dob: formData.birthDate });
    
    const updatedProfile: DriverProfile = {
      ...formData,
      status: 'PENDING_APPROVAL',
      verification: {
        ...formData.verification,
        cinFront: formData.documents.cinFrontUrl ? 'PENDING' : 'MISSING',
        cinBack: formData.documents.cinBackUrl ? 'PENDING' : 'MISSING',
        license: formData.documents.licenseFrontUrl ? 'PENDING' : 'MISSING',
        licenseBack: formData.documents.licenseBackUrl ? 'PENDING' : 'MISSING',
        registration: formData.documents.registrationUrl ? 'PENDING' : 'MISSING',
        insurance: formData.documents.insuranceUrl ? 'PENDING' : 'MISSING',
        inspection: formData.documents.inspectionUrl ? 'PENDING' : 'MISSING',
      }
    };
    
    onSave?.(updatedProfile);
    setIsVerifying(false);
  };

  const DocSlot = ({ label, id, value, status }: { label: string, id: keyof DriverProfile['documents'], value?: string, status: string }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <p className="text-[10px] font-black uppercase text-gray-400 tracking-wider">{label}</p>
        <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}>
          {status}
        </span>
      </div>
      <button 
        onClick={() => document.getElementById(id)?.click()}
        className={`w-full aspect-video rounded-3xl border-2 border-dashed flex flex-col items-center justify-center transition-all overflow-hidden relative group ${value ? 'border-emerald-500 bg-emerald-50/20' : 'border-gray-200 bg-gray-50 hover:border-emerald-300'}`}
      >
        {value ? (
          <img src={value} className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center space-y-2">
            <span className="text-3xl opacity-30 group-hover:scale-110 transition-transform">📸</span>
            <span className="text-[9px] font-black text-gray-400 uppercase">Tap to Capture</span>
          </div>
        )}
        <input type="file" id={id} hidden capture="environment" onChange={e => handleImageUpload(id, e)} />
      </button>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[300] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-md h-[90vh] sm:h-auto sm:max-h-[85vh] sm:rounded-[3.5rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom">
        
        {/* Header */}
        <div className="p-8 border-b border-gray-100 flex justify-between items-center">
           <div>
              <h2 className="text-3xl font-black italic tracking-tighter uppercase">Professional <span className="text-emerald-600">Hub</span></h2>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Status: {formData.status.replace('_', ' ')}</p>
           </div>
           <button onClick={onCancel} className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-xl font-black">×</button>
        </div>

        {/* Tab Switcher */}
        <div className="p-2 bg-gray-50 flex space-x-1 mx-8 mt-6 rounded-2xl shadow-inner">
           {(['INFO', 'VEHICLE', 'DOCS', 'FINANCE'] as const).map(tab => (
             <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 py-3 text-[9px] font-black uppercase rounded-xl transition-all ${activeTab === tab ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'}`}>
                {tab}
             </button>
           ))}
        </div>

        <div className="flex-1 overflow-y-auto p-8 scrollbar-hide space-y-8">
           {activeTab === 'INFO' && (
             <div className="space-y-6 animate-in fade-in">
                <div className="flex items-center space-x-6">
                   <div className="w-24 h-24 bg-gray-100 rounded-[2rem] overflow-hidden border-4 border-white shadow-xl">
                      <img src={formData.photoUrl || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" />
                   </div>
                   <div className="flex-1 space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Name (per CIN)</p>
                      <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-50 p-4 rounded-2xl text-sm font-black outline-none border border-transparent focus:border-emerald-500" />
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Birth Date</p>
                      <input type="date" value={formData.birthDate} onChange={e => setFormData({...formData, birthDate: e.target.value})} className="w-full bg-gray-50 p-4 rounded-2xl text-sm font-black outline-none" />
                   </div>
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone</p>
                      <input type="text" value={formData.phoneNumber} disabled className="w-full bg-gray-100 p-4 rounded-2xl text-sm font-black text-gray-400 cursor-not-allowed" />
                   </div>
                </div>
             </div>
           )}

           {activeTab === 'VEHICLE' && (
             <div className="space-y-6 animate-in fade-in">
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Category</p>
                      <select value={formData.vehicle.type} onChange={e => setFormData({...formData, vehicle: {...formData.vehicle, type: e.target.value as VehicleType}})} className="w-full bg-gray-50 p-4 rounded-2xl text-xs font-black outline-none border border-transparent focus:border-emerald-500">
                         <option value="CAR">Private Car</option>
                         <option value="TAXI">Petit Taxi</option>
                         <option value="VAN">Grand Taxi</option>
                         <option value="MOTORCYCLE">Motorcycle</option>
                      </select>
                   </div>
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Plate Number</p>
                      <input type="text" placeholder="12345|A|1" value={formData.vehicle.plate} onChange={e => setFormData({...formData, vehicle: {...formData.vehicle, plate: e.target.value}})} className="w-full bg-gray-50 p-4 rounded-2xl text-sm font-black outline-none border border-transparent focus:border-emerald-500" />
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Brand</p>
                      <input type="text" placeholder="e.g. Dacia" value={formData.vehicle.brand} onChange={e => setFormData({...formData, vehicle: {...formData.vehicle, brand: e.target.value}})} className="w-full bg-gray-50 p-4 rounded-2xl text-sm font-black outline-none border border-transparent focus:border-emerald-500" />
                   </div>
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Model</p>
                      <input type="text" placeholder="e.g. Logan" value={formData.vehicle.model} onChange={e => setFormData({...formData, vehicle: {...formData.vehicle, model: e.target.value}})} className="w-full bg-gray-50 p-4 rounded-2xl text-sm font-black outline-none border border-transparent focus:border-emerald-500" />
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Year</p>
                      <input type="number" value={formData.vehicle.year} onChange={e => setFormData({...formData, vehicle: {...formData.vehicle, year: parseInt(e.target.value)}})} className="w-full bg-gray-50 p-4 rounded-2xl text-sm font-black outline-none" />
                   </div>
                   <div className="space-y-2">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Seats</p>
                      <input type="number" value={formData.vehicle.seats} onChange={e => setFormData({...formData, vehicle: {...formData.vehicle, seats: parseInt(e.target.value)}})} className="w-full bg-gray-50 p-4 rounded-2xl text-sm font-black outline-none" />
                   </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl flex items-center justify-between">
                   <span className="text-[10px] font-black text-gray-900 uppercase">Air Conditioning</span>
                   <button onClick={() => setFormData({...formData, vehicle: {...formData.vehicle, hasAC: !formData.vehicle.hasAC}})} className={`w-14 h-8 rounded-full transition-all relative ${formData.vehicle.hasAC ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                      <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-all ${formData.vehicle.hasAC ? 'right-1' : 'left-1'}`} />
                   </button>
                </div>
             </div>
           )}

           {activeTab === 'DOCS' && (
             <div className="space-y-8 animate-in fade-in pb-4">
                <div className="space-y-4">
                   <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest border-l-4 border-emerald-500 pl-3">Identity (CIN)</p>
                   <div className="grid grid-cols-2 gap-4">
                      <DocSlot label="CIN Front" id="cinFrontUrl" value={formData.documents.cinFrontUrl} status={formData.verification.cinFront} />
                      <DocSlot label="CIN Back" id="cinBackUrl" value={formData.documents.cinBackUrl} status={formData.verification.cinBack} />
                   </div>
                </div>
                <div className="space-y-4">
                   <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest border-l-4 border-emerald-500 pl-3">Professional License</p>
                   <div className="grid grid-cols-2 gap-4">
                      <DocSlot label="License Front" id="licenseFrontUrl" value={formData.documents.licenseFrontUrl} status={formData.verification.license} />
                      <DocSlot label="License Back" id="licenseBackUrl" value={formData.documents.licenseBackUrl} status={formData.verification.licenseBack} />
                   </div>
                </div>
                <div className="space-y-4">
                   <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest border-l-4 border-emerald-500 pl-3">Vehicle Papers</p>
                   <div className="space-y-4">
                      <DocSlot label="Carte Grise (Registration)" id="registrationUrl" value={formData.documents.registrationUrl} status={formData.verification.registration} />
                      <div className="grid grid-cols-2 gap-4">
                         <DocSlot label="Assurance" id="insuranceUrl" value={formData.documents.insuranceUrl} status={formData.verification.insurance} />
                         <DocSlot label="Visite Technique" id="inspectionUrl" value={formData.documents.inspectionUrl} status={formData.verification.inspection} />
                      </div>
                   </div>
                </div>
             </div>
           )}

           {activeTab === 'FINANCE' && (
             <div className="space-y-6 animate-in fade-in">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Preferred Bank (Morocco)</p>
                <select value={formData.bankAccount?.bankName} onChange={e => setFormData({...formData, bankAccount: {...formData.bankAccount!, bankName: e.target.value as MoroccanBank}})} className="w-full bg-gray-50 p-5 rounded-[2rem] font-black text-sm outline-none border border-transparent focus:border-emerald-500">
                   {MOROCCAN_BANKS.map(bank => <option key={bank} value={bank}>{bank}</option>)}
                </select>
                <input placeholder="RIB (24 digits)" value={formData.bankAccount?.rib} onChange={e => setFormData({...formData, bankAccount: {...formData.bankAccount!, rib: e.target.value}})} className="w-full bg-gray-50 p-5 rounded-[2rem] font-black text-sm outline-none border border-transparent focus:border-emerald-500" />
                <div className="bg-emerald-50 p-6 rounded-[2.5rem] border border-emerald-100 flex items-center space-x-4">
                   <span className="text-2xl">💡</span>
                   <p className="text-[10px] font-bold text-emerald-800 leading-relaxed uppercase">Direct transfers are processed every Tuesday morning to your local bank.</p>
                </div>
             </div>
           )}
        </div>

        {/* Footer Actions */}
        <div className="p-8 border-t border-gray-100 flex space-x-3">
           <button onClick={onCancel} className="flex-1 bg-gray-50 text-gray-400 font-black py-6 rounded-[2rem] uppercase tracking-widest text-[11px] active:scale-95 transition-all">Cancel</button>
           <button 
            disabled={isVerifying}
            onClick={activeTab === 'DOCS' ? submitForReview : () => onSave?.(formData)}
            className="flex-[2] bg-emerald-600 text-white font-black py-6 rounded-[2rem] uppercase tracking-widest text-[11px] shadow-2xl shadow-emerald-100 active:scale-95 transition-all border-t border-white/20"
           >
              {isVerifying ? (
                <div className="flex items-center justify-center space-x-2">
                   <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                   <span>Analyzing...</span>
                </div>
              ) : activeTab === 'DOCS' ? 'Submit for Review' : 'Save Changes'}
           </button>
        </div>
      </div>
    </div>
  );
};

export default DriverProfileForm;
