
import React, { useState, useEffect } from 'react';
import { RefreshCw, Search, ArrowRight } from 'lucide-react';
import { plisioService } from '../services/plisioService.ts';
import { PlisioBalance, PlisioCurrency } from '../types.ts';

const Balances: React.FC = () => {
  const [balances, setBalances] = useState<PlisioBalance[]>([]);
  const [currencies, setCurrencies] = useState<PlisioCurrency[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [b, c] = await Promise.all([
        plisioService.getBalances(),
        plisioService.getCurrencies()
      ]);
      setBalances(b);
      setCurrencies(c);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">Ваши активы</h3>
        <button 
          onClick={loadData}
          disabled={loading}
          className="p-2 bg-slate-900 hover:bg-slate-800 rounded-xl border border-slate-800 transition-all text-blue-500"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
           <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-900 rounded-3xl animate-pulse" />)}
           </div>
        ) : balances.length > 0 ? balances.map((bal) => {
          const info = currencies.find(c => c.cid === bal.psys_cid);
          const value = info ? parseFloat(bal.balance) * parseFloat(info.price_usd) : 0;
          
          return (
            <div key={bal.psys_cid} className="bg-slate-900 p-5 rounded-[2rem] border border-slate-800 flex items-center justify-between active:scale-95 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-800/50 rounded-2xl flex items-center justify-center p-2.5">
                  <img src={info?.icon} alt="" className="w-full h-full object-contain" />
                </div>
                <div>
                  <p className="text-base font-black text-white">{bal.currency}</p>
                  <p className="text-[10px] text-slate-500 font-mono tracking-tighter">{bal.balance} {bal.currency}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-base font-black text-slate-100">${value.toLocaleString('ru-RU', { minimumFractionDigits: 2 })}</p>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">1 = ${info?.price_usd}</p>
              </div>
            </div>
          );
        }) : (
          <div className="text-center py-10 text-slate-500">Балансы не найдены.</div>
        )}
      </div>
    </div>
  );
};

export default Balances;
