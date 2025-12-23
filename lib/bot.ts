import { Telegraf, Markup, Context } from 'telegraf';
import { db } from './db';

interface SessionData {
  step?: string;
  tempData?: any;
}

interface BotContext extends Context {
  session?: SessionData;
}

let bot: Telegraf<BotContext> | null = null;

export function initBot(token: string): Telegraf<BotContext> {
  if (bot) return bot;

  bot = new Telegraf<BotContext>(token);

  // Session simulation
  const sessions = new Map<number, SessionData>();

  bot.use((ctx, next) => {
    if (ctx.from) {
      if (!sessions.has(ctx.from.id)) {
        sessions.set(ctx.from.id, {});
      }
      ctx.session = sessions.get(ctx.from.id);
    }
    return next();
  });

  // Start command
  bot.command('start', (ctx) => {
    const telegramId = ctx.from?.id;
    if (!telegramId) return;

    let client = db.getClientByTelegramId(telegramId);

    if (!client) {
      client = db.addClient({
        name: ctx.from.first_name + (ctx.from.last_name ? ' ' + ctx.from.last_name : ''),
        phone: '',
        telegram_id: telegramId,
        status: 'new'
      });
    }

    ctx.reply(
      `🏡 Добро пожаловать в CRM агентства недвижимости!\n\n` +
      `Я помогу вам найти идеальную недвижимость.\n\n` +
      `Выберите действие:`,
      Markup.keyboard([
        ['🔍 Искать недвижимость', '📋 Мои заявки'],
        ['📞 Связаться с агентом', '👤 Мой профиль']
      ]).resize()
    );
  });

  // Search properties
  bot.hears('🔍 Искать недвижимость', (ctx) => {
    const properties = db.getAvailableProperties();

    if (properties.length === 0) {
      ctx.reply('К сожалению, сейчас нет доступных объектов. Попробуйте позже.');
      return;
    }

    ctx.reply(
      `Найдено ${properties.length} объектов:\n\n` +
      properties.slice(0, 5).map((p, i) =>
        `${i + 1}. ${p.title}\n` +
        `   📍 ${p.location}\n` +
        `   💰 ${p.price.toLocaleString('ru-RU')} ₽\n` +
        `   📐 ${p.area} м²\n` +
        `   ID: /view_${p.id}`
      ).join('\n\n'),
      Markup.keyboard([
        ['🔙 Назад в меню']
      ]).resize()
    );
  });

  // View property details
  bot.hears(/\/view_(.+)/, (ctx) => {
    const propertyId = ctx.match[1];
    const property = db.getProperty(propertyId);

    if (!property) {
      ctx.reply('Объект не найден.');
      return;
    }

    const typeNames = {
      apartment: 'Квартира',
      house: 'Дом',
      commercial: 'Коммерческая',
      land: 'Участок'
    };

    ctx.reply(
      `🏡 ${property.title}\n\n` +
      `Тип: ${typeNames[property.type]}\n` +
      `📍 Расположение: ${property.location}\n` +
      `💰 Цена: ${property.price.toLocaleString('ru-RU')} ₽\n` +
      `📐 Площадь: ${property.area} м²\n` +
      (property.rooms ? `🚪 Комнат: ${property.rooms}\n` : '') +
      `\n${property.description}\n\n` +
      `Статус: ${property.status === 'available' ? '✅ Доступен' : '❌ Недоступен'}`,
      Markup.inlineKeyboard([
        [Markup.button.callback('📅 Записаться на просмотр', `schedule_${propertyId}`)],
        [Markup.button.callback('📞 Связаться с агентом', 'contact_agent')]
      ])
    );
  });

  // Schedule viewing
  bot.action(/schedule_(.+)/, (ctx) => {
    const propertyId = ctx.match[1];
    const property = db.getProperty(propertyId);

    if (!property || !ctx.from) {
      ctx.answerCbQuery('Ошибка при записи');
      return;
    }

    const client = db.getClientByTelegramId(ctx.from.id);
    if (!client) {
      ctx.answerCbQuery('Пожалуйста, начните с команды /start');
      return;
    }

    // Schedule viewing for tomorrow at 12:00
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(12, 0, 0, 0);

    const viewing = db.addViewing({
      client_id: client.id,
      property_id: propertyId,
      date: tomorrow,
      status: 'scheduled'
    });

    ctx.answerCbQuery('✅ Просмотр запланирован!');
    ctx.reply(
      `✅ Просмотр успешно запланирован!\n\n` +
      `Объект: ${property.title}\n` +
      `Дата: ${tomorrow.toLocaleDateString('ru-RU')} в 12:00\n\n` +
      `Наш агент свяжется с вами для подтверждения.`
    );

    // Update client status
    if (client.status === 'new') {
      db.updateClient(client.id, { status: 'contacted' });
    }
  });

  // My requests
  bot.hears('📋 Мои заявки', (ctx) => {
    if (!ctx.from) return;

    const client = db.getClientByTelegramId(ctx.from.id);
    if (!client) {
      ctx.reply('Пожалуйста, начните с команды /start');
      return;
    }

    const viewings = db.getClientViewings(client.id);

    if (viewings.length === 0) {
      ctx.reply('У вас пока нет запланированных просмотров.');
      return;
    }

    const statusNames = {
      scheduled: '📅 Запланирован',
      completed: '✅ Завершен',
      cancelled: '❌ Отменен'
    };

    ctx.reply(
      `Ваши просмотры:\n\n` +
      viewings.map((v, i) => {
        const property = db.getProperty(v.property_id);
        return `${i + 1}. ${property?.title || 'Неизвестно'}\n` +
          `   Дата: ${v.date.toLocaleDateString('ru-RU')}\n` +
          `   Статус: ${statusNames[v.status]}`;
      }).join('\n\n')
    );
  });

  // Contact agent
  bot.hears(['📞 Связаться с агентом'], (ctx) => {
    ctx.reply(
      '📞 Наши контакты:\n\n' +
      'Телефон: +7 (999) 123-45-67\n' +
      'Email: info@realestate-agency.ru\n' +
      'Часы работы: Пн-Пт 9:00-18:00'
    );
  });

  bot.action('contact_agent', (ctx) => {
    ctx.answerCbQuery();
    ctx.reply(
      '📞 Наши контакты:\n\n' +
      'Телефон: +7 (999) 123-45-67\n' +
      'Email: info@realestate-agency.ru\n' +
      'Часы работы: Пн-Пт 9:00-18:00'
    );
  });

  // My profile
  bot.hears('👤 Мой профиль', (ctx) => {
    if (!ctx.from) return;

    const client = db.getClientByTelegramId(ctx.from.id);
    if (!client) {
      ctx.reply('Пожалуйста, начните с команды /start');
      return;
    }

    const statusNames = {
      new: '🆕 Новый',
      contacted: '📞 В работе',
      viewing: '👀 На просмотре',
      negotiating: '💼 Переговоры',
      closed: '✅ Сделка закрыта',
      lost: '❌ Отказ'
    };

    ctx.reply(
      `👤 Ваш профиль:\n\n` +
      `Имя: ${client.name}\n` +
      `Телефон: ${client.phone || 'не указан'}\n` +
      `Статус: ${statusNames[client.status]}\n` +
      (client.budget ? `Бюджет: ${client.budget}\n` : '') +
      (client.property_type ? `Тип недвижимости: ${client.property_type}\n` : '') +
      (client.location ? `Желаемый район: ${client.location}\n` : '')
    );
  });

  // Back to menu
  bot.hears('🔙 Назад в меню', (ctx) => {
    ctx.reply(
      'Главное меню:',
      Markup.keyboard([
        ['🔍 Искать недвижимость', '📋 Мои заявки'],
        ['📞 Связаться с агентом', '👤 Мой профиль']
      ]).resize()
    );
  });

  // Admin commands
  bot.command('admin', (ctx) => {
    const clients = db.getAllClients();
    const properties = db.getAllProperties();
    const viewings = db.getAllViewings();

    ctx.reply(
      `📊 Статистика CRM:\n\n` +
      `👥 Клиентов: ${clients.length}\n` +
      `🏡 Объектов: ${properties.length}\n` +
      `📅 Просмотров: ${viewings.length}\n\n` +
      `Команды:\n` +
      `/addproperty - Добавить объект\n` +
      `/listclients - Список клиентов\n` +
      `/listviewings - Список просмотров`
    );
  });

  bot.command('listclients', (ctx) => {
    const clients = db.getAllClients();

    if (clients.length === 0) {
      ctx.reply('Клиентов пока нет.');
      return;
    }

    ctx.reply(
      `👥 Клиенты (${clients.length}):\n\n` +
      clients.slice(0, 10).map((c, i) =>
        `${i + 1}. ${c.name}\n` +
        `   Статус: ${c.status}\n` +
        `   Дата: ${c.created_at.toLocaleDateString('ru-RU')}`
      ).join('\n\n')
    );
  });

  bot.command('listviewings', (ctx) => {
    const viewings = db.getAllViewings();

    if (viewings.length === 0) {
      ctx.reply('Просмотров пока нет.');
      return;
    }

    ctx.reply(
      `📅 Просмотры (${viewings.length}):\n\n` +
      viewings.slice(0, 10).map((v, i) => {
        const property = db.getProperty(v.property_id);
        const client = db.getClient(v.client_id);
        return `${i + 1}. ${property?.title || 'N/A'}\n` +
          `   Клиент: ${client?.name || 'N/A'}\n` +
          `   Дата: ${v.date.toLocaleDateString('ru-RU')}\n` +
          `   Статус: ${v.status}`;
      }).join('\n\n')
    );
  });

  return bot;
}

export function getBot(): Telegraf<BotContext> | null {
  return bot;
}

// Initialize demo data
export function initDemoData() {
  // Add demo properties
  db.addProperty({
    title: 'Современная квартира в центре',
    type: 'apartment',
    price: 12500000,
    location: 'Центральный район, ул. Ленина 45',
    area: 85,
    rooms: 3,
    description: 'Просторная 3-комнатная квартира с евроремонтом. Высокие потолки, панорамные окна, современная техника.',
    status: 'available'
  });

  db.addProperty({
    title: 'Загородный дом с участком',
    type: 'house',
    price: 25000000,
    location: 'Коттеджный поселок "Зеленая долина"',
    area: 220,
    rooms: 5,
    description: 'Двухэтажный дом из кирпича. Участок 15 соток с ландшафтным дизайном. Гараж на 2 машины.',
    status: 'available'
  });

  db.addProperty({
    title: 'Коммерческое помещение',
    type: 'commercial',
    price: 18000000,
    location: 'ТЦ "Галерея", 2 этаж',
    area: 120,
    description: 'Помещение свободной планировки в действующем торговом центре. Высокий трафик, отдельный вход.',
    status: 'available'
  });

  db.addProperty({
    title: 'Участок под застройку',
    type: 'land',
    price: 3500000,
    location: 'Деревня Сосновка, 25 км от города',
    area: 1200,
    description: 'Ровный участок 12 соток. Электричество подведено, возможность подключения газа. Тихое место.',
    status: 'available'
  });

  db.addProperty({
    title: 'Студия в новостройке',
    type: 'apartment',
    price: 4800000,
    location: 'ЖК "Солнечный", корпус 3',
    area: 32,
    rooms: 1,
    description: 'Квартира-студия в новом доме. Сдача в 2024 году. Закрытая территория, детская площадка.',
    status: 'available'
  });
}
