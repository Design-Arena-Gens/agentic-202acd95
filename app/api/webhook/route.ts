import { NextRequest, NextResponse } from 'next/server';
import { initBot, initDemoData } from '@/lib/bot';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';

let botInitialized = false;

export async function POST(req: NextRequest) {
  try {
    if (!BOT_TOKEN) {
      return NextResponse.json({ error: 'Bot token not configured' }, { status: 500 });
    }

    if (!botInitialized) {
      initDemoData();
      botInitialized = true;
    }

    const bot = initBot(BOT_TOKEN);
    const body = await req.json();

    await bot.handleUpdate(body);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'Bot webhook endpoint',
    configured: !!BOT_TOKEN
  });
}
