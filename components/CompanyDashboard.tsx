
import React, { useState, useEffect } from 'react';
import { Load, ApiKey, Webhook } from '../types';

interface CompanyDashboardProps {
  platformFeePercent: number;
  onAddLoad: (load: Load, source: 'manual' | 'api') => void;
  initialLoads: Load[];
}

interface ApiLog {
  id: string;
  method: 'POST' | 'GET';
  endpoint: string;
  status: number;
  time: string;
  payload: string;
}

const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ platformFeePercent, onAddLoad, initialLoads }) => {
  const [activeTab, setActiveTab] = useState<'shipments' | 'new_order' | 'billing' | 'api'>('shipments');
  const [orders, setOrders] = useState<Load[]>(initialLoads);
  
  // API Key 狀態管理
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([
    { id: 'ak_1', key: 'sh_live_8f29d...k2l9', name: 'ERP 系統主金鑰', createdAt: '2023-10-15', lastUsed: '剛剛' },
    { id: 'ak_2', key: 'sh_test_a1b2c...d4e5', name: '測試環境金鑰', createdAt: '2023-11-20', lastUsed: '3 小時前' }
  ]);
  const [showAddKey, setShowAddKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');

  // Webhook 狀態管理
  const [webhooks, setWebhooks] = useState<Webhook[]>([
    { id: 'wh_1', url: 'https://erp.mycompany.com/webhook', events: ['order.completed', 'order.accepted'], status: 'active' }
  ]);
  const [showAddWebhook, setShowAddWebhook] = useState(false);
  const [newWebhookUrl, setNewWebhookUrl] = useState('');
  
  const [apiLogs, setApiLogs] = useState<ApiLog[]>([
    { id: 'log_1', method: 'GET', endpoint: '/v1/drivers/nearby', status: 200, time: '14:20:05', payload: '{"lat":25.03, "lng":121.56}' }
  ]);
  const [isApiLoading, setIsApiLoading] = useState(false);
  
  const [newLoadForm, setNewLoadForm] = useState({
    origin: '',
    destination: '',
    weight: 1000,
    pallets: 2,
    basePrice: 3000
  });

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const order: Load = {
      id: `L-${Math.floor(Math.random()*10000)}`,
      sender: '測試企業 A',
      origin: { name: newLoadForm.origin, lat: 25.03, lng: 121.56 },
      destination: { name: newLoadForm.destination, lat: 24.14, lng: 120.67 },
      weight: newLoadForm.weight,
      volume: 10,
      palletCount: newLoadForm.pallets,
      price: newLoadForm.basePrice,
      pickupTime: '即時',
      deliveryTime: '今日',
      description: '手動發佈貨源'
    };
    onAddLoad(order, 'manual');
    setOrders([order, ...orders]);
    setActiveTab('shipments');
  };

  const handleAddApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName) return;
    const newKey: ApiKey = {
      id: `ak_${Date.now()}`,
      name: newKeyName,
      key: `sh_live_${Math.random().toString(36).substring(2, 10)}...${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString().split('T')[0],
      lastUsed: '從未使用'
    };
    setApiKeys([newKey, ...apiKeys]);
    setNewKeyName('');
    setShowAddKey(false);
  };

  const deleteApiKey = (id: string) => {
    if (confirm('確定要刪除此 API 金鑰嗎？這將導致所有使用此金鑰的請求失效。')) {
      setApiKeys(apiKeys.filter(ak => ak.id !== id));
    }
  };

  const handleAddWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWebhookUrl) return;
    const newWh: Webhook = {
      id: `wh_${Date.now()}`,
      url: newWebhookUrl,
      events: ['order.completed'],
      status: 'active'
    };
    setWebhooks([...webhooks, newWh]);
    setNewWebhookUrl('');
    setShowAddWebhook(false);
  };

  const toggleWebhookStatus = (id: string) => {
    setWebhooks(webhooks.map(wh => 
      wh.id === id ? { ...wh, status: wh.status === 'active' ? 'inactive' : 'active' } : wh
    ));
  };

  const deleteWebhook = (id: string) => {
    setWebhooks(webhooks.filter(wh => wh.id !== id));
  };

  const simulateApiCall = () => {
    setIsApiLoading(true);
    setTimeout(() => {
      const apiOrder: Load = {
        id: `API-${Math.floor(Math.random()*10000)}`,
        sender: '外部 ERP 系統 (REST)',
        origin: { name: '桃園物流中心', lat: 25.0, lng: 121.2 },
        destination: { name: '台中工業區', lat: 24.1, lng: 120.6 },
        weight: 2000,
        volume: 15,
        palletCount: 6,
        price: 5500,
        pickupTime: '預約',
        deliveryTime: '明日',
        description: '透過 REST API 自動叫車'
      };
      
      const newLog: ApiLog = {
        id: `log_${Date.now()}`,
        method: 'POST',
        endpoint: '/v1/bookings',
        status: 201,
        time: new Date().toLocaleTimeString(),
        payload: JSON.stringify({ origin: apiOrder.origin.name, weight: apiOrder.weight })
      };

      onAddLoad(apiOrder, 'api');
      setOrders([apiOrder, ...orders]);
      setApiLogs([newLog, ...apiLogs]);
      setIsApiLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col animate-fade-in pb-32">
      <header className="bg-white px-6 pt-16 pb-6 border-b border-slate-200">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">企業管理台</h1>
            <p className="text-sm text-slate-500 font-medium">SmartHaul AI 自動化物流樞紐</p>
          </div>
          <div className="bg-teal-50 text-teal-600 px-4 py-2 rounded-2xl border border-teal-100 flex items-center space-x-3">
             <i className="fas fa-plug animate-pulse"></i>
             <span className="text-sm font-black uppercase tracking-widest">API 在線</span>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto flex overflow-x-auto">
          {['shipments', 'new_order', 'api', 'billing'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 min-w-[100px] py-4 text-sm font-black transition-all border-b-2 ${
                activeTab === tab ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400'
              }`}
            >
              {tab === 'shipments' && '配送監控'}
              {tab === 'new_order' && '發貨下單'}
              {tab === 'api' && 'REST API'}
              {tab === 'billing' && '財務'}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-4xl w-full mx-auto p-6">
        {activeTab === 'shipments' && (
          <div className="space-y-4">
            <h2 className="font-black text-slate-400 uppercase text-xs tracking-widest px-2">活躍中的配送單 ({orders.length})</h2>
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 group">
                <div className="flex-1 flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${order.id.startsWith('API') ? 'bg-teal-100 text-teal-600' : 'bg-slate-100 text-slate-500'}`}>
                    <i className={`fas ${order.id.startsWith('API') ? 'fa-robot' : 'fa-box'}`}></i>
                  </div>
                  <div>
                    <h4 className="font-black text-slate-800">{order.origin.name} → {order.destination.name}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{order.sender} · {order.id}</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className="text-[10px] text-slate-400 font-black uppercase mb-1">預估運費</p>
                   <p className="text-lg font-black text-slate-900">NT$ {(order.price * 1.05).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'new_order' && (
          <div className="max-w-lg mx-auto bg-white p-8 rounded-[3rem] shadow-xl border border-slate-200">
            <h2 className="text-2xl font-black mb-6 text-center">發佈新配送需求</h2>
            <form onSubmit={handleSubmitOrder} className="space-y-4">
              <input 
                type="text" placeholder="取貨地" required
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none"
                onChange={e => setNewLoadForm({...newLoadForm, origin: e.target.value})}
              />
              <input 
                type="text" placeholder="目的地" required
                className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none"
                onChange={e => setNewLoadForm({...newLoadForm, destination: e.target.value})}
              />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" placeholder="重量 (kg)" className="bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none" onChange={e => setNewLoadForm({...newLoadForm, weight: +e.target.value})}/>
                <input type="number" placeholder="棧板數" className="bg-slate-50 border border-slate-200 p-4 rounded-2xl outline-none" onChange={e => setNewLoadForm({...newLoadForm, pallets: +e.target.value})}/>
              </div>
              <button type="submit" className="w-full bg-teal-600 text-white py-5 rounded-3xl font-black shadow-lg shadow-teal-100 active:scale-95 transition-all">立即廣播貨源</button>
            </form>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* API Key Management Section */}
            <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-black text-slate-900">API 金鑰管理</h3>
                  <p className="text-xs text-slate-500 font-medium">用於身份驗證的私密金鑰，請妥善保管。</p>
                </div>
                <button 
                  onClick={() => setShowAddKey(!showAddKey)}
                  className="bg-teal-600 text-white px-4 py-2 rounded-xl text-xs font-black active:scale-95 transition-all shadow-sm"
                >
                  {showAddKey ? '取消' : '+ 新增金鑰'}
                </button>
              </div>

              {showAddKey && (
                <form onSubmit={handleAddApiKey} className="mb-8 p-6 bg-slate-50 rounded-3xl border border-teal-100 animate-slide-up">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">金鑰顯示名稱</label>
                      <input 
                        type="text" 
                        placeholder="例如：生產環境 ERP"
                        required
                        value={newKeyName}
                        onChange={(e) => setNewKeyName(e.target.value)}
                        className="w-full bg-white border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-bold"
                      />
                    </div>
                    <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-2xl font-black text-sm shadow-lg shadow-teal-100">
                      生成並儲存金鑰
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-4">
                {apiKeys.map(ak => (
                  <div key={ak.id} className="p-5 bg-white rounded-3xl border border-slate-100 flex items-center justify-between group hover:border-teal-200 transition-all shadow-sm">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center group-hover:bg-teal-50 group-hover:text-teal-500 transition-colors">
                        <i className="fas fa-key"></i>
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-800">{ak.name}</p>
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">{ak.key}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-8 text-right">
                       <div>
                         <p className="text-[9px] font-black text-slate-400 uppercase">建立日期</p>
                         <p className="text-[11px] font-bold text-slate-600">{ak.createdAt}</p>
                       </div>
                       <div>
                         <p className="text-[9px] font-black text-slate-400 uppercase">最後使用</p>
                         <p className="text-[11px] font-bold text-slate-600">{ak.lastUsed}</p>
                       </div>
                       <button onClick={() => deleteApiKey(ak.id)} className="text-slate-300 hover:text-red-500 transition-colors pl-4">
                         <i className="fas fa-trash-alt text-xs"></i>
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* API Console */}
            <section className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl border border-white/5">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-black text-teal-400">REST API 測試器</h3>
                  <p className="text-xs text-slate-400 font-medium">模擬外部系統發送 POST /bookings 請求</p>
                </div>
                <div className="flex space-x-2">
                   <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                   <span className="text-[10px] font-black uppercase text-slate-500">系統服務正常</span>
                </div>
              </div>

              <div className="bg-slate-950 p-6 rounded-2xl border border-white/10 mb-6 font-mono text-[11px] relative group">
                <button 
                   onClick={simulateApiCall}
                   disabled={isApiLoading}
                   className="absolute top-4 right-4 bg-teal-600 hover:bg-teal-500 text-white px-6 py-2 rounded-xl font-black text-xs transition-all active:scale-90 disabled:opacity-50"
                >
                  {isApiLoading ? '調用中...' : 'Try it now'}
                </button>
                <div className="text-slate-400 mb-2">// 外部系統調用範例</div>
                <div className="text-teal-400">POST</div> <span className="text-white">https://api.smarthaul.ai/v1/bookings</span><br/>
                <div className="text-slate-500 mt-2">Authorization: Bearer sh_live_8f29d...</div><br/>
                <div className="text-slate-300 mt-2">
{`{
  "sender": "ERP_AUTO_SYSTEM",
  "origin": "桃園物流中心",
  "destination": "台中工業區",
  "weight": 2000,
  "pallets": 6,
  "price": 5500
}`}
                </div>
              </div>
            </section>

            {/* Webhook Configuration Section */}
            <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-black text-slate-900">Webhook 設定</h3>
                  <p className="text-xs text-slate-500 font-medium">當配送狀態更新時，主動推送通知至您的系統。</p>
                </div>
                <button 
                  onClick={() => setShowAddWebhook(!showAddWebhook)}
                  className="bg-teal-600 text-white px-4 py-2 rounded-xl text-xs font-black active:scale-95 transition-all shadow-sm"
                >
                  {showAddWebhook ? '取消新增' : '+ 新增 Webhook'}
                </button>
              </div>

              {showAddWebhook && (
                <form onSubmit={handleAddWebhook} className="mb-8 p-6 bg-slate-50 rounded-3xl border border-teal-100 animate-slide-up">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Payload URL</label>
                      <input 
                        type="url" 
                        placeholder="https://yourdomain.com/api/webhooks"
                        required
                        value={newWebhookUrl}
                        onChange={(e) => setNewWebhookUrl(e.target.value)}
                        className="w-full bg-white border border-slate-200 p-4 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">訂閱事件</label>
                      <div className="flex flex-wrap gap-2">
                        {['order.completed', 'order.accepted', 'order.cancelled', 'driver.arrived'].map(event => (
                          <div key={event} className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-full border border-slate-200 text-[10px] font-bold text-slate-600">
                            <input type="checkbox" defaultChecked={event === 'order.completed'} className="accent-teal-600" />
                            <span>{event}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-2xl font-black text-sm shadow-lg shadow-teal-100">
                      儲存 Webhook 配置
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-4">
                {webhooks.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                    <i className="fas fa-satellite-dish text-slate-300 text-3xl mb-3"></i>
                    <p className="text-sm font-bold text-slate-400">目前尚未設定任何 Webhook</p>
                  </div>
                ) : (
                  webhooks.map(wh => (
                    <div key={wh.id} className={`p-6 rounded-3xl border transition-all ${wh.status === 'active' ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1 pr-4">
                          <p className="text-xs font-black text-slate-900 mb-1 truncate">{wh.url}</p>
                          <div className="flex flex-wrap gap-1">
                            {wh.events.map(ev => (
                              <span key={ev} className="bg-slate-100 text-slate-500 text-[9px] px-2 py-0.5 rounded-md font-bold">{ev}</span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                           <div className="flex flex-col items-end">
                             <span className={`text-[9px] font-black uppercase mb-1 ${wh.status === 'active' ? 'text-green-500' : 'text-slate-400'}`}>
                               {wh.status === 'active' ? '啟用中' : '已停用'}
                             </span>
                             <button 
                               onClick={() => toggleWebhookStatus(wh.id)}
                               className={`w-10 h-5 rounded-full relative transition-colors ${wh.status === 'active' ? 'bg-teal-500' : 'bg-slate-300'}`}
                             >
                               <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${wh.status === 'active' ? 'right-1' : 'left-1'}`}></div>
                             </button>
                           </div>
                           <button onClick={() => deleteWebhook(wh.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                             <i className="fas fa-trash-alt text-xs"></i>
                           </button>
                        </div>
                      </div>
                      {wh.status === 'active' && (
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                           <span className="text-[10px] text-slate-400 font-bold flex items-center">
                             <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                             最後發送：剛剛 (HTTP 200 OK)
                           </span>
                           <button className="text-[10px] font-black text-teal-600 hover:underline">發送測試 Payload</button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* API Logs */}
            <section className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm">
              <h3 className="text-lg font-black text-slate-900 mb-4">即時調用日誌 (Live Logs)</h3>
              <div className="overflow-hidden rounded-2xl border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-400 font-black uppercase tracking-widest">
                    <tr>
                      <th className="p-4">方法</th>
                      <th className="p-4">路徑</th>
                      <th className="p-4">狀態碼</th>
                      <th className="p-4 text-right">時間</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {apiLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-black text-teal-600">{log.method}</td>
                        <td className="p-4 font-mono text-slate-500">{log.endpoint}</td>
                        <td className="p-4">
                           <span className={`px-2 py-0.5 rounded-full font-black text-[10px] ${log.status === 201 || log.status === 200 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                             {log.status}
                           </span>
                        </td>
                        <td className="p-4 text-right text-slate-400 font-medium">{log.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'billing' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 text-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">本月支出</p>
                 <h3 className="text-3xl font-black text-slate-900">NT$ 142,500</h3>
              </div>
              <div className="bg-teal-600 p-8 rounded-[2rem] shadow-xl text-center text-white">
                 <p className="text-[10px] font-black text-teal-200 uppercase tracking-widest mb-2">API 節省成本</p>
                 <h3 className="text-3xl font-black">15.4%</h3>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 底部導航 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-8 py-4 z-50 flex justify-around">
         <button onClick={() => setActiveTab('shipments')} className={`flex flex-col items-center ${activeTab === 'shipments' ? 'text-teal-600' : 'text-slate-400'}`}>
           <i className="fas fa-truck-fast text-lg mb-1"></i>
           <span className="text-[10px] font-black uppercase">追蹤</span>
         </button>
         <button onClick={() => setActiveTab('new_order')} className="relative -mt-12 w-16 h-16 bg-teal-600 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-teal-200 ring-4 ring-white active:scale-90 transition-all">
           <i className="fas fa-plus text-xl"></i>
         </button>
         <button onClick={() => setActiveTab('api')} className={`flex flex-col items-center ${activeTab === 'api' ? 'text-teal-600' : 'text-slate-400'}`}>
           <i className="fas fa-code text-lg mb-1"></i>
           <span className="text-[10px] font-black uppercase">REST API</span>
         </button>
      </nav>
    </div>
  );
};

export default CompanyDashboard;
