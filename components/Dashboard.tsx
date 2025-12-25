
import React, { useState, useEffect } from 'react';
import { TrendingUp, Shield, Zap, RefreshCw, Layers, Clock, Wallet, ArrowRight } from 'lucide-react';
import { plisioService } from '../services/plisioService.ts';
import { PlisioBalance, PlisioCurrency, PlisioOperation, BotSettings } from '../types.ts';

const Dashboard: React.FC = () => {
  const [balances, setBalances] = useState<PlisioBalance[]>([]);
  const [currencies, setCurrencies] = useState<PlisioCurrency[]>([]);
  const [ops, setOps] = useState<PlisioOperation[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  
  const [settings] = useState<BotSettings>(() => {
    const saved = localStorage.getItem('plisio_bot_settings');
    return saved ? JSON.parse(saved) : {
      xmrHoldPercent: 20,
      withdrawPercent: 80,
      agentCommission: 1.5,
      autoConvert: true,
      coldWalletXMR: ''
    };
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [b, c, o] = await Promise.all([
        plisioService.getBalances(),
        plisioService.getCurrencies(),
        // Fix: Changed getOperations to getAllTransactions as getOperations does not exist on plisioService
        plisioService.getAllTransactions()
      ]);
      setBalances(b || []);
      setCurrencies(c || []);
      setOps(o || []);
      setLastUpdate(new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  const totalUSD = balances.reduce((acc, bal) => {
    const cur = currencies.find(c => c.cid === bal.psys_cid);
    if (!cur) return acc;
    const balanceNum = parseFloat(bal.balance) || 0;
    const priceNum = parseFloat(cur.price_usd) || 0;
    return acc + (balanceNum * priceNum);
  }, 0);

  const xmrBalance = balances.find(b => b.psys_cid === 'XMR')?.balance || '0.00';

  if (loading && balances.length === 0) return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
      <RefreshCw className="text-orange-500 animate-spin" size={32} />
      <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Синхронизация с Plisio...</p>
    </div>
  );

  return (
    <div className="space-y-6 pb-4">
      {/* 1. Главная карточка баланса */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-950 p-6 rounded-[2rem] border border-slate-700/50 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4">
           <Layers className="text-white/5" size={80} />
        </div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-1">
            <span className="text-slate-500 text-[9px] font-black uppercase tracking-widest">Общий баланс активов</span>
            <button onClick={loadData} className="p-2 text-slate-400 active:rotate-180 transition-transform duration-500">
               <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
          
          <div className="flex items-baseline gap-1 mb-6">
            <span className="text-3xl font-black text-white">$</span>
            <h2 className="text-4xl font-black text-white tracking-tighter">
              {totalUSD.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
          </div>

          <div className="flex gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[9px] font-black text-green-500 uppercase">Синхронизация</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
              <Clock size={10} className="text-slate-500" />
              <span className="text-[9px] font-bold text-slate-400">{lastUpdate || '--:--'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Статистика в сетке */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-[1.8rem] shadow-lg">
          <div className="flex items-center gap-2 mb-2 text-orange-500">
             <Shield size={14} />
             <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Monero</span>
          </div>
          <p className="text-xl font-black text-white">{parseFloat(xmrBalance).toFixed(4)}</p>
          <p className="text-[8px] text-slate-600 font-bold uppercase mt-1">В кошельке XMR</p>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-[1.8rem] shadow-lg">
          <div className="flex items-center gap-2 mb-2 text-blue-500">
             <TrendingUp size={14} />
             <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">Активность</span>
          </div>
          <p className="text-xl font-black text-white">{ops.length}</p>
          <p className="text-[8px] text-slate-600 font-bold uppercase mt-1">Операций (24ч)</p>
        </div>
      </div>

      {/* 3. Блок автоматизации */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-[2rem] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-orange-500/10 rounded-lg">
               <Zap size={14} className="text-orange-500" />
            </div>
            <h3 className="text-[10px] font-black text-white uppercase tracking-wider">Алгоритм вывода</h3>
          </div>
          <div className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded text-[8px] font-black text-blue-400">ACTIVE</div>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex flex-col items-center pt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
              <div className="w-px h-10 bg-slate-800"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
            </div>
            <div className="flex-1 space-y-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Входящие</span>
                <span className="text-xs font-black text-white">{settings.autoConvert ? 'Авто-обмен в XMR' : 'Без обмена'}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Вывод ({settings.withdrawPercent}%)</span>
                <span className="text-xs font-mono text-blue-400 truncate max-w-[200px]">
                  {settings.coldWalletXMR || 'Адрес не указан'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Кошельки */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
           <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Ваши счета</h3>
           <Wallet size={12} className="text-slate-700" />
        </div>
        
        <div className="space-y-2.5">
          {balances.map(bal => {
            const info = currencies.find(c => c.cid === bal.psys_cid);
            if (parseFloat(bal.balance) === 0 && bal.psys_cid !== 'XMR') return null;
            
            return (
              <div key={bal.psys_cid} className="bg-slate-900 border border-slate-800/80 p-4 rounded-3xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-800 rounded-2xl flex items-center justify-center p-2 border border-slate-700/50">
                    {info?.icon ? (
                      <img src={info.icon} className="w-full h-full object-contain" alt={bal.currency} />
                    ) : (
                      <div className="w-4 h-4 bg-slate-700 rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-black text-white uppercase">{bal.currency}</p>
                    <p className="text-[10px] font-mono text-slate-500">{parseFloat(bal.balance).toFixed(6)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-white">
                    ${(parseFloat(bal.balance) * parseFloat(info?.price_usd || '0')).toLocaleString('ru-RU', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[8px] text-slate-600 font-bold uppercase tracking-tighter">Market Value</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
