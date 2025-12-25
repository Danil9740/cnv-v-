
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  ArrowDownLeft, 
  ArrowUpRight, 
  ArrowRight,
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertCircle, 
  RefreshCw,
  ExternalLink,
  FileText,
  Hash,
  Inbox,
  CreditCard
} from 'lucide-react';
import { plisioService } from '../services/plisioService.ts';
import { PlisioOperation, PlisioCurrency } from '../types.ts';

const Transactions: React.FC = () => {
  const [ops, setOps] = useState<PlisioOperation[]>([]);
  const [currencies, setCurrencies] = useState<PlisioCurrency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'completed' | 'new'>('all');

  const loadData = async () => {
    setLoading(true);
    try {
      const [data, curs] = await Promise.all([
        plisioService.getAllTransactions(),
        plisioService.getCurrencies()
      ]);
      setOps(data);
      setCurrencies(curs);
      if (data.length === 0) {
        console.warn("Transactions: Array is still empty after fetch");
      }
    } catch (err) {
      setError('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const inv = setInterval(loadData, 30000);
    return () => clearInterval(inv);
  }, []);

  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'completed' || s === 'finished') 
      return { label: 'Оплачен', color: 'text-green-500', bg: 'bg-green-500/10', icon: <CheckCircle2 size={12} /> };
    if (s === 'new' || s === 'pending') 
      return { label: 'Новый', color: 'text-blue-400', bg: 'bg-blue-400/20', icon: <Clock size={12} /> };
    if (s === 'expired' || s === 'cancelled') 
      return { label: 'Отменен', color: 'text-red-400', bg: 'bg-red-400/10', icon: <XCircle size={12} /> };
    return { label: status, color: 'text-slate-400', bg: 'bg-slate-400/10', icon: <FileText size={12} /> };
  };

  const filteredOps = useMemo(() => {
    if (filter === 'completed') return ops.filter(o => o.status === 'completed');
    if (filter === 'new') return ops.filter(o => o.status === 'new' || o.status === 'pending');
    return ops;
  }, [ops, filter]);

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white">Транзакции</h2>
          <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-1">Обновление каждые 30 сек</p>
        </div>
        <button onClick={loadData} disabled={loading} className="p-3 bg-slate-900 rounded-2xl border border-slate-800 text-blue-500">
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        <button onClick={() => setFilter('all')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase border transition-all ${filter === 'all' ? 'bg-white text-black border-white' : 'bg-slate-900 text-slate-500 border-slate-800'}`}>Все</button>
        <button onClick={() => setFilter('new')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase border transition-all ${filter === 'new' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-900 text-slate-500 border-slate-800'}`}>Новые</button>
        <button onClick={() => setFilter('completed')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase border transition-all ${filter === 'completed' ? 'bg-green-600 text-white border-green-600' : 'bg-slate-900 text-slate-500 border-slate-800'}`}>Оплачено</button>
      </div>

      <div className="space-y-3">
        {loading && ops.length === 0 ? (
          [1,2,3].map(i => <div key={i} className="h-28 bg-slate-900/50 rounded-[2rem] animate-pulse border border-slate-800" />)
        ) : filteredOps.length > 0 ? (
          filteredOps.map((op: any) => {
            const status = getStatusStyle(op.status);
            const currency = currencies.find(c => c.cid === op.psys_cid || c.cid === op.currency);
            const orderNum = op.params?.order_number || op.order_number || op.id;

            return (
              <div key={op.id} className="bg-slate-900/60 p-5 rounded-[2rem] border border-slate-800 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${status.bg} ${status.color}`}>
                      {op.type === 'invoice' ? <CreditCard size={16} /> : <ArrowDownLeft size={16} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] font-black text-white uppercase">{op.type === 'invoice' ? 'Счет' : 'Ввод'}</p>
                        <span className={`text-[8px] font-black px-1.5 py-0.5 rounded ${status.bg} ${status.color}`}>
                          {status.label}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-500 font-mono mt-1">#{orderNum.toString().slice(-12).toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-white">{op.amount || op.total} <span className="text-[10px] text-slate-500 uppercase">{op.currency}</span></p>
                    <p className="text-[8px] text-slate-600 font-bold mt-1">
                      {new Date(parseInt(op.created_at_utc) * 1000).toLocaleString('ru-RU', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-3 border-t border-slate-800/50">
                   <div className="flex items-center gap-2">
                      {currency?.icon && <img src={currency.icon} className="w-4 h-4 object-contain" alt="" />}
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{currency?.name || op.currency}</span>
                   </div>
                   <div className="flex items-center gap-2">
                      {op.invoice_url && (
                        <a href={op.invoice_url} target="_blank" className="p-2 bg-slate-800 rounded-lg text-blue-400 border border-slate-700">
                          <ExternalLink size={12} />
                        </a>
                      )}
                      <button className="p-2 bg-slate-800 rounded-lg text-slate-500 border border-slate-700">
                        <Hash size={12} />
                      </button>
                   </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900/20 rounded-[3rem] border border-dashed border-slate-800">
            <Inbox className="text-slate-800 mb-4" size={40} />
            <p className="text-[10px] font-black text-slate-500 uppercase">Данных пока нет</p>
            <button onClick={loadData} className="mt-4 px-6 py-2 bg-blue-600/10 text-blue-500 rounded-full text-[9px] font-black uppercase border border-blue-500/20">Повторить поиск</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
