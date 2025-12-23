import { NextRequest, NextResponse } from 'next/server';
import { initBot } from '@/lib/bot';

export async function POST(req: NextRequest) {
  try {
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

    if (!BOT_TOKEN) {
      return NextResponse.json({ error: 'TELEGRAM_BOT_TOKEN not set' }, { status: 500 });
    }

    const webhookUrl = `${process.env.VERCEL_URL || req.headers.get('host')}/api/webhook`;
    const fullWebhookUrl = webhookUrl.startsWith('http') ? webhookUrl : `https://${webhookUrl}`;

    const bot = initBot(BOT_TOKEN);

    await bot.telegram.setWebhook(fullWebhookUrl);

    return NextResponse.json({
      ok: true,
      webhook: fullWebhookUrl,
      message: 'Webhook configured successfully'
    });
  } catch (error: any) {
    console.error('Setup error:', error);
    return NextResponse.json({
      error: 'Failed to setup webhook',
      details: error.message
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

    if (!BOT_TOKEN) {
      return NextResponse.json({ error: 'TELEGRAM_BOT_TOKEN not set' }, { status: 500 });
    }

    const bot = initBot(BOT_TOKEN);
    const webhookInfo = await bot.telegram.getWebhookInfo();

    return NextResponse.json({
      configured: !!webhookInfo.url,
      webhook: webhookInfo.url,
      pending_updates: webhookInfo.pending_update_count
    });
  } catch (error: any) {
    return NextResponse.json({
      error: 'Failed to get webhook info',
      details: error.message
    }, { status: 500 });
  }
}
