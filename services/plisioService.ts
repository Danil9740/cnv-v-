
import { PlisioResponse, PlisioBalance, PlisioOperation, PlisioCurrency } from '../types.ts';
import { PLISIO_API_KEY, PLISIO_BASE_URL } from '../plisioConfig.ts';

/**
 * Используем проверенный прокси.
 */
const PROXY_URL = 'https://corsproxy.io/?';

const getUrl = (endpoint: string, params: Record<string, string | number | undefined> = {}) => {
  const apiParams: Record<string, string> = {
    api_key: PLISIO_API_KEY,
  };

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      apiParams[key] = value.toString();
    }
  }
  
  apiParams['_ts'] = Date.now().toString();
  apiParams['_v'] = '3.0.5';

  const query = new URLSearchParams(apiParams);
  const fullUrl = `${PLISIO_BASE_URL}${endpoint}?${query.toString()}`;
  return `${PROXY_URL}${encodeURIComponent(fullUrl)}`;
};

const safeFetch = async <T>(url: string): Promise<T | null> => {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Cache-Control': 'no-cache'
      }
    });

    if (!response.ok) return null;
    return await response.json();
  } catch (err) {
    console.error(`Plisio Fetch Error:`, err);
    return null;
  }
};

export const plisioService = {
  async getCurrencies(): Promise<PlisioCurrency[]> {
    const json = await safeFetch<PlisioResponse<PlisioCurrency[]>>(getUrl('/currencies/USD'));
    return json && json.status === 'success' ? json.data : [];
  },

  async getBalances(): Promise<PlisioBalance[]> {
    const active = await this.getCurrencies();
    if (!active.length) return [];

    const promises = active.slice(0, 15).map(async (c) => {
      const json = await safeFetch<PlisioResponse<PlisioBalance>>(getUrl(`/balances/${c.cid}`));
      return json && json.status === 'success' ? json.data : null;
    });

    const results = await Promise.all(promises);
    return results.filter((b): b is PlisioBalance => b !== null);
  },

  async getAllTransactions(): Promise<PlisioOperation[]> {
    try {
      const [opsRes, invRes] = await Promise.all([
        safeFetch<any>(getUrl('/operations', { limit: 50 })),
        safeFetch<any>(getUrl('/invoices', { limit: 50 }))
      ]);

      let allData: any[] = [];

      if (opsRes?.status === 'success' && opsRes.data) {
        const ops = opsRes.data.operations || opsRes.data.list || (Array.isArray(opsRes.data) ? opsRes.data : []);
        allData = [...allData, ...ops];
      }

      if (invRes?.status === 'success' && invRes.data) {
        const invs = invRes.data.list || invRes.data.invoices || (Array.isArray(invRes.data) ? invRes.data : []);
        const mappedInvs = invs.map((i: any) => ({ ...i, type: i.type || 'invoice' }));
        allData = [...allData, ...mappedInvs];
      }

      const uniqueData = Array.from(new Map(allData.map(item => [item.id, item])).values());
      const sorted = uniqueData.sort((a, b) => {
        const tA = parseInt(a.created_at_utc || 0);
        const tB = parseInt(b.created_at_utc || 0);
        return tB - tA;
      });

      return sorted as PlisioOperation[];
    } catch (err) {
      console.error('Error in getAllTransactions:', err);
      return [];
    }
  },

  async withdraw(params: { currency: string; to: string; amount: string }): Promise<any> {
    const json = await safeFetch<any>(getUrl('/operations/withdraw', params));
    return json || { status: 'error' };
  }
};
