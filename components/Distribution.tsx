
import React, { useState } from 'react';
import { Save, AlertCircle, PieChart, Info } from 'lucide-react';
import { DistributionRule } from '../types.ts';

const Distribution: React.FC = () => {
  const [rule, setRule] = useState<DistributionRule>({ 
    cid: 'XMR', 
    holdPercent: 20, 
    withdrawPercent: 80 
  });

  const [hasChanges, setHasChanges] = useState(false);

  const updatePercents = (val: number) => {
    setRule({
      ...rule,
      holdPercent: val,
      withdrawPercent: 100 - val
    });
    setHasChanges(true);
    
    const tg = window.Telegram?.WebApp;
    if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.1')) {
      tg.HapticFeedback?.impactOccurred('light');
    }
  };

  const handleSave = () => {
    localStorage.setItem('plisio_distribution_xmr', JSON.stringify(rule));
    setHasChanges(false);
    
    const tg = window.Telegram?.WebApp;
    const message = 'Стратегия распределения обновлена!';
    
    if (tg && tg.isVersionAtLeast && tg.isVersionAtLeast('6.2')) {
      tg.showAlert(message);
    } else {
      alert(message);
    }
  };

  const exampleAmount = 50;
  const holdVal = (exampleAmount * rule.holdPercent) / 100;
  const withdrawVal = (exampleAmount * rule.withdrawPercent) / 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-1">
        <div>
          <h3 className="text-lg font-bold">Правила распределения</h3>
          <p className="text-xs text-slate-500">Настройка баланса между Plisio и Холодным</p>
        </div>
        <PieChart className="text-blue-500 opacity-50" size={24} />
      </div>

      <div className="bg-slate-900 border border-slate-800 p-6 rounded-[2.5rem] shadow-xl space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-orange-900/40">
            X
          </div>
          <div>
            <h4 className="font-bold text-slate-100">Стратегия Monero (XMR)</h4>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Проверка каждые 60 минут</p>
          </div>
        </div>

        {/* Слайдер */}
        <div className="space-y-4">
          <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
            <span className="text-slate-500">Хранить на Plisio ({rule.holdPercent}%)</span>
            <span className="text-orange-500">Вывод на Холодный ({rule.withdrawPercent}%)</span>
          </div>
          <input 
            type="range"
            min="0"
            max="100"
            step="5"
            value={rule.holdPercent}
            onChange={(e) => updatePercents(parseInt(e.target.value))}
            className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-orange-600"
          />
        </div>

        {/* Интерактивный пример */}
        <div className="bg-slate-800/40 p-5 rounded-3xl border border-slate-700/50">
          <div className="flex items-center gap-2 mb-4">
            <Info size={14} className="text-blue-400" />
            <span className="text-xs font-bold text-slate-200 uppercase">На примере $50:</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
               <p className="text-[9px] text-slate-500 font-bold uppercase mb-1">Останется</p>
               <p className="text-lg font-black text-slate-100">${holdVal.toFixed(2)}</p>
               <p className="text-[8px] text-slate-500">В кошельке Plisio</p>
            </div>
            <div className="bg-orange-500/10 p-3 rounded-2xl border border-orange-500/20">
               <p className="text-[9px] text-orange-500 font-bold uppercase mb-1">Будет выведено</p>
               <p className="text-lg font-black text-orange-500">${withdrawVal.toFixed(2)}</p>
               <p className="text-[8px] text-orange-400">На холодный кошелек</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleSave}
          disabled={!hasChanges}
          className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg
            ${hasChanges 
              ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/40 text-white active:scale-95' 
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'}
          `}
        >
          <Save size={20} />
          Сохранить стратегию
        </button>
      </div>

      <div className="bg-blue-500/5 border border-blue-500/20 p-4 rounded-2xl flex items-start gap-3">
        <AlertCircle size={16} className="text-blue-400 shrink-0 mt-0.5" />
        <p className="text-[10px] text-slate-400 leading-tight">
          Бот автоматически конвертирует любую входящую валюту (BTC, ETH и др.) в XMR. 
          Затем он применяет указанные выше проценты и совершает вывод в течение часа.
        </p>
      </div>
    </div>
  );
};

export default Distribution;
