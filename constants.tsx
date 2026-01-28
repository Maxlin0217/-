
import { Load, Truck } from './types';

export const MOCK_LOADS: Load[] = [
  {
    id: 'L001',
    sender: '晶圓科技物流',
    origin: { name: '新竹科學園區', lat: 24.781, lng: 120.993 },
    destination: { name: '桃園機場貨運站', lat: 25.079, lng: 121.234 },
    weight: 2500,
    volume: 12,
    palletCount: 4,
    price: 4500,
    pickupTime: '現在',
    deliveryTime: '2小時內',
    description: '高精密儀器，需恆溫'
  },
  {
    id: 'L003',
    sender: '南投茶農契作',
    origin: { name: '南投仁愛鄉', lat: 24.024, lng: 121.121 },
    destination: { name: '台北建國市場', lat: 25.033, lng: 121.543 },
    weight: 1200,
    volume: 8,
    palletCount: 2,
    price: 6800,
    pickupTime: '15:00',
    deliveryTime: '20:00',
    description: '回頭車：高山茶葉，防潮包裝'
  }
];

export const INITIAL_DRIVER: Truck = {
  id: 'D001',
  driverName: '張志強',
  truckType: '17T',
  rating: 4.95,
  totalEarnings: 128500,
  balance: 12500,
  escrowBalance: 0,
  capacityWeight: 9500, // 17T 貨車實際扣除車重後的載重約 9-10噸
  capacityPallets: 14, // 17T 標準翼車約可載 14 棧板
  capacityVolume: 45,
  currentLocation: { name: '台中市中心', lat: 24.147, lng: 120.673 },
  isOnline: false,
  paymentMethods: [
    { id: 'p1', type: 'linepay', name: 'LINE Pay', detail: '0912***456', isDefault: true },
    { id: 'p2', type: 'bank', name: '國泰世華銀行', detail: '末五碼 12345', isDefault: false }
  ],
  transactions: [
    { id: 't1', type: 'income', amount: 3200, date: '2023-11-19', description: '電子零件運送收入', status: 'completed' },
    { id: 't2', type: 'withdraw', amount: -5000, date: '2023-11-18', description: '提領至 LINE Pay', status: 'completed' }
  ],
  securityScore: 88,
  is2FAEnabled: true,
  devices: [
    { id: 'dev1', name: 'iPhone 15 Pro (台中)', lastActive: '現在', location: '台中市', isCurrent: true },
    { id: 'dev2', name: 'iPad Air 5 (家用)', lastActive: '3小時前', location: '彰化縣', isCurrent: false }
  ]
};
