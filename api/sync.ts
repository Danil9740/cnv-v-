
import { kv } from '@vercel/kv';
import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const settings = req.body;
    // Сохраняем настройки в KV-хранилище (используем единый ключ для простоты)
    await kv.set('bot_settings_global', settings);
    
    return res.status(200).json({ status: 'success', message: 'Settings synced to cloud' });
  } catch (error) {
    console.error('Sync error:', error);
    return res.status(500).json({ error: 'Failed to sync settings' });
  }
}
