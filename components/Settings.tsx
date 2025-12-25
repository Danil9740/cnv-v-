
import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Shield, 
  Repeat, 
  ToggleRight, 
  ToggleLeft, 
  Zap, 
  Sparkles, 
  Wrench, 
  CheckCircle2, 
  AlertTriangle,
  Globe,
  Info
} from 'lucide-react';
import { BotSettings } from '../types.ts';

interface Props {
  onSaveTrigger?: (fn: () => void) => void;
}

const BotSettingsComponent: React.FC<Props> = ({ onSaveTrigger }) => {
  // Токен удален пользователем для безопасности. Необходимо вставить свой для работы FIX.
  const TARGET_BOT_TOKEN = '';
  const PROXY = 'https://corsproxy.io/?';
  
  const [settings, setSettings] = useState<BotSettings>(() => {
    const saved = localStorage.getItem('plisio_bot_settings');
    return saved ? JSON.parse(saved) : {
      xmrHoldPercent: 20,
      withdrawPercent: 80,
      agentCommission: 1.5,
      autoConvert: true,
      coldWalletXMR: ''
    };
  });

  const [isFixing, setIsFixing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{type: 'success' | 'error' | 'info' | null, text: string}>({type: null, text: ''});
  const [fixSuccess, setFixSuccess] = useState(localStorage.getItem('bot_fix_applied') === 'true');
  
  const initialUrl = window.location.href.includes('blob:') ? '' : window.location.href.split('#')[0].split('?')[0];
  const [customAppUrl, setCustomAppUrl] = useState(initialUrl);

  const saveSettings = async () => {
    // 1. Локальное сохранение
    localStorage.setItem('plisio_bot_settings', JSON.stringify(settings));
    
    // 2. Синхронизация с облаком для Cron-скрипта (Новое)
    try {
      await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      console.log("Automation Sync: OK");
    } catch (err) {
      console.error("Automation Sync Failed:", err);
    }

    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.MainButton.showProgress(false);
      tg.HapticFeedback.notificationOccurred('success');
      setStatusMsg({type: 'success', text: 'Настройки сохранены и активированы'});
      setTimeout(() => setStatusMsg({type: null, text: ''}), 3000);
    }
  };

  useEffect(() => {
    if (onSaveTrigger) {
      onSaveTrigger(saveSettings);
    }
  }, [settings, onSaveTrigger]);

  const runAutoFix = async () => {
    if (!TARGET_BOT_TOKEN) {
      setStatusMsg({type: 'error', text: 'Ошибка: Токен Telegram бота не указан в коде'});
      return;
    }

    if (!customAppUrl || !customAppUrl.startsWith('https://')) {
      setStatusMsg({type: 'error', text: 'Ошибка: Укажите корректный HTTPS URL приложения'});
      return;
    }

    setIsFixing(true);
    setStatusMsg({type: 'info', text: 'Связываюсь с серверами Telegram...'});
    
    try {
      const menuUrl = `${PROXY}${encodeURIComponent(`https://api.telegram.org/bot${TARGET_BOT_TOKEN}/setChatMenuButton`)}`;
      const cmdUrl = `${PROXY}${encodeURIComponent(`https://api.telegram.org/bot${TARGET_BOT_TOKEN}/setMyCommands`)}`;

      const menuResponse = await fetch(menuUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          menu_button: {
            type: 'web_app',
            text: '🚀 ОТКРЫТЬ ПАНЕЛЬ',
            web_app: { url: customAppUrl }
          }
        })
      });

      const commandsResponse = await fetch(cmdUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commands: [
            { command: 'start', description: 'Запустить панель' },
            { command: 'panel', description: 'Открыть дашборд' }
          ]
        })
      });

      const menuResult = await menuResponse.json();
      const cmdResult = await commandsResponse.json();

      if (menuResult.ok && cmdResult.ok) {
        setStatusMsg({type: 'success', text: 'МАГИЯ СРАБОТАЛА! Кнопка добавлена. Перезапустите бота.'});
        setFixSuccess(true);
        localStorage.setItem('bot_fix_applied', 'true');
      } else {
        throw new Error(menuResult.description || cmdResult.description || 'Ошибка API');
      }
    } catch (err) {
      console.error("Fix Error:", err);
      setStatusMsg({type: 'error', text: `Ошибка: ${err instanceof Error ? err.message : 'Сбой сети'}`});
    } finally {
      setIsFixing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-1">
        <div>
          <h3 className="text-xl font-black text-white uppercase tracking-tight">Настройки</h3>
          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-1">Версия 3.6.0 (Auto-Withdraw Sync)</p>
        </div>
        <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
          <Bot className="text-orange-500" size={20} />
        </div>
      </div>

      {statusMsg.type && (
        <div className={`p-4 rounded-2xl border animate-in fade-in slide-in-from-top-2 flex items-start gap-3 ${
          statusMsg.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-500' :
          statusMsg.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-500' :
          'bg-blue-500/10 border-blue-500/30 text-blue-400'
        }`}>
          {statusMsg.type === 'success' ? <CheckCircle2 size={16} className="shrink-0 mt-0.5" /> : <Info size={16} className="shrink-0 mt-0.5" />}
          <p className="text-[10px] font-bold uppercase leading-relaxed">{statusMsg.text}</p>
        </div>
      )}

      <div className={`relative overflow-hidden p-0.5 rounded-[2.5rem] transition-all duration-500 ${fixSuccess ? 'bg-green-500/20' : 'bg-gradient-to-r from-blue-600 via-purple-600 to-orange-600'}`}>
        <div className="bg-slate-950/95 rounded-[2.45rem] p-6 space-y-5 relative z-10">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-colors ${fixSuccess ? 'bg-green-500' : 'bg-orange-600'}`}>
              <Zap size={24} className="text-white fill-current" />
            </div>
            <div>
              <h4 className="text-[11px] font-black text-white uppercase tracking-wider">Активация кнопок</h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Принудительная установка WebApp</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-2">
               <label className="text-[9px] font-black text-slate-500 uppercase px-1 flex items-center gap-2">
                 <Globe size={10} /> URL вашего WebApp (HTTPS)
               </label>
               <input 
                 type="text"
                 value={customAppUrl}
                 onChange={(e) => setCustomAppUrl(e.target.value)}
                 placeholder="https://your-app-link.tld"
                 className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-[10px] font-mono text-white focus:border-orange-500 outline-none transition-all"
               />
            </div>

            <button 
              onClick={runAutoFix}
              disabled={isFixing}
              className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all
                ${isFixing 
                  ? 'bg-slate-900 text-slate-700' 
                  : 'bg-white text-black shadow-2xl active:scale-95'}
              `}
            >
              {isFixing ? <Repeat size={18} className="animate-spin" /> : <><Sparkles size={18} /> ЗАПУСТИТЬ FIX</>}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-5 pt-4">
        <div className="bg-slate-900 p-6 rounded-[2rem] border border-slate-800 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Shield size={14} className="text-orange-500" /> Адрес вывода (XMR)
            </label>
            <div className="px-2 py-0.5 bg-orange-500/10 border border-orange-500/20 rounded text-[8px] font-black text-orange-500">SECURE</div>
          </div>
          <input 
            type="text" 
            value={settings.coldWalletXMR}
            onChange={e => setSettings({...settings, coldWalletXMR: e.target.value})}
            placeholder="4..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-[11px] font-mono text-white focus:border-orange-500 outline-none transition-all"
          />
        </div>

        <div className="bg-slate-900 p-4 rounded-[2rem] border border-slate-800">
          <div className="flex items-center justify-between p-4 bg-slate-950/50 rounded-2xl border border-slate-800/50">
             <div className="flex items-center gap-3">
               <div className="p-2 bg-blue-500/10 rounded-xl">
                 <Repeat size={18} className="text-blue-500" />
               </div>
               <div>
                  <p className="text-[11px] font-black text-white uppercase">Авто-обмен</p>
                  <p className="text-[9px] text-slate-500 font-bold uppercase">Все в Monero</p>
               </div>
             </div>
             <button 
               onClick={() => {
                 setSettings({...settings, autoConvert: !settings.autoConvert});
                 window.Telegram?.WebApp?.HapticFeedback.impactOccurred('light');
               }}
               className="transition-transform active:scale-90"
             >
               {settings.autoConvert ? <ToggleRight size={36} className="text-green-500" /> : <ToggleLeft size={36} className="text-slate-700" />}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BotSettingsComponent;
