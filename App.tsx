
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MOCK_LOADS, INITIAL_DRIVER } from './constants';
import { Load, Order, Truck, Transaction } from './types';
import { GeminiService } from './services/geminiService';
import MapMock from './components/MapMock';
import CompanyDashboard from './components/CompanyDashboard';

// 平台服務費配置
const PLATFORM_FEE_DRIVER_PERCENT = 0.05; 
const PLATFORM_FEE_CALLER_PERCENT = 0.05; 
const REFERRAL_COMMISSION_PERCENT = 0.05; 
const CAPACITY_REMINDER_MS = 300000; // 5 分鐘 (實際值)
const DEMO_REMINDER_MS = 15000; // 展示用：15 秒

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<'driver' | 'company'>('driver');
  const [truck, setTruck] = useState<Truck>(INITIAL_DRIVER);
  const [availableLoads, setAvailableLoads] = useState<Load[]>(MOCK_LOADS);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [view, setView] = useState<'home' | 'earnings' | 'security' | 'profile'>('home');
  const [incomingRequest, setIncomingRequest] = useState<Load | null>(null);
  
  // 狀態通知
  const [apiNotification, setApiNotification] = useState<string | null>(null);
  const [showPushNotification, setShowPushNotification] = useState(false);
  const [showDispatchSuccess, setShowDispatchSuccess] = useState(false);

  // 結算彈窗與提醒
  const [showCapacityUpdatePrompt, setShowCapacityUpdatePrompt] = useState(false);
  const [lastFinancials, setLastFinancials] = useState<{gross: number, driverFee: number, net: number} | null>(null);
  const [completionTime, setCompletionTime] = useState<number | null>(null);

  // 用於容量更新的暫存狀態
  const [editCapacity, setEditCapacity] = useState({ weight: truck.capacityWeight, pallets: truck.capacityPallets });

  // 提醒計時器
  useEffect(() => {
    let timer: any;
    if (showCapacityUpdatePrompt && completionTime) {
      timer = setTimeout(() => {
        setShowPushNotification(true);
      }, DEMO_REMINDER_MS); // 這裡使用 15 秒展示提醒功能，實際上應為 5 分鐘
    }
    return () => clearTimeout(timer);
  }, [showCapacityUpdatePrompt, completionTime]);

  // 司機模擬邏輯
  useEffect(() => {
    let interval: any;
    if (userRole === 'driver' && truck.isOnline && !activeOrder && !incomingRequest && !showCapacityUpdatePrompt) {
      interval = setInterval(() => {
        if (Math.random() > 0.7 && availableLoads.length > 0) {
          const load = availableLoads[Math.floor(Math.random() * availableLoads.length)];
          setIncomingRequest(load);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [userRole, truck.isOnline, activeOrder, incomingRequest, availableLoads, showCapacityUpdatePrompt]);

  const currentStatus = useMemo(() => {
    const usedWeight = activeOrder ? activeOrder.load.weight : 0;
    const usedPallets = activeOrder ? (activeOrder.load.palletCount || 0) : 0;
    return {
      remWeight: truck.capacityWeight - usedWeight,
      remPallets: truck.capacityPallets - usedPallets,
      weightPercent: Math.round((usedWeight / truck.capacityWeight) * 100),
      palletPercent: Math.round((usedPallets / truck.capacityPallets) * 100)
    };
  }, [truck, activeOrder]);

  const toggleRole = () => {
    setUserRole(prev => prev === 'driver' ? 'company' : 'driver');
    setView('home');
    setActiveOrder(null);
    setIncomingRequest(null);
    setShowPushNotification(false);
  };

  const handleUpdateCapacity = () => {
    setTruck(prev => ({
      ...prev,
      capacityWeight: editCapacity.weight,
      capacityPallets: editCapacity.pallets
    }));
    setShowCapacityUpdatePrompt(false);
    setShowPushNotification(false);
    setCompletionTime(null);
  };

  const acceptRequest = (load: Load) => {
    setActiveOrder({ id: `TRIP-${Date.now()}`, load, status: 'picking-up', paymentStatus: 'escrow' });
    setIncomingRequest(null);
  };

  const nextStep = () => {
    if (!activeOrder) return;
    const steps: Order['status'][] = ['picking-up', 'loading', 'in-transit', 'completed'];
    const currentIndex = steps.indexOf(activeOrder.status);
    
    if (currentIndex < steps.length - 1) {
      setActiveOrder({ ...activeOrder, status: steps[currentIndex + 1] });
    } else {
      const basePrice = activeOrder.load.price;
      const driverFee = Math.round(basePrice * PLATFORM_FEE_DRIVER_PERCENT); 
      const netAmount = basePrice - driverFee;
      
      setTruck(prev => ({
        ...prev,
        totalEarnings: prev.totalEarnings + netAmount,
        balance: prev.balance + netAmount,
        transactions: [{
          id: `TX-${Date.now()}`,
          type: 'income',
          amount: netAmount,
          date: new Date().toISOString().split('T')[0],
          description: `運務完成: ${activeOrder.load.sender}`,
          status: 'completed'
        }, ...prev.transactions]
      }));
      
      setLastFinancials({ gross: basePrice, driverFee, net: netAmount });
      setCompletionTime(Date.now());
      setActiveOrder(null);
      setShowCapacityUpdatePrompt(true);
      // 預設將容量恢復為空車狀態（模擬卸貨後的操作）
      setEditCapacity({ weight: INITIAL_DRIVER.capacityWeight, pallets: INITIAL_DRIVER.capacityPallets });
    }
  };

  return (
    <div className={`relative min-h-screen ${userRole === 'driver' ? 'bg-slate-900' : 'bg-slate-50'} text-slate-900 font-sans overflow-hidden`}>
      
      {/* 系統 Push Notification (容量更新提醒) */}
      {showPushNotification && (
        <div className="fixed top-4 inset-x-4 z-[250] animate-bounce-in">
           <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-4 rounded-3xl shadow-2xl flex items-center justify-between border-2 border-white/20">
             <div className="flex items-center space-x-3">
               <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center animate-shake">
                 <i className="fas fa-truck-loading text-lg"></i>
               </div>
               <div>
                 <p className="text-xs font-black uppercase tracking-tight">容量更新提醒</p>
                 <p className="text-[10px] font-medium opacity-90">卸貨已完成 5 分鐘，請確認目前可用空間。</p>
               </div>
             </div>
             <button 
               onClick={() => { setShowPushNotification(false); setView('home'); setShowCapacityUpdatePrompt(true); }}
               className="bg-white text-orange-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase shadow-lg active:scale-95 transition-all"
             >
               立即更新
             </button>
           </div>
        </div>
      )}

      {/* API 外部調用通知 */}
      {apiNotification && (
        <div className="fixed top-20 inset-x-4 z-[200] animate-bounce-in">
           <div className="bg-teal-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 border border-teal-400">
             <i className="fas fa-bolt"></i>
             <span className="text-sm font-black">{apiNotification}</span>
           </div>
        </div>
      )}

      {/* 角色切換 */}
      <button 
        onClick={toggleRole}
        className="fixed top-6 right-6 z-[100] bg-white/90 backdrop-blur shadow-xl border border-slate-200 px-4 py-2 rounded-full flex items-center space-x-2 active:scale-95 transition-all"
      >
        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${userRole === 'driver' ? 'bg-indigo-600' : 'bg-teal-600'} text-white`}>
          <i className={`fas ${userRole === 'driver' ? 'fa-truck' : 'fa-building'} text-[10px]`}></i>
        </div>
        <span className="text-xs font-black text-slate-700 uppercase tracking-tighter">
          {userRole === 'driver' ? '司機模式' : '貨主模式'}
        </span>
      </button>

      {userRole === 'driver' ? (
        <>
          {view === 'home' && <MapMock />}
          
          <div className={`transition-all duration-300 h-full overflow-y-auto ${view !== 'home' ? 'bg-slate-950 pb-32 max-h-screen text-white' : ''}`}>
            {view === 'home' && (
              <main className="absolute inset-x-0 bottom-24 p-5 z-20 flex flex-col items-center space-y-4">
                <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-lg border border-white/10 rounded-3xl p-5 shadow-2xl animate-slide-up text-white">
                  <div className="flex justify-between items-center mb-4">
                    <p className="text-lg font-black uppercase tracking-tighter">容量狀態</p>
                    <span className="text-[10px] font-black bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-md border border-indigo-500/30">{truck.truckType} 翼車</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-end"><span className="text-[10px] font-bold text-slate-400">當前載重</span><span className="text-xs font-black text-white">{currentStatus.remWeight.toLocaleString()}kg</span></div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${currentStatus.weightPercent}%` }}></div></div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-end"><span className="text-[10px] font-bold text-slate-400">可用棧板</span><span className="text-xs font-black text-white">{currentStatus.remPallets} 棧</span></div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-teal-500 rounded-full transition-all duration-500" style={{ width: `${currentStatus.palletPercent}%` }}></div></div>
                    </div>
                  </div>
                </div>

                {!activeOrder ? (
                  <div className="flex flex-col items-center">
                    <button onClick={() => setTruck({...truck, isOnline: !truck.isOnline})} className={`w-24 h-24 rounded-full shadow-2xl transition-all active:scale-90 border-4 ${truck.isOnline ? 'bg-red-500 border-red-200 shadow-red-500/20' : 'bg-indigo-600 border-indigo-200 shadow-indigo-500/20'} text-white`}>
                      <div className="flex flex-col items-center justify-center">
                        <i className={`fas ${truck.isOnline ? 'fa-stop' : 'fa-play'} text-2xl`}></i>
                        <span className="text-[10px] font-black mt-1 uppercase">{truck.isOnline ? '停止' : '開工'}</span>
                      </div>
                    </button>
                    <p className="mt-4 text-xs font-bold text-slate-400">{truck.isOnline ? '搜尋回頭貨與拼車中...' : '目前休息中'}</p>
                  </div>
                ) : (
                  <div className="w-full max-w-md bg-white text-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up">
                    <div className="bg-indigo-600 p-6 text-white flex justify-between items-center">
                      <div className="flex flex-col"><span className="text-[10px] font-black opacity-60 uppercase">當前任務</span><span className="text-xl font-black">{activeOrder.load.sender}</span></div>
                      <span className="text-2xl font-black text-green-300">NT$ {activeOrder.load.price.toLocaleString()}</span>
                    </div>
                    <div className="p-6">
                       <button onClick={nextStep} className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black shadow-xl active:scale-95 transition-all">
                         {activeOrder.status === 'picking-up' ? '我已抵達起點' : (activeOrder.status === 'in-transit' ? '完成簽收送達' : '處理中...')}
                       </button>
                    </div>
                  </div>
                )}
              </main>
            )}

            {view === 'earnings' && (
              <div className="p-6 pt-24 space-y-6">
                 <h2 className="text-3xl font-black">收益看板</h2>
                 <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-[3rem] shadow-2xl relative">
                    <p className="text-indigo-100 font-bold mb-2">錢包餘額</p>
                    <h3 className="text-5xl font-black tracking-tighter">NT$ {truck.balance.toLocaleString()}</h3>
                 </div>
              </div>
            )}
          </div>

          <nav className="absolute bottom-0 left-0 right-0 bg-white text-slate-400 flex justify-around py-4 px-6 z-30 rounded-t-[2.5rem] shadow-2xl">
            <button onClick={() => setView('home')} className={`flex flex-col items-center ${view === 'home' ? 'text-indigo-600' : ''}`}><i className="fas fa-location-arrow text-xl mb-1"></i><span className="text-[10px] font-black">接單</span></button>
            <button onClick={() => setView('earnings')} className={`flex flex-col items-center ${view === 'earnings' ? 'text-indigo-600' : ''}`}><i className="fas fa-wallet text-xl mb-1"></i><span className="text-[10px] font-black">錢包</span></button>
            <div className="relative -mt-10 w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white border-4 border-white rotate-45 shadow-xl"><div className="-rotate-45"><i className="fas fa-plus"></i></div></div>
            <button className="flex flex-col items-center"><i className="fas fa-star text-xl mb-1"></i><span className="text-[10px] font-black">評價</span></button>
            <button onClick={() => setView('profile')} className={`flex flex-col items-center ${view === 'profile' ? 'text-indigo-600' : ''}`}><i className="fas fa-user-circle text-xl mb-1"></i><span className="text-[10px] font-black">帳戶</span></button>
          </nav>
        </>
      ) : (
        <CompanyDashboard 
          platformFeePercent={PLATFORM_FEE_CALLER_PERCENT}
          onAddLoad={(load, source) => {
            setAvailableLoads(prev => [load, ...prev]);
            if (source === 'api') {
              setApiNotification(`收到外部 API 新訂單: ${load.id}`);
              setTimeout(() => setApiNotification(null), 3000);
            }
          }}
          initialLoads={availableLoads}
        />
      )}

      {/* 轉單中模擬 Overlay */}
      {showDispatchSuccess && (
        <div className="fixed inset-0 z-[120] bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center animate-fade-in text-white p-8 text-center">
           <div className="w-24 h-24 mb-6 relative">
             <div className="absolute inset-0 bg-indigo-500 rounded-full animate-ping opacity-20"></div>
             <div className="relative w-full h-full bg-indigo-600 rounded-full flex items-center justify-center text-3xl shadow-2xl">
               <i className="fas fa-paper-plane animate-bounce"></i>
             </div>
           </div>
           <h3 className="text-2xl font-black mb-2">轉單廣播中...</h3>
           <p className="text-slate-400 font-bold max-w-xs">正在媒合同行承接，成功後您將自動獲得 5% 佣金收入。</p>
        </div>
      )}

      {/* 派單邀請彈窗 */}
      {view === 'home' && incomingRequest && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center p-5 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 text-white rounded-[3rem] p-8 shadow-2xl border border-white/10 animate-slide-up">
             <div className="flex justify-between items-start mb-6">
               <div className="bg-indigo-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-400/50">新進貨源</div>
               <div className="text-right">
                 <p className="text-3xl font-black text-indigo-400">NT$ {incomingRequest.price.toLocaleString()}</p>
                 <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-tighter">實收: NT$ {Math.round(incomingRequest.price * 0.95).toLocaleString()}</p>
               </div>
             </div>
             <h3 className="text-2xl font-black mb-2 leading-tight">{incomingRequest.sender}</h3>
             <p className="text-xs text-slate-400 mb-8 italic">{incomingRequest.origin.name} → {incomingRequest.destination.name}</p>
             <div className="grid grid-cols-2 gap-3">
               <button onClick={() => { setIncomingRequest(null); setShowDispatchSuccess(true); setTimeout(() => setShowDispatchSuccess(false), 3000); }} className="py-4 bg-slate-800 rounded-2xl font-black border border-slate-700 hover:bg-slate-700 flex flex-col items-center transition-all active:scale-95">
                 <i className="fas fa-share-nodes mb-1 text-amber-400"></i>
                 <span className="text-[10px]">轉單同行</span>
               </button>
               <button onClick={() => acceptRequest(incomingRequest)} className="py-4 bg-indigo-600 rounded-2xl font-black shadow-xl shadow-indigo-500/20 flex flex-col items-center transition-all active:scale-95">
                 <i className="fas fa-check-circle mb-1 text-white"></i>
                 <span className="text-[10px]">我要接單</span>
               </button>
             </div>
             <button onClick={() => setIncomingRequest(null)} className="w-full mt-3 py-3 text-slate-500 font-bold text-xs uppercase tracking-widest">跳過</button>
          </div>
        </div>
      )}

      {/* 任務完成結算 + 容量更新彈窗 */}
      {showCapacityUpdatePrompt && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-2xl animate-fade-in text-slate-900">
          <div className="w-full max-w-sm bg-white rounded-[3rem] p-8 shadow-2xl relative overflow-hidden flex flex-col">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-500 text-white rounded-2xl rotate-12 flex items-center justify-center mx-auto mb-4 text-2xl shadow-lg">
                <i className="fas fa-check"></i>
              </div>
              <h3 className="text-2xl font-black">運務結算成功</h3>
              <p className="text-xs font-bold text-slate-400 mt-1">收益已匯入您的電子錢包</p>
            </div>
            
            <div className="bg-slate-50 rounded-3xl p-6 mb-6 border border-slate-100 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-slate-400 font-bold">成交總價</span><span className="font-black">NT$ {lastFinancials?.gross.toLocaleString()}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-400 font-bold">平台抽成 (5%)</span><span className="font-black text-red-500">- NT$ {lastFinancials?.driverFee.toLocaleString()}</span></div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center"><span className="text-indigo-600 font-black">實撥金額</span><span className="text-2xl font-black text-indigo-600">NT$ {lastFinancials?.net.toLocaleString()}</span></div>
            </div>

            <div className="border-t border-slate-100 pt-6 space-y-4">
              <h4 className="text-sm font-black text-slate-800 flex items-center space-x-2">
                <i className="fas fa-weight-hanging text-amber-500"></i>
                <span>更新空車剩餘容量</span>
              </h4>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase mb-1">
                    <span>剩餘載重 (kg)</span>
                    <span className="text-indigo-600">{editCapacity.weight.toLocaleString()} kg</span>
                  </div>
                  <input 
                    type="range" min="0" max="20000" step="100"
                    value={editCapacity.weight}
                    onChange={(e) => setEditCapacity({...editCapacity, weight: parseInt(e.target.value)})}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase mb-1">
                    <span>可用棧板空間</span>
                    <span className="text-indigo-600">{editCapacity.pallets} 棧板</span>
                  </div>
                  <input 
                    type="range" min="0" max="24" step="1"
                    value={editCapacity.pallets}
                    onChange={(e) => setEditCapacity({...editCapacity, pallets: parseInt(e.target.value)})}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={handleUpdateCapacity}
              className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black shadow-xl mt-8 active:scale-95 transition-all"
            >
              確認結算並更新容量
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slide-up { from { transform: translateY(100px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slide-up { animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in { animation: fadeIn 0.3s ease-out; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes bounce-in {
          0% { transform: scale(0.9) translateY(-20px); opacity: 0; }
          70% { transform: scale(1.05) translateY(5px); }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        .animate-bounce-in { animation: bounce-in 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        @keyframes shake {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-10deg); }
          75% { transform: rotate(10deg); }
        }
        .animate-shake { animation: shake 0.5s ease-in-out infinite; }
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default App;
