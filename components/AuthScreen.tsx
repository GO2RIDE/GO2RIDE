
import React, { useState, useEffect, useRef } from 'react';
import { Role, AuthMethod } from '../types';
import { generateAppLogo } from '../services/brand';
import PolicyModal, { PolicyType } from './PolicyModal';

interface AuthScreenProps {
  onAuthenticated: (role: Role, identifier: string) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [step, setStep] = useState<'ROLE' | 'IDENTIFIER' | 'METHOD' | 'OTP'>('ROLE');
  const [role, setRole] = useState<Role | null>(null);
  const [identifier, setIdentifier] = useState('');
  const [method, setMethod] = useState<AuthMethod>('SMS');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [isOtpError, setIsOtpError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [isLogoLoading, setIsLogoLoading] = useState(true);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [simulatedNotification, setSimulatedNotification] = useState<{show: boolean, msg: string}>({ show: false, msg: '' });
  
  // Policy Modal State
  const [isPolicyOpen, setIsPolicyOpen] = useState(false);
  const [policyType, setPolicyType] = useState<PolicyType>('TERMS');

  const otpRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  useEffect(() => {
    generateAppLogo().then(url => {
      setLogoUrl(url);
      setIsLogoLoading(false);
    });
  }, []);

  useEffect(() => {
    let interval: any;
    if (timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // Automatic login trigger when OTP is fully entered
  useEffect(() => {
    const code = otp.join('');
    if (code.length === 4 && !loading && step === 'OTP' && !isOtpError) {
      verifyOtp();
    }
  }, [otp, step]);

  const handleSendOTP = (selectedMethod?: AuthMethod) => {
    const currentMethod = selectedMethod || method;
    setMethod(currentMethod);
    setLoading(true);
    setIsOtpError(false);
    
    setTimeout(() => {
      setLoading(false);
      setStep('OTP');
      setTimer(60);
      setOtp(['', '', '', '']);
      const msg = `GO2RIDE: Your verification code is 1234. Marhaba!`;
      setSimulatedNotification({ show: true, msg });
      setTimeout(() => setSimulatedNotification({ show: false, msg: '' }), 6000);
      setTimeout(() => otpRefs[0].current?.focus(), 100);
    }, 1500);
  };

  const handleOtpChange = (index: number, value: string) => {
    setIsOtpError(false);
    
    // Handle pasting
    if (value.length > 1 && /^\d+$/.test(value)) {
      const pastedData = value.split('').slice(0, 4);
      const newOtp = [...otp];
      pastedData.forEach((char, i) => { if (index + i < 4) newOtp[index + i] = char; });
      setOtp(newOtp);
      const nextFocus = Math.min(index + pastedData.length, 3);
      otpRefs[nextFocus].current?.focus();
      return;
    }

    // Handle single digit entry or replacement
    const digit = value.slice(-1); // Get the last character typed
    if (digit === '' || /^\d$/.test(digit)) {
      const newOtp = [...otp];
      newOtp[index] = digit;
      setOtp(newOtp);

      // Move focus forward if a digit was entered
      if (digit !== '' && index < 3) {
        otpRefs[index + 1].current?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        // Field is empty, move focus back and clear previous
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
        otpRefs[index - 1].current?.focus();
      } else {
        // Field has value, clear it but stay here
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
      }
      setIsOtpError(false);
    }
  };

  const verifyOtp = () => {
    const code = otp.join('');
    if (code.length !== 4 || loading) return;
    setLoading(true);
    setIsOtpError(false);
    setTimeout(() => {
      setLoading(false);
      if (code === '1234') {
        if (role) onAuthenticated(role, identifier);
      } else {
        setIsOtpError(true);
        // Visual feedback: brief delay before clearing
        setTimeout(() => {
          setOtp(['', '', '', '']);
          otpRefs[0].current?.focus();
        }, 500);
      }
    }, 1200);
  };

  const openPolicy = (type: PolicyType) => {
    setPolicyType(type);
    setIsPolicyOpen(true);
  };

  return (
    <div className="fixed inset-0 bg-white z-[200] flex flex-col items-center p-6 text-center overflow-y-auto">
      {simulatedNotification.show && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-black/95 text-white p-4 rounded-3xl shadow-2xl z-[300] flex items-center space-x-3 animate-in slide-in-from-top duration-500 border border-white/10">
          <div className="bg-emerald-500 w-2 h-2 rounded-full animate-pulse"></div>
          <p className="text-xs font-black leading-tight flex-1 text-left tracking-tight">{simulatedNotification.msg}</p>
        </div>
      )}

      <div className="flex-1 min-h-[40px]"></div>
      
      <div className="w-full max-sm space-y-8 py-6">
        <div className="space-y-6">
          <div className="relative w-40 h-40 mx-auto">
            {isLogoLoading ? (
              <div className="w-full h-full bg-gray-50 rounded-[3rem] flex items-center justify-center animate-pulse border-2 border-dashed border-gray-100">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : logoUrl ? (
              <div className="w-full h-full rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white ring-8 ring-emerald-50">
                <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
              </div>
            ) : null}
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter">GO<span className="text-emerald-600">2</span>RIDE</h1>
        </div>

        {step === 'ROLE' && (
          <div className="space-y-3">
            <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">Marhaba! Choose your entrance</h2>
            <button onClick={() => { setRole('PASSENGER'); setStep('IDENTIFIER'); }} className="w-full p-5 bg-white border-2 border-gray-100 rounded-[2.5rem] flex items-center space-x-5 hover:border-emerald-500 transition-all hover:shadow-xl group">
              <span className="text-2xl group-hover:scale-110 transition-transform">🚕</span>
              <div className="text-left"><p className="font-black text-gray-900 text-sm uppercase">Ride Client</p><p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Login to Ride</p></div>
            </button>
            <button onClick={() => { setRole('DELIVERY_CLIENT'); setStep('IDENTIFIER'); }} className="w-full p-5 bg-white border-2 border-emerald-50 rounded-[2.5rem] flex items-center space-x-5 hover:border-emerald-600 transition-all hover:shadow-xl group ring-4 ring-emerald-50/50">
              <span className="text-2xl group-hover:scale-110 transition-transform">🛍️</span>
              <div className="text-left"><p className="font-black text-emerald-900 text-sm uppercase">Shopping Client</p><p className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest">Order from stores</p></div>
            </button>
            <button onClick={() => { setRole('DRIVER'); setStep('IDENTIFIER'); }} className="w-full p-5 bg-white border-2 border-gray-100 rounded-[2.5rem] flex items-center space-x-5 hover:border-emerald-500 transition-all hover:shadow-xl group">
              <span className="text-2xl group-hover:scale-110 transition-transform">🚗</span>
              <div className="text-left"><p className="font-black text-gray-900 text-sm uppercase">Driver Partner</p><p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Drive & Earn</p></div>
            </button>
            <button onClick={() => { setRole('COURIER'); setStep('IDENTIFIER'); }} className="w-full p-5 bg-white border-2 border-gray-100 rounded-[2.5rem] flex items-center space-x-5 hover:border-orange-500 transition-all hover:shadow-xl group">
              <span className="text-2xl group-hover:scale-110 transition-transform">🛵</span>
              <div className="text-left"><p className="font-black text-gray-900 text-sm uppercase">Shopper Partner</p><p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Earn by shopping</p></div>
            </button>
          </div>
        )}

        {step === 'OTP' && (
          <div className="space-y-10 animate-in fade-in zoom-in duration-300">
            <div className="text-left space-y-2">
              <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Security Check</h2>
              <p className="text-sm font-medium text-gray-400">Enter the code sent via {method}.</p>
            </div>

            <div className={`flex justify-between space-x-3 ${isOtpError ? 'animate-shake' : ''}`}>
              {otp.map((digit, idx) => (
                <input 
                  key={idx}
                  ref={otpRefs[idx]}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={digit}
                  onFocus={() => setFocusedIndex(idx)}
                  onBlur={() => setFocusedIndex(null)}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className={`w-full bg-gray-50 border-2 rounded-2xl py-6 text-center text-4xl font-black outline-none transition-all shadow-inner
                    ${isOtpError 
                      ? 'border-red-500 bg-red-50 text-red-600 ring-4 ring-red-100' 
                      : focusedIndex === idx
                        ? 'border-emerald-500 bg-white ring-8 ring-emerald-50 scale-105 shadow-xl translate-y-[-4px]'
                        : digit 
                          ? 'border-emerald-200 bg-emerald-50/30 text-emerald-900'
                          : 'border-gray-100 text-gray-900 hover:border-emerald-200'
                    }`}
                />
              ))}
            </div>

            <div className="space-y-6">
              {isOtpError && (
                <div className="p-3 bg-red-50 rounded-xl border border-red-100 animate-bounce">
                  <p className="text-red-600 text-[10px] font-black uppercase tracking-widest">Invalid Verification Code</p>
                  <p className="text-[8px] text-red-400 font-bold mt-1 uppercase">Try 1234 to proceed</p>
                </div>
              )}
              
              <button 
                onClick={verifyOtp} 
                disabled={otp.join('').length !== 4 || loading}
                className={`w-full font-black py-5 rounded-[1.5rem] shadow-2xl active:scale-95 transition-all uppercase tracking-widest flex items-center justify-center space-x-3
                  ${otp.join('').length === 4 
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700' 
                    : 'bg-gray-100 text-gray-400'
                  } disabled:opacity-40`}
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify & Login</span>
                )}
              </button>

              <div className="pt-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  {timer > 0 ? `Resend in ${timer}s` : (
                    <button onClick={() => handleSendOTP()} className="text-emerald-600 hover:underline">Resend Code</button>
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 'IDENTIFIER' && (
          <form onSubmit={(e) => {e.preventDefault(); handleSendOTP();}} className="space-y-8 animate-in slide-in-from-right duration-300">
             <div className="text-left space-y-2">
                <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Your Identity</h2>
                <p className="text-sm font-medium text-gray-400">Enter your Moroccan phone number.</p>
             </div>
             <div className="relative">
               <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-gray-400 text-lg border-r border-gray-200 pr-4">+212</span>
               <input 
                autoFocus 
                type="tel" 
                placeholder="6XX XXXXXX" 
                value={identifier} 
                onChange={e => setIdentifier(e.target.value.replace(/\D/g, '').slice(0, 9))} 
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-[1.5rem] py-5 pl-24 pr-6 text-xl font-black focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50 outline-none transition-all shadow-inner" 
               />
             </div>
             <div className="flex space-x-3">
                <button type="button" onClick={() => setStep('ROLE')} className="w-20 bg-gray-100 text-gray-400 font-black rounded-[1.5rem] text-xl active:scale-90 transition-transform">←</button>
                <button type="submit" disabled={identifier.length < 9 || loading} className="flex-1 bg-emerald-600 text-white font-black py-5 rounded-[1.5rem] shadow-xl transition-all uppercase tracking-widest hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-40">
                  {loading ? 'Processing...' : 'Request Code'}
                </button>
             </div>
          </form>
        )}
      </div>

      <div className="flex-1"></div>

      {/* Terms and Privacy Footer */}
      <div className="w-full max-sm pb-8 pt-4">
        <div className="flex items-center justify-center space-x-6">
          <button 
            onClick={() => openPolicy('TERMS')}
            className="flex items-center space-x-2 group"
          >
            <span className="text-xl opacity-40 group-hover:opacity-100 transition-opacity">📄</span>
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] group-hover:text-emerald-600 transition-colors">Terms</span>
          </button>
          <div className="w-1 h-1 bg-gray-200 rounded-full"></div>
          <button 
            onClick={() => openPolicy('PRIVACY')}
            className="flex items-center space-x-2 group"
          >
            <span className="text-xl opacity-40 group-hover:opacity-100 transition-opacity">🛡️</span>
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] group-hover:text-emerald-600 transition-colors">Privacy</span>
          </button>
        </div>
        <p className="text-[7px] font-bold text-gray-300 uppercase tracking-[0.3em] mt-6">
          GO2RIDE Technologies Morocco SARL © 2025
        </p>
      </div>

      <PolicyModal 
        isOpen={isPolicyOpen} 
        onClose={() => setIsPolicyOpen(false)} 
        type={policyType} 
      />

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake { animation: shake 0.2s cubic-bezier(.36,.07,.19,.97) both; animation-iteration-count: 2; }
      `}</style>
    </div>
  );
};

export default AuthScreen;
