
import React from 'react';

const MapMock: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-slate-200 overflow-hidden z-0">
      {/* 模擬地圖線條 */}
      <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 100 100">
        <path d="M0,20 L100,20 M0,50 L100,50 M0,80 L100,80 M20,0 L20,100 M50,0 L50,100 M80,0 L80,100" stroke="white" strokeWidth="0.5" fill="none" />
        <circle cx="50" cy="50" r="1" fill="#4F46E5" />
        <circle cx="50" cy="50" r="8" fill="#4F46E5" fillOpacity="0.1" className="animate-ping" />
      </svg>
      {/* 模擬其他車輛/貨源點 */}
      <div className="absolute top-1/4 left-1/3 w-3 h-3 bg-indigo-600 rounded-full shadow-lg border-2 border-white"></div>
      <div className="absolute top-1/2 right-1/4 w-3 h-3 bg-red-500 rounded-full shadow-lg border-2 border-white"></div>
      <div className="absolute bottom-1/3 left-1/2 w-4 h-4 bg-amber-500 rounded-full shadow-lg border-2 border-white flex items-center justify-center">
        <i className="fas fa-box text-white text-[8px]"></i>
      </div>
    </div>
  );
};

export default MapMock;
