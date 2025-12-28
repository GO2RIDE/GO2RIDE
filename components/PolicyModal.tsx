
import React from 'react';

export type PolicyType = 'TERMS' | 'PRIVACY' | 'SAFETY' | 'COMMUNITY';

interface PolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: PolicyType;
}

const PolicyModal: React.FC<PolicyModalProps> = ({ isOpen, onClose, type }) => {
  if (!isOpen) return null;

  const content = {
    TERMS: {
      title: "Terms of Service",
      sections: [
        {
          h: "1. Acceptance of Terms",
          p: "By using GO2RIDE Morocco, you agree to comply with these terms and all applicable Moroccan transport laws. This service facilitates connections between passengers and independent drivers."
        },
        {
          h: "2. Payments & Fees",
          p: "All trip payments are currently CASH ONLY (Moroccan Dirhams - MAD). Drivers are responsible for paying a 10% platform fee to GO2RIDE to maintain access to the service."
        },
        {
          h: "3. Cancellation Policy",
          p: "To maintain service quality, users (Passengers or Drivers) who cancel more than 10 rides within a 24-hour window will be automatically flagged and suspended from the platform for 24 hours."
        },
        {
          h: "4. Liability",
          p: "GO2RIDE is a technology provider and does not own vehicles. Drivers are independent contractors responsible for their own insurance and driving conduct under Moroccan law."
        }
      ]
    },
    PRIVACY: {
      title: "Privacy Policy",
      sections: [
        {
          h: "1. Data Collection",
          p: "We collect your phone number, name, and real-time location data to provide trip matching and safety features."
        },
        {
          h: "2. Location Tracking",
          p: "Background location tracking is used for active rides to ensure passenger safety and accurate fare calculation. This data is not shared with third parties for marketing."
        },
        {
          h: "3. Communication",
          p: "By registering, you consent to receive OTP codes and trip-related notifications via SMS, WhatsApp, or voice calls."
        }
      ]
    },
    SAFETY: {
      title: "Safety Standards",
      sections: [
        {
          h: "1. SOS Feature",
          p: "The in-app SOS button allows immediate access to Moroccan emergency services (19, 177, 15) and notifies your trusted contact."
        },
        {
          h: "2. Driver Verification",
          p: "All drivers must upload a valid Moroccan license, insurance, and vehicle registration. GO2RIDE performs manual verification of these documents."
        }
      ]
    },
    COMMUNITY: {
      title: "Community Guidelines",
      sections: [
        {
          h: "1. Mutual Respect",
          p: "Respect between drivers and passengers is mandatory. Use of offensive language or harassment will result in immediate account termination."
        },
        {
          h: "2. Punctuality",
          p: "Passengers should be ready at the pickup point. Drivers should follow the GPS route provided to avoid disputes."
        }
      ]
    }
  };

  const activePolicy = content[type];

  return (
    <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-lg h-[90vh] sm:h-auto sm:max-h-[80vh] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-emerald-50/50">
          <div>
            <h2 className="text-2xl font-black text-gray-900 leading-tight">{activePolicy.title}</h2>
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">GO2RIDE Morocco Legal</p>
          </div>
          <button onClick={onClose} className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
          {activePolicy.sections.map((section, idx) => (
            <div key={idx} className="space-y-2">
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight">{section.h}</h3>
              <p className="text-sm text-gray-600 leading-relaxed font-medium">{section.p}</p>
            </div>
          ))}
          
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mt-8">
            <p className="text-xs text-gray-400 font-bold text-center leading-relaxed">
              Last Updated: March 2025<br/>
              GO2RIDE Technologies Morocco SARL<br/>
              Casablanca, Morocco
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 bg-white">
          <button 
            onClick={onClose}
            className="w-full bg-emerald-600 text-white font-black uppercase tracking-widest py-4 rounded-2xl shadow-xl shadow-emerald-100 active:scale-[0.98] transition-all"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};

export default PolicyModal;
