
import { kv } from '@vercel/kv';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { PLISIO_API_KEY, PLISIO_BASE_URL } from '../plisioConfig.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  console.log('Automation: Starting distribution cycle using centralized config...');

  try {
    // 1. Получаем актуальные настройки из KV
    const settings: any = await kv.get('bot_settings_global');
    
    if (!settings) {
      console.log('Automation: No cloud settings found. Skipping.');
      return res.status(200).json({ message: 'No settings configured' });
    }

    if (!settings.coldWalletXMR) {
      console.log('Automation: Destination address is missing.');
      return res.status(200).json({ message: 'Address missing' });
    }

    // 2. Получаем список всех валют для аудита
    const currenciesRes = await fetch(`${PLISIO_BASE_URL}/currencies/USD?api_key=${PLISIO_API_KEY}`);
    const currenciesData = await currenciesRes.json();
    
    if (currenciesData.status !== 'success') {
      throw new Error('Failed to fetch currencies list');
    }

    // 3. Проверяем балансы
    const balances: any[] = [];
    let otherFundsDetected = false;
    const activeCids = currenciesData.data.slice(0, 10).map((c: any) => c.cid);
    
    for (const cid of activeCids) {
      const bRes = await fetch(`${PLISIO_BASE_URL}/balances/${cid}?api_key=${PLISIO_API_KEY}`);
      const bData = await bRes.json();
      if (bData.status === 'success' && parseFloat(bData.data.balance) > 0) {
        balances.push(bData.data);
        if (cid !== 'XMR') otherFundsDetected = true;
      }
    }

    const xmrData = balances.find(b => b.currency === 'XMR');
    const currentXMR = xmrData ? parseFloat(xmrData.balance) : 0;

    // 4. Расчет суммы к выводу
    const withdrawPercent = settings.withdrawPercent || 80;
    const amountToWithdraw = (currentXMR * (withdrawPercent / 100)).toFixed(12);

    if (parseFloat(amountToWithdraw) < 0.01) {
      return res.status(200).json({ message: 'Balance too low' });
    }

    // 5. Выполняем вывод XMR
    const withdrawParams = new URLSearchParams({
      api_key: PLISIO_API_KEY,
      currency: 'XMR',
      to: settings.coldWalletXMR,
      amount: amountToWithdraw
    });

    const withdrawRes = await fetch(`${PLISIO_BASE_URL}/operations/withdraw?${withdrawParams.toString()}`);
    const withdrawData = await withdrawRes.json();

    if (withdrawData.status === 'success') {
      return res.status(200).json({ status: 'success', txId: withdrawData.data.id });
    } else {
      return res.status(200).json({ status: 'error', message: withdrawData.data.message });
    }

  } catch (error: any) {
    console.error('Automation Crash:', error);
    return res.status(500).json({ error: error.message });
  }
}
