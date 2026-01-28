
import React from 'react';
import { Load, RouteMatch } from '../types';

interface LoadCardProps {
  load: Load;
  match?: RouteMatch;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  status?: string;
}

const LoadCard: React.FC<LoadCardProps> = ({ load, match, onAccept, onReject, status }) => {
  const isBestMatch = match && match.efficiencyScore > 85;
  
  // 司機負擔 5% (0.05)
  const netEstimate = Math.round(load.price * 0.95);

  return (
    <div className={`relative bg-white rounded-2xl shadow-sm border p-5 transition-all hover:shadow-md ${isBestMatch ? 'border-amber-400 ring-2 ring-amber-100' : 'border-slate-200'}`}>
      {isBestMatch && (
        <span className="absolute -top-3 right-5 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
          <i className="fas fa-star mr-1"></i> AI 極力推薦
        </span>
      )}

      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-lg text-slate-800">{load.sender}</h3>
          <p className="text-xs text-slate-500">ID: {load.id}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-indigo-600">NT$ {load.price.toLocaleString()}</div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">預估實收 NT$ {netEstimate.toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-start space-x-3">
          <div className="flex flex-col items-center mt-1">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
            <div className="w-0.5 h-8 bg-slate-200"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
          </div>
          <div className="flex-1 text-sm space-y-4">
            <div>
              <p className="text-xs text-slate-400 font-medium">出發地</p>
              <p className="font-semibold text-slate-700">{load.origin.name}</p>
              <p className="text-xs text-slate-500">{load.pickupTime}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">目的地</p>
              <p className="font-semibold text-slate-700">{load.destination.name}</p>
              <p className="text-xs text-slate-500">{load.deliveryTime}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl">
          <div className="text-center border-r border-slate-200">
            <p className="text-[10px] uppercase text-slate-400 font-bold">載重需求</p>
            <p className="text-sm font-bold text-slate-700">{load.weight.toLocaleString()} kg</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] uppercase text-slate-400 font-bold">棧板空間</p>
            <p className="text-sm font-bold text-slate-700">{load.palletCount} 棧</p>
          </div>
        </div>

        {match && (
          <div className="bg-amber-50 p-3 rounded-xl border border-amber-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-amber-700">AI 媒合分析</span>
              <span className="text-xs font-black text-amber-600">{match.efficiencyScore}% 順路</span>
            </div>
            <p className="text-xs text-amber-800 leading-relaxed italic">
              " {match.explanation} "
            </p>
            <div className="flex gap-4 mt-2 border-t border-amber-200 pt-2">
              <div>
                <p className="text-[10px] text-amber-600 font-bold uppercase">預估淨利</p>
                <p className="text-xs font-black text-amber-700">NT$ {match.estimatedProfit}</p>
              </div>
              <div>
                <p className="text-[10px] text-amber-600 font-bold uppercase">額外繞路</p>
                <p className="text-xs font-black text-amber-700">+{match.additionalKilometers} km</p>
              </div>
            </div>
          </div>
        )}

        {!status || status === 'pending' ? (
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <button 
                onClick={() => onReject(load.id)}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-colors text-sm"
              >
                略過
              </button>
              <button 
                onClick={() => onAccept(load.id)}
                className="flex-[2] py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 active:scale-95 text-sm"
              >
                接受接單
              </button>
            </div>
            <p className="text-[9px] text-center text-slate-400 font-bold uppercase tracking-wider">本平台採雙向分攤：司機與貨主各負擔 5%</p>
          </div>
        ) : (
          <div className={`text-center py-2 px-4 rounded-xl font-bold text-sm ${
            status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
          }`}>
            訂單已{status === 'accepted' ? '接受' : '處理'}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoadCard;
