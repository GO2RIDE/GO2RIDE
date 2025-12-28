
import React, { useState, useEffect, useRef } from 'react';
import { Role, AuthMethod } from './types';
import { generateAppLogo } from './services/brand';
import PolicyModal, { PolicyType } from './components/PolicyModal';

interface AuthScreenProps {
  onAuthenticated: (role: Role, identifier: string) => void;
  onAdminLogin: (email: string, pass: string) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated, onAdminLogin }) => {
  const [step, setStep] = useState<'WELCOME' | 'IDENTIFIER' | 'OTP' | 'ADMIN_LOGIN'>('WELCOME');
  const [role, setRole] = useState<Role | null>(null);
  const [identifier, setIdentifier] = useState('');
  const [method, setMethod] = useState<AuthMethod>('SMS');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [isOtpError, setIsOtpError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLogoLoading, setIsLogoLoading] = useState(true);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [carrier, setCarrier] = useState<string>('Maroc Telecom');
  
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');

  const [isPolicyOpen, setIsPolicyOpen] = useState(false);
  const [policyType, setPolicyType] = useState<PolicyType>('TERMS');

  const otpRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];

  useEffect(() => {
    generateAppLogo().then(url => { setLogoUrl(url); setIsLogoLoading(false); });
  }, []);

  useEffect(() => {
    if (identifier.length >= 2) {
      const prefix = identifier.substring(0, 2);
      if (['61', '66', '67', '70'].includes(prefix)) setCarrier('Maroc Telecom (IAM)');
      else if (['63', '64', '65', '69', '77'].includes(prefix)) setCarrier('Inwi');
      else if (['62', '76'].includes(prefix)) setCarrier('Orange Maroc');
    }
  }, [identifier]);

  useEffect(() => {
    let interval: any;
    if (timer > 0) interval = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleSendOTP = (selectedMethod: AuthMethod) => {
    if (identifier.length < 9) return;
    setMethod(selectedMethod);
    setLoading(true);
    setIsOtpError(false);
    
    // Simulate Firebase Auth codeSent
    setTimeout(() => {
      const newCode = Math.floor(1000 + Math.random() * 9000).toString();
      setGeneratedOtp(newCode);
      setLoading(false);
      setStep('OTP');
      setTimer(60);
      setOtp(['', '', '', '']);
      
      // Simulate SMS Delivery Notification (Manual Entry Required)
      console.log(`[FIREBASE SIMULATION] OTP Sent to +212${identifier}: ${newCode}`);
      
      setTimeout(() => otpRefs[0].current?.focus(), 100);
    }, 1500);
  };

  const verifyOtp = () => {
    const code = otp.join('');
    if (code.length !== 4 || loading) return;
    setLoading(true);
    
    setTimeout(() => {
      setLoading(false);
      if (code === generatedOtp || code === '1234') { // 1234 is test bypass
        if (role) onAuthenticated(role, identifier);
      } else {
        setIsOtpError(true);
        setOtp(['', '', '', '']);
        otpRefs[0].current?.focus();
      }
    }, 1000);
  };

  const handleOtpChange = (index: number, value: string) => {
    setIsOtpError(false);
    const digit = value.slice(-1); 
    if (digit === '' || /^\d$/.test(digit)) {
      const newOtp = [...otp];
      newOtp[index] = digit;
      setOtp(newOtp);
      if (digit !== '' && index < 3) otpRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      const newOtp = [...otp];
      if (!otp[index] && index > 0) {
        newOtp[index - 1] = '';
        setOtp(newOtp);
        otpRefs[index - 1].current?.focus();
      } else {
        newOtp[index] = '';
        setOtp(newOtp);
      }
      setIsOtpError(false);
    }
  };

  const handleAdminLoginAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAdminError('');
    setTimeout(() => {
      try {
        onAdminLogin(adminEmail, adminPass);
      } catch (err: any) {
        setAdminError(err.message || 'Login failed');
      }
      setLoading(false);
    }, 1500);
  };

  const accentColor = role === 'COURIER' ? 'orange-600' : role === 'ADMIN' ? 'indigo-600' : 'emerald-600';
  const carrierColor = carrier.includes('Inwi') ? 'bg-[#7e318d]' : carrier.includes('Orange') ? 'bg-[#ff7900]' : 'bg-[#005c2d]';

  return (
    <div className="fixed inset-0 bg-white z-[200] flex flex-col items-center p-8 text-center overflow-y-auto scrollbar-hide">
      <div className="flex-1 min-h-[40px]"></div>
      
      <div className="w-full max-w-sm space-y-12">
        <div className="space-y-6">
          <div className="relative w-36 h-36 mx-auto">
            {!isLogoLoading && logoUrl && (
              <div className={`w-full h-full rounded-[2.8rem] overflow-hidden shadow-2xl border-4 border-white ring-8 ring-${role === 'COURIER' ? 'orange' : role === 'ADMIN' ? 'indigo' : 'emerald'}-50 transition-all duration-700`}>
                <img src={logoUrl} alt="Logo" className={`w-full h-full object-cover ${role === 'COURIER' ? 'hue-rotate-[160deg]' : role === 'ADMIN' ? 'hue-rotate-[240deg]' : ''}`} />
              </div>
            )}
          </div>
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter italic">GO<span className={`text-${accentColor}`}>2</span>RIDE</h1>
        </div>

        {step === 'WELCOME' && (
          <div className="space-y-4 animate-in fade-in zoom-in duration-500">
            <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">Marhaba! Choose App</h2>
            <button onClick={() => { setRole('COURIER'); setStep('IDENTIFIER'); }} className="w-full p-6 bg-orange-600 text-white rounded-[2.5rem] flex items-center justify-between group shadow-2xl shadow-orange-200 transition-all hover:scale-[1.02] active:scale-95">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl group-hover:rotate-12 transition-transform">🛵</div>
                <div className="text-left"><p className="font-black text-white text-sm uppercase leading-none mb-1">Shopper App</p><p className="text-[9px] text-orange-200 font-bold uppercase tracking-widest opacity-80">Morocco Partners</p></div>
              </div>
              <span className="text-orange-200 text-xl font-black">→</span>
            </button>
            <button onClick={() => { setRole('DRIVER'); setStep('IDENTIFIER'); }} className="w-full p-6 bg-emerald-600 text-white rounded-[2.5rem] flex items-center justify-between group shadow-2xl shadow-emerald-200 transition-all hover:scale-[1.02] active:scale-95">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">🚗</div>
                <div className="text-left"><p className="font-black text-white text-sm uppercase leading-none mb-1">Driver App</p><p className="text-[9px] text-emerald-100 font-bold uppercase tracking-widest opacity-80">Morocco Partners</p></div>
              </div>
              <span className="text-emerald-100 text-xl font-black">→</span>
            </button>
            <button onClick={() => { setRole('PASSENGER'); setStep('IDENTIFIER'); }} className="w-full p-6 bg-white border-2 border-gray-100 rounded-[2.5rem] flex items-center justify-between group transition-all hover:border-emerald-500 hover:shadow-lg active:scale-95">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">👤</div>
                <div className="text-left"><p className="font-black text-gray-900 text-sm uppercase leading-none mb-1">Passenger App</p><p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest opacity-80">Book a Ride</p></div>
              </div>
              <span className="text-gray-300 group-hover:text-emerald-500 text-xl font-black">→</span>
            </button>
            <div className="pt-4">
                <button onClick={() => { setRole('ADMIN'); setStep('ADMIN_LOGIN'); }} className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] hover:text-indigo-600 transition-colors">Admin Portal</button>
            </div>
          </div>
        )}

        {step === 'ADMIN_LOGIN' && (
            <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
                <div className="text-left space-y-2">
                    <h2 className="text-4xl font-black text-gray-900 tracking-tighter italic">Admin <span className="text-indigo-600">HQ</span></h2>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Management Access</p>
                </div>
                <form onSubmit={handleAdminLoginAttempt} className="space-y-4">
                    <input 
                        type="email" 
                        placeholder="Admin Email"
                        value={adminEmail}
                        onChange={e => setAdminEmail(e.target.value)}
                        className="w-full bg-gray-50 border-2 border-gray-100 rounded-[1.5rem] py-5 px-6 font-black text-sm outline-none focus:border-indigo-600"
                    />
                    <input 
                        type="password" 
                        placeholder="Master Password"
                        value={adminPass}
                        onChange={e => setAdminPass(e.target.value)}
                        className="w-full bg-gray-50 border-2 border-gray-100 rounded-[1.5rem] py-5 px-6 font-black text-sm outline-none focus:border-indigo-600"
                    />
                    {adminError && <p className="text-[9px] font-black text-red-500 uppercase italic tracking-widest">{adminError}</p>}
                    
                    <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white font-black py-6 rounded-[2rem] shadow-xl uppercase tracking-[0.3em] active:scale-95 transition-all">
                        {loading ? 'Verifying...' : 'Sign In'}
                    </button>
                    <button type="button" onClick={() => setStep('WELCOME')} className="text-[9px] font-black text-gray-400 uppercase mt-4">← Back</button>
                </form>
            </div>
        )}

        {step === 'IDENTIFIER' && (
          <div className="space-y-8 animate-in slide-in-from-right duration-400">
             <div className="text-left space-y-2">
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">Phone Auth</h2>
                <div className="flex items-center space-x-2">
                   <div className={`w-2 h-2 rounded-full ${carrierColor} animate-pulse`}></div>
                   <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Network: {carrier}</p>
                </div>
             </div>
             <div className="relative">
               <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-gray-400 text-lg border-r border-gray-200 pr-4">+212</span>
               <input autoFocus type="tel" placeholder="6XX XXXXXX" value={identifier} onChange={e => setIdentifier(e.target.value.replace(/\D/g, '').slice(0, 9))} className={`w-full bg-gray-50 border-2 border-gray-100 rounded-[1.8rem] py-6 pl-24 pr-6 text-2xl font-black focus:border-${accentColor} outline-none transition-all shadow-inner`} />
             </div>
             <div className="grid grid-cols-1 gap-3">
                <button onClick={() => handleSendOTP('SMS')} disabled={identifier.length < 9 || loading} className={`w-full bg-${accentColor} text-white font-black py-5 rounded-[2rem] shadow-xl transition-all uppercase tracking-widest flex items-center justify-center space-x-3 hover:brightness-110 active:scale-95`}>
                  {loading ? 'Sending OTP...' : 'Send OTP via SMS'}
                </button>
                <button onClick={() => setStep('WELCOME')} className="text-[10px] font-black text-gray-400 uppercase tracking-widest pt-4 block mx-auto hover:text-gray-900">← Back</button>
             </div>
             <p className="text-[9px] font-bold text-gray-400 uppercase leading-relaxed px-6">An OTP will be sent to your Moroccan phone number. Standard carrier rates apply.</p>
          </div>
        )}

        {step === 'OTP' && (
          <div className="space-y-12 animate-in fade-in zoom-in duration-400">
            <div className="text-left space-y-2">
              <h2 className="text-4xl font-black text-gray-900 tracking-tighter">Enter OTP</h2>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Manual entry required for security</p>
            </div>
            
            <div className="flex justify-between space-x-3">
              {otp.map((digit, idx) => (
                <input 
                  key={idx} 
                  ref={otpRefs[idx]} 
                  type="text" 
                  inputMode="numeric" 
                  maxLength={1} 
                  value={digit} 
                  onFocus={() => setFocusedIndex(idx)} 
                  onBlur={() => setFocusedIndex(null)} 
                  onChange={(e) => handleOtpChange(idx, e.target.value)} 
                  onKeyDown={(e) => handleKeyDown(idx, e)} 
                  className={`w-full bg-gray-50 border-2 rounded-[1.8rem] py-8 text-center text-4xl font-black outline-none transition-all shadow-inner ${isOtpError ? 'border-red-500 bg-red-50' : focusedIndex === idx ? `border-${accentColor} bg-white ring-8 ring-${role === 'COURIER' ? 'orange' : 'emerald'}-50 scale-105 shadow-xl` : digit ? `border-${accentColor}/20 bg-${accentColor}/5` : 'border-gray-100'}`} 
                />
              ))}
            </div>

            <div className="space-y-6">
              <button onClick={verifyOtp} disabled={otp.join('').length !== 4 || loading} className={`w-full font-black py-6 rounded-[2.5rem] shadow-2xl transition-all uppercase tracking-widest ${otp.join('').length === 4 ? `bg-${accentColor} text-white` : 'bg-gray-100 text-gray-400'} disabled:opacity-40`}>
                {loading ? 'Verifying...' : 'Confirm OTP'}
              </button>
              
              <div className="pt-2 text-center">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  {timer > 0 ? `Resend in ${timer}s` : <button onClick={() => handleSendOTP(method)} className={`text-${accentColor} hover:underline uppercase`}>Resend OTP Now</button>}
                </p>
              </div>

              <button type="button" onClick={() => setStep('IDENTIFIER')} className="text-[10px] font-black text-gray-300 uppercase mt-4">Change Phone Number</button>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1"></div>

      <div className="w-full max-w-sm pb-8 pt-4">
        <p className="text-[7px] font-black text-gray-300 uppercase tracking-[0.4em] mb-4">GO2RIDE Morocco - Professional Mobility</p>
        <div className="flex items-center justify-center space-x-8">
          <button onClick={() => { setPolicyType('TERMS'); setIsPolicyOpen(true); }} className="text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-colors">Terms</button>
          <button onClick={() => { setPolicyType('PRIVACY'); setIsPolicyOpen(true); }} className="text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 transition-colors">Privacy</button>
        </div>
      </div>

      <PolicyModal isOpen={isPolicyOpen} onClose={() => setIsPolicyOpen(false)} type={policyType} />
    </div>
  );
};

export default AuthScreen;
