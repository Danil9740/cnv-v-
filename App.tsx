import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Wallet, 
  History, 
  Settings, 
  Activity
} from 'lucide-react';
import Dashboard from './components/Dashboard.tsx';
import Balances from './components/Balances.tsx';
import Transactions from './components/Transactions.tsx';
import BotSettingsComponent from './components/Settings.tsx';
import Distribution from './components/Distribution.tsx';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);
  const saveTriggerRef = useRef<() => void>(() => {});

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    tg.ready();
    tg.expand();
    tg.setHeaderColor('#020617');

    const updateMainButton = () => {
      tg.MainButton.show();
      
      switch (activeTab) {
        case 'dashboard':
          tg.MainButton.setText('ОБНОВИТЬ БАЛАНСЫ');
          tg.MainButton.setParams({ color: '#f97316', text_color: '#ffffff' });
          break;
        case 'balances':
          tg.MainButton.setText('ОБНОВИТЬ АКТИВЫ');
          tg.MainButton.setParams({ color: '#3b82f6', text_color: '#ffffff' });
          break;
        case 'ops':
          tg.MainButton.setText('СИНХРОНИЗИРОВАТЬ ИСТОРИЮ');
          tg.MainButton.setParams({ color: '#f97316', text_color: '#ffffff' });
          break;
        case 'settings':
          tg.MainButton.setText('СОХРАНИТЬ КОНФИГУРАЦИЮ');
          tg.MainButton.setParams({ color: '#22c55e', text_color: '#ffffff' });
          break;
      }
    };

    updateMainButton();

    const handleMainButtonClick = () => {
      tg.HapticFeedback.impactOccurred('medium');
      
      if (activeTab === 'settings') {
        saveTriggerRef.current();
      } else {
        setRefreshKey(prev => prev + 1);
        tg.MainButton.showProgress(false);
        setTimeout(() => tg.MainButton.hideProgress(), 800);
      }
    };

    tg.MainButton.onClick(handleMainButtonClick);
    return () => tg.MainButton.offClick(handleMainButtonClick);
  }, [activeTab]);

  const tabs = [
    { id: 'dashboard', label: 'Главная', icon: LayoutDashboard },
    { id: 'balances', label: 'Активы', icon: Wallet },
    { id: 'ops', label: 'История', icon: History },
    { id: 'settings', label: 'Бот', icon: Settings },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard key={refreshKey} />;
      case 'balances': return <Balances key={refreshKey} />;
      case 'ops': return <Transactions key={refreshKey} />;
      case 'settings': return (
        <div className="space-y-8">
          <BotSettingsComponent onSaveTrigger={(fn) => { saveTriggerRef.current = fn; }} />
          <Distribution />
        </div>
      );
      default: return <Dashboard key={refreshKey} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen pb-32 bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-50 px-5 py-4 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-orange-600 rounded-xl flex items-center justify-center font-black text-white shadow-lg shadow-orange-900/30">M</div>
          <div>
            <h1 className="text-sm font-black tracking-tight">XMR Контроль</h1>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
              <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Live Sync</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-full border border-slate-800">
           <Activity size={12} className="text-orange-500" />
           <span className="text-[10px] font-black text-slate-400 tracking-tighter">v3.2.0</span>
        </div>
      </header>

      <main className="flex-1 p-5 overflow-x-hidden">
        {renderContent()}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-50 bg-slate-900/95 backdrop-blur-2xl border-t border-slate-800/60 px-4 pb-safe">
        <div className="flex items-center justify-between h-20 max-w-lg mx-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1.5 flex-1 transition-all ${
                  isActive ? 'text-orange-500' : 'text-slate-500'
                }`}
              >
                <Icon size={isActive ? 24 : 20} strokeWidth={isActive ? 2.5 : 2} />
                <span className={`text-[10px] font-black uppercase tracking-tighter ${isActive ? 'opacity-100' : 'opacity-60'}`}>
                  {tab.label}
                </span>
                {isActive && <div className="absolute top-0 w-8 h-1 bg-orange-500 rounded-b-full shadow-[0_0_15px_rgba(249,115,22,0.5)]"></div>}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default App;