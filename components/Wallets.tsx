
import React, { useState, useEffect } from 'react';
// Added Wallet icon to the imports
import { Plus, Trash2, Edit2, Shield, Zap, CheckCircle2, Wallet } from 'lucide-react';
import { WalletConfig } from '../types.ts';

const Wallets: React.FC = () => {
  const [wallets, setWallets] = useState<WalletConfig[]>(() => {
    const saved = localStorage.getItem('plisio_wallets');
    return saved ? JSON.parse(saved) : [
      { cid: 'XMR', address: '4...', label: 'Cold Storage' },
      { cid: 'BTC', address: '1...', label: 'Main Savings' }
    ];
  });

  const [newWallet, setNewWallet] = useState<WalletConfig>({ cid: 'XMR', address: '', label: '' });
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    localStorage.setItem('plisio_wallets', JSON.stringify(wallets));
  }, [wallets]);

  const handleAdd = () => {
    if (!newWallet.address || !newWallet.cid) return;
    setWallets([...wallets, { ...newWallet }]);
    setNewWallet({ cid: 'XMR', address: '', label: '' });
    setIsAdding(false);
  };

  const removeWallet = (index: number) => {
    setWallets(wallets.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold">Withdrawal Destinations</h3>
          <p className="text-sm text-slate-400">Configure where the bot should send your accumulated funds.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-xl text-sm font-bold shadow-lg shadow-blue-900/40 transition-all"
        >
          <Plus size={18} />
          {isAdding ? 'Cancel' : 'Add New'}
        </button>
      </div>

      {isAdding && (
        <div className="bg-slate-900 p-6 rounded-2xl border border-blue-500/30 shadow-2xl animate-in slide-in-from-top-4 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Currency</label>
              <select 
                value={newWallet.cid}
                onChange={e => setNewWallet({...newWallet, cid: e.target.value})}
                className="w-full bg-slate-800 border-none rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 text-slate-100"
              >
                <option value="XMR">Monero (XMR)</option>
                <option value="BTC">Bitcoin (BTC)</option>
                <option value="ETH">Ethereum (ETH)</option>
                <option value="LTC">Litecoin (LTC)</option>
                <option value="DOGE">Dogecoin (DOGE)</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Wallet Address</label>
              <input 
                type="text"
                placeholder="Paste destination address"
                value={newWallet.address}
                onChange={e => setNewWallet({...newWallet, address: e.target.value})}
                className="w-full bg-slate-800 border-none rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 text-slate-100 placeholder-slate-600"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Label (Optional)</label>
            <input 
              type="text"
              placeholder="e.g. My Ledger Nano X"
              value={newWallet.label}
              onChange={e => setNewWallet({...newWallet, label: e.target.value})}
              className="w-full bg-slate-800 border-none rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 text-slate-100 placeholder-slate-600"
            />
          </div>
          <button 
            onClick={handleAdd}
            className="w-full mt-6 bg-blue-600 hover:bg-blue-700 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/40"
          >
            Confirm & Save Address
          </button>
        </div>
      )}

      <div className="grid gap-4">
        {wallets.map((wallet, idx) => (
          <div key={idx} className="group bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between hover:border-slate-700 transition-all shadow-lg">
            <div className="flex items-center gap-6">
              <div className={`p-4 rounded-2xl ${wallet.cid === 'XMR' ? 'bg-orange-500/10 text-orange-500' : 'bg-blue-500/10 text-blue-500'}`}>
                {wallet.cid === 'XMR' ? <Shield size={28} /> : <Zap size={28} />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 uppercase px-2 py-0.5 bg-slate-800 rounded">{wallet.cid}</span>
                  <h4 className="font-bold text-slate-200">{wallet.label || 'Unnamed Wallet'}</h4>
                  <CheckCircle2 size={14} className="text-green-500" />
                </div>
                <p className="text-xs font-mono text-slate-500 mt-1 break-all max-w-md">{wallet.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg">
                <Edit2 size={18} />
              </button>
              <button 
                onClick={() => removeWallet(idx)}
                className="p-2 text-red-500/60 hover:text-red-500 hover:bg-red-500/10 rounded-lg"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
        {wallets.length === 0 && (
          <div className="p-12 text-center border-2 border-dashed border-slate-800 rounded-3xl">
            {/* Added Wallet to imports to fix: Cannot find name 'Wallet' */}
            <Wallet className="mx-auto mb-4 text-slate-700" size={48} />
            <p className="text-slate-500">No destination wallets configured. Start by adding one above.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wallets;
