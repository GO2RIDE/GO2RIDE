
import React, { useState, useEffect, useRef } from 'react';
import { Role, RideRequest, DriverProfile, PassengerProfile, ChatMessage, AuthState, RideStatus, RideType, Transaction, AdminCommission, AdminProfile } from './types';
import PassengerUI from './PassengerUI';
import DriverUI from './DriverUI';
import ShopperUI from './ShopperUI';
import AuthScreen from './AuthScreen';
import AdminDashboard from './components/AdminDashboard';
import AISupport from './components/AISupport';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({ isAuthenticated: false, role: null });
  const [role, setRole] = useState<Role>('PASSENGER');
  const [pendingRides, setPendingRides] = useState<RideRequest[]>([]);
  const [activeRide, setActiveRide] = useState<RideRequest | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [adminUser, setAdminUser] = useState<AdminProfile | null>(null);
  const [allRides, setAllRides] = useState<RideRequest[]>([]);
  const [adminCommissions, setAdminCommissions] = useState<AdminCommission[]>([]);
  
  const dispatchTimerRef = useRef<any>(null);

  const [passengerProfile, setPassengerProfile] = useState<PassengerProfile>({
    name: 'Yassine Alami',
    phoneNumber: '+212 612-345678',
    totalRides: 12,
    rating: 4.8,
    emergencyContact: { name: 'Police Morocco', phone: '19' },
    favoriteLocations: [
      { label: 'Work', address: 'Twin Center, Casablanca' },
      { label: 'Home', address: 'Hay Hassani, Casablanca' }
    ],
    preferredDrivers: [],
    cancelCount: 0,
    flaggedUntil: 0,
    lastCancelReset: Date.now()
  });

  const [driverProfile, setDriverProfile] = useState<DriverProfile>({
    id: 'dr_001',
    name: 'Ahmed Mansour',
    phoneNumber: '+212 600-000002',
    photoUrl: 'https://i.pravatar.cc/150?u=ahmed',
    birthDate: '1995-01-15',
    status: 'APPROVED',
    isAvailable: true,
    vehicle: {
      type: 'CAR', brand: 'Dacia', model: 'Logan', year: 2021, color: 'Silver', plate: '12345|B|6', seats: 4, hasAC: true,
      fuelConsumption: 8.0 // 8 liters per 100km
    },
    experienceYears: 5,
    rating: 4.9,
    totalRides: 1240,
    creditBalance: 150,
    withdrawableBalance: 420,
    digitalBalance: -15.50,
    dailyEarnings: 0,
    dailyGoal: 500,
    totalPlatformFeesPaid: 2150,
    payoutHistory: [],
    maintenance: [],
    fuelLogs: [],
    emergencyContact: { name: 'Safety Line', phone: '19' },
    verification: { 
      license: 'VERIFIED', licenseBack: 'VERIFIED', cinFront: 'VERIFIED', cinBack: 'VERIFIED',
      selfie: 'VERIFIED', insurance: 'VERIFIED', registration: 'VERIFIED', inspection: 'VERIFIED' 
    },
    documents: { selfieUrl: 'https://i.pravatar.cc/150?u=ahmed' },
    cancelCount: 0, 
    flaggedUntil: 0, 
    lastCancelReset: Date.now(),
    isLuxuryQualified: true,
    reviews: [{ id: 'rev1', rating: 5, comment: 'Very professional.', passengerName: 'Meryem B.', timestamp: Date.now() }]
  });

  /**
   * Calculate fuel based on distance and vehicle consumption
   * consumptionPer100 is Liters per 100km
   */
  const calculateFuel = (distanceKm: number, consumptionPer100: number): number => {
    return parseFloat(((distanceKm * consumptionPer100) / 100).toFixed(2));
  };

  const handlePayCommissions = (driverId: string) => {
    const unpaid = adminCommissions.filter(c => c.driverId === driverId && !c.collected);
    const totalToPay = unpaid.reduce((sum, c) => sum + c.amount, 0);
    if (totalToPay === 0 && driverProfile.digitalBalance >= 0) return;
    const balanceDebt = driverProfile.digitalBalance < 0 ? Math.abs(driverProfile.digitalBalance) : 0;
    const finalAmount = totalToPay + balanceDebt;
    setAdminCommissions(prev => prev.map(c => (c.driverId === driverId) ? { ...c, collected: true } : c));
    setDriverProfile(prev => {
      const newTransaction: Transaction = {
        id: `pay_${Date.now()}`,
        type: 'REFILL',
        amount: finalAmount,
        status: 'COMPLETED',
        date: Date.now(),
        description: `Damanecash: Settled Owed Platform Fees`
      };
      return { ...prev, digitalBalance: 0, payoutHistory: [newTransaction, ...prev.payoutHistory] };
    });
  };

  const handleCancelRide = (reason: string, cancelledBy: Role) => {
    if (!activeRide) return;
    clearTimeout(dispatchTimerRef.current);
    const updatedRide: RideRequest = { ...activeRide, status: 'CANCELLED', cancelledBy, cancelReason: reason };
    setAllRides(prev => [updatedRide, ...prev.filter(r => r.id !== activeRide.id)]);
    const isLateCancel = (Date.now() - activeRide.createdAt) > 120000;
    const isDriverCheat = reason === 'DRIVER_ASKED_ME_TO_CANCEL';
    const SUSPENSION_WINDOW = 24 * 60 * 60 * 1000;
    if (cancelledBy === 'PASSENGER') {
      setPassengerProfile(prev => {
        const now = Date.now();
        let newCount = prev.cancelCount + 1;
        let newFlagged = prev.flaggedUntil;
        if (now - prev.lastCancelReset > SUSPENSION_WINDOW) { newCount = 1; prev.lastCancelReset = now; }
        if (newCount >= 10) newFlagged = now + SUSPENSION_WINDOW;
        return { ...prev, cancelCount: newCount, flaggedUntil: newFlagged };
      });
    }
    if (cancelledBy === 'DRIVER' || isDriverCheat) {
      setDriverProfile(prev => {
        const now = Date.now();
        let newCount = prev.cancelCount + 1;
        let newFlagged = prev.flaggedUntil;
        if (now - prev.lastCancelReset > SUSPENSION_WINDOW) { newCount = 1; prev.lastCancelReset = now; }
        if (newCount >= 10) newFlagged = now + SUSPENSION_WINDOW;
        let newBalance = prev.digitalBalance;
        const newHistory = [...prev.payoutHistory];
        if (isDriverCheat || isLateCancel) {
          const platformFee = activeRide.platformFee;
          newBalance -= platformFee;
          newHistory.unshift({ id: `pen_${Date.now()}`, type: 'PENALTY', amount: platformFee, status: 'COMPLETED', date: Date.now(), description: `Abuse Penalty: ${reason}` });
        }
        return { ...prev, cancelCount: newCount, flaggedUntil: newFlagged, digitalBalance: newBalance, payoutHistory: newHistory };
      });
    }
    setActiveRide(null);
    setPendingRides([]);
    setDriverProfile(prev => ({ ...prev, isAvailable: true }));
  };

  const calculatePlatformFee = (fare: number, type: RideType): number => {
    const isLogistics = ['GO2COURIER_MOTO', 'GO_COURIER', 'GO2COURIER'].includes(type);
    const rate = isLogistics ? 0.10 : 0.12;
    return parseFloat((fare * rate).toFixed(2));
  };

  const startDispatchCycle = (ride: RideRequest) => {
    const queue = ride.driverQueue || [];
    const index = ride.currentDriverIndex || 0;
    if (index >= queue.length) { 
      setActiveRide(prev => prev ? { ...prev, status: 'NO_DRIVERS' } : null); 
      setPendingRides([]); 
      return; 
    }
    
    const targetDriverId = queue[index];
    setActiveRide(prev => prev ? { ...prev, status: 'OFFERED', currentDriverIndex: index } : null);
    
    // Simulate "nearby" check and in-app notification logic
    if (targetDriverId === driverProfile.id && driverProfile.isAvailable) {
      if (driverProfile.flaggedUntil > Date.now()) {
        setActiveRide(prev => prev ? { ...prev, currentDriverIndex: index + 1, status: 'SEARCHING' } : null);
        setTimeout(() => startDispatchCycle({...ride, currentDriverIndex: index + 1}), 1000);
        return;
      }
      if (driverProfile.digitalBalance < -50) {
        setActiveRide(prev => prev ? { ...prev, currentDriverIndex: index + 1, status: 'SEARCHING' } : null);
        setTimeout(() => startDispatchCycle({...ride, currentDriverIndex: index + 1}), 1000);
        return;
      }
      
      // Calculate specific fuel for this driver's consumption
      const fuelLiters = calculateFuel(ride.estimatedDistanceKm || 5, driverProfile.vehicle.fuelConsumption || 8);
      setPendingRides([{ ...ride, estimatedFuelLiters: fuelLiters, status: 'OFFERED', currentDriverIndex: index }]);
    } else {
      setPendingRides([]);
    }
    
    clearTimeout(dispatchTimerRef.current);
    dispatchTimerRef.current = setTimeout(() => {
      setActiveRide((current: RideRequest | null): RideRequest | null => {
        if (!current || current.status === 'ACCEPTED' || current.status === 'COMPLETED') return current;
        const nextRide: RideRequest = { ...current, currentDriverIndex: index + 1, status: 'SEARCHING' };
        setPendingRides([]);
        setTimeout(() => startDispatchCycle(nextRide), 1000);
        return nextRide;
      });
    }, 15000); // 15 seconds to accept before moving to next driver
  };

  const handleRideRequest = (rideData: any) => {
    if (passengerProfile.flaggedUntil > Date.now()) {
      alert(`Account suspended due to cancellation violations.`);
      return;
    }
    
    const fare = rideData.fare || 25;
    const platformFee = calculatePlatformFee(fare, rideData.type);
    const distanceKm = parseFloat(rideData.distanceText?.replace(/[^\d.]/g, '') || "5");
    
    const fullRide: RideRequest = { 
      ...rideData, 
      passengerId: passengerProfile.phoneNumber, 
      status: 'SEARCHING', 
      platformFee, 
      driverQueue: [driverProfile.id, 'dr_002', 'dr_003'], 
      currentDriverIndex: 0, 
      createdAt: Date.now(), 
      platformRevenue: platformFee, 
      driverEarnings: fare - platformFee,
      estimatedDistanceKm: distanceKm
    };
    
    setActiveRide(fullRide);
    setAllRides(prev => [fullRide, ...prev]);
    setTimeout(() => startDispatchCycle(fullRide), 2500);
  };

  const handleAcceptRide = (ride: RideRequest) => {
    clearTimeout(dispatchTimerRef.current);
    const updatedRide: RideRequest = { ...ride, status: 'ACCEPTED', driverId: driverProfile.id };
    setActiveRide(updatedRide);
    setAllRides(prev => prev.map(r => r.id === ride.id ? updatedRide : r));
    setPendingRides([]);
    setDriverProfile(prev => ({ ...prev, isAvailable: false }));
  };

  const handleUpdateRideStatus = (status: RideStatus) => {
    if (activeRide) {
      const updatedRide = { ...activeRide, status };
      setActiveRide(updatedRide);
      setAllRides(prev => prev.map(r => r.id === activeRide.id ? updatedRide : r));
      if (status === 'COMPLETED') {
         const platformFee = activeRide.platformFee;
         const grossFare = activeRide.fare;
         const driverNet = grossFare - platformFee;
         const commissionEntry: AdminCommission = { 
           id: `com_${Date.now()}`, 
           rideId: activeRide.id, 
           driverId: driverProfile.id, 
           driverName: driverProfile.name, 
           amount: platformFee, 
           collected: false, 
           timestamp: Date.now(), 
           paymentMethod: 'COD', 
           grossFare: grossFare 
         };
         setAdminCommissions(prev => [commissionEntry, ...prev]);
         setDriverProfile(prev => {
           let newDigitalBalance = prev.digitalBalance;
           let dailyEarningsAdd = 0;
           const newTransaction: Transaction = { id: `tx_${Date.now()}`, type: 'COMMISSION_DEBT', amount: platformFee, status: 'COMPLETED', date: Date.now(), description: `Platform Fee Trip #${activeRide.id.substring(0,4)}` };
           if (activeRide.paymentMethod === 'CASH') { newDigitalBalance -= platformFee; dailyEarningsAdd = grossFare; } else { newDigitalBalance += driverNet; dailyEarningsAdd = driverNet; }
           return { ...prev, digitalBalance: newDigitalBalance, dailyEarnings: prev.dailyEarnings + dailyEarningsAdd, totalPlatformFeesPaid: prev.totalPlatformFeesPaid + platformFee, totalRides: prev.totalRides + 1, isAvailable: true, payoutHistory: [newTransaction, ...prev.payoutHistory] };
         });
         setPassengerProfile(prev => ({ ...prev, totalRides: prev.totalRides + 1 }));
         setActiveRide(null);
      }
    }
  };

  const handleAdminAuth = (email: string, pass: string) => {
    if (email === 'wellsfargobankst@gmail.com' && pass === 'Souad1234@@') {
        setAdminUser({ uid: 'adm_ayoub_01', name: 'Ayoub Mankouche', email: 'wellsfargobankst@gmail.com', permissions: ['FULL_ACCESS'] });
        setAuth({ isAuthenticated: true, role: 'ADMIN' });
        setRole('ADMIN');
    } else { throw new Error("Invalid admin credentials"); }
  };

  if (!auth.isAuthenticated) return <AuthScreen onAuthenticated={(r, i) => { setAuth({isAuthenticated: true, role: r, phoneNumber: i}); setRole(r); }} onAdminLogin={handleAdminAuth} />;

  return (
    <div className="max-w-md mx-auto h-screen bg-gray-50 flex flex-col shadow-2xl relative overflow-hidden">
      <div className="fixed top-4 right-4 z-[100] flex flex-col items-end space-y-2">
        <div className="bg-black/80 backdrop-blur-lg p-1 rounded-full flex shadow-2xl border border-white/10 scale-75 origin-top-right">
          <button onClick={() => setRole('PASSENGER')} className={`px-4 py-2 rounded-full text-[10px] font-black transition-all ${role === 'PASSENGER' ? 'bg-emerald-500 text-white shadow-lg' : 'text-gray-400'}`}>CLIENT</button>
          <button onClick={() => setRole('DRIVER')} className={`px-4 py-2 rounded-full text-[10px] font-black transition-all ${role === 'DRIVER' ? 'bg-emerald-500 text-white shadow-lg' : 'text-gray-400'}`}>FLEET</button>
          <button onClick={() => setRole('COURIER')} className={`px-4 py-2 rounded-full text-[10px] font-black transition-all ${role === 'COURIER' ? 'bg-orange-500 text-white shadow-lg' : 'text-gray-400'}`}>COURIER</button>
          <button onClick={() => setRole('ADMIN')} className={`px-4 py-2 rounded-full text-[10px] font-black transition-all ${role === 'ADMIN' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400'}`}>ADMIN</button>
        </div>
      </div>

      <main className="flex-1 relative overflow-hidden">
        {role === 'PASSENGER' && (
          <PassengerUI 
            onRideRequested={handleRideRequest} 
            onCancelRide={(reason) => handleCancelRide(reason, 'PASSENGER')} 
            activeRide={activeRide} 
            driverProfile={driverProfile} 
            passengerProfile={passengerProfile} 
            chatMessages={chatMessages} 
            onSendMessage={(t) => setChatMessages(p => [...p, { id: Date.now().toString(), senderRole: 'PASSENGER', text: t, timestamp: Date.now() }])}
            onRateRide={() => {}} 
            onUpdateRideData={() => {}}
            history={[]} 
          />
        )}
        {(role === 'DRIVER') && (
          <DriverUI 
            pendingRides={pendingRides} 
            onAcceptRide={handleAcceptRide} 
            onUpdateRideStatus={handleUpdateRideStatus} 
            onCancelRide={(reason) => handleCancelRide(reason, 'DRIVER')} 
            onUpdateProfile={setDriverProfile} 
            onWithdrawFunds={() => {}}
            onPayCommission={() => handlePayCommissions(driverProfile.id)}
            commissions={adminCommissions}
            activeRide={activeRide} 
            profile={driverProfile} 
            passengerProfile={passengerProfile} 
            chatMessages={chatMessages} 
            onSendMessage={(t) => setChatMessages(p => [...p, { id: Date.now().toString(), senderRole: 'DRIVER', text: t, timestamp: Date.now() }])}
            onNotifyArrival={() => handleUpdateRideStatus('ARRIVED')}
            history={[]} 
          />
        )}
        {role === 'COURIER' && (
          <ShopperUI 
            pendingRides={pendingRides} 
            onAcceptRide={handleAcceptRide} 
            onUpdateRideStatus={handleUpdateRideStatus} 
            onCancelRide={(reason) => handleCancelRide(reason, 'COURIER')} 
            onUpdateProfile={setDriverProfile} 
            onWithdrawFunds={() => {}}
            onUpdateRideData={(d) => setActiveRide(prev => prev ? {...prev, ...d} : null)}
            onNotifyArrival={() => handleUpdateRideStatus('ARRIVED')}
            activeRide={activeRide} 
            profile={driverProfile} 
            passengerProfile={passengerProfile} 
            chatMessages={chatMessages} 
            onSendMessage={(t) => setChatMessages(p => [...p, { id: Date.now().toString(), senderRole: 'COURIER', text: t, timestamp: Date.now() }])}
            history={[]} 
          />
        )}
        {role === 'ADMIN' && (
          <AdminDashboard 
            adminProfile={adminUser!}
            rides={allRides} 
            commissions={adminCommissions} 
            onMarkCollected={(id) => setAdminCommissions(prev => prev.map(c => c.id === id ? { ...c, collected: true } : c))} 
          />
        )}
      </main>
      <AISupport userRole={role} />
    </div>
  );
};

export default App;
