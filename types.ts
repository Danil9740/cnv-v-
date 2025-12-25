
export interface PlisioResponse<T> {
  status: 'success' | 'error';
  data: T;
}

export interface PlisioBalance {
  psys_cid: string;
  currency: string;
  balance: string;
}

export interface PlisioCurrency {
  name: string;
  cid: string;
  currency: string;
  icon: string;
  price_usd: string;
  fiat_rate: string;
}

export interface PlisioOperation {
  id: string;
  type: 'cash_in' | 'cash_out' | 'mass_cash_out' | 'invoice';
  status: 'new' | 'pending' | 'completed' | 'error' | 'expired' | 'cancelled' | 'mismatch' | 'pending internal';
  currency: string;
  amount: string;
  created_at_utc: number;
  tx_url?: string | string[];
  psys_cid?: string;
  params?: {
    order_number?: string;
    source_amount?: string;
    source_currency?: string;
    [key: string]: any;
  };
}

export interface DistributionRule {
  cid: string;
  holdPercent: number;
  withdrawPercent: number;
}

export interface WalletConfig {
  cid: string;
  address: string;
  label: string;
}

export interface BotSettings {
  xmrHoldPercent: number;
  withdrawPercent: number;
  agentCommission: number;
  autoConvert: boolean;
  coldWalletXMR: string;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        setHeaderColor: (color: string) => void;
        isVersionAtLeast: (version: string) => boolean;
        MainButton: {
          text: string;
          color: string;
          textColor: string;
          isVisible: boolean;
          isActive: boolean;
          show: () => void;
          hide: () => void;
          enable: () => void;
          disable: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
          showProgress: (leaveActive: boolean) => void;
          hideProgress: () => void;
          setText: (text: string) => void;
          // Added setParams method to support updating multiple button properties at once
          setParams: (params: { 
            text?: string; 
            color?: string; 
            text_color?: string; 
            is_active?: boolean; 
            is_visible?: boolean 
          }) => void;
        };
        HapticFeedback: {
          notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
          impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
        };
        showAlert: (message: string) => void;
        showConfirm: (message: string, callback: (ok: boolean) => void) => void;
      };
    };
  }
}
