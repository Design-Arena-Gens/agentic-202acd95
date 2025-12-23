import React from 'react';

export default function Home() {
  return (
    <div style={{
      fontFamily: 'system-ui, -apple-system, sans-serif',
      maxWidth: '800px',
      margin: '0 auto',
      padding: '40px 20px',
      lineHeight: '1.6'
    }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '20px' }}>🏡 CRM для агентства недвижимости</h1>

      <div style={{
        background: '#f0f7ff',
        border: '2px solid #0066cc',
        borderRadius: '8px',
        padding: '20px',
        marginBottom: '30px'
      }}>
        <h2 style={{ marginTop: 0 }}>✅ Бот успешно развернут!</h2>
        <p>Telegram бот для управления клиентами агентства недвижимости готов к работе.</p>
      </div>

      <h2>📋 Возможности бота:</h2>
      <ul style={{ fontSize: '1.1rem' }}>
        <li><strong>🔍 Поиск недвижимости</strong> - просмотр доступных объектов</li>
        <li><strong>📅 Запись на просмотр</strong> - клиенты могут записаться на просмотр объектов</li>
        <li><strong>📋 Управление заявками</strong> - отслеживание всех просмотров</li>
        <li><strong>👤 Профиль клиента</strong> - информация о клиенте и его статусе</li>
        <li><strong>📞 Контакты агентства</strong> - быстрый доступ к контактам</li>
        <li><strong>📊 Админ-панель</strong> - статистика и управление (команда /admin)</li>
      </ul>

      <h2>🚀 Как использовать:</h2>
      <ol style={{ fontSize: '1.1rem' }}>
        <li>Найдите вашего бота в Telegram по токену</li>
        <li>Отправьте команду <code style={{
          background: '#f4f4f4',
          padding: '2px 6px',
          borderRadius: '3px',
          fontFamily: 'monospace'
        }}>/start</code></li>
        <li>Используйте кнопки меню для навигации</li>
      </ol>

      <h2>🔧 Настройка webhook:</h2>
      <p>После развертывания выполните запрос для настройки webhook:</p>
      <pre style={{
        background: '#1e1e1e',
        color: '#d4d4d4',
        padding: '15px',
        borderRadius: '5px',
        overflow: 'auto',
        fontFamily: 'monospace'
      }}>
curl -X POST https://agentic-202acd95.vercel.app/api/setup
      </pre>

      <h2>🎯 Демо-данные:</h2>
      <p>В системе уже созданы 5 демонстрационных объектов недвижимости:</p>
      <ul>
        <li>Квартира в центре - 12,5 млн ₽</li>
        <li>Загородный дом - 25 млн ₽</li>
        <li>Коммерческое помещение - 18 млн ₽</li>
        <li>Участок под застройку - 3,5 млн ₽</li>
        <li>Студия в новостройке - 4,8 млн ₽</li>
      </ul>

      <h2>👨‍💼 Админ команды:</h2>
      <ul style={{ fontFamily: 'monospace', fontSize: '0.95rem' }}>
        <li><code>/admin</code> - общая статистика</li>
        <li><code>/listclients</code> - список всех клиентов</li>
        <li><code>/listviewings</code> - список всех просмотров</li>
      </ul>

      <div style={{
        marginTop: '40px',
        padding: '20px',
        background: '#fff3cd',
        borderRadius: '8px',
        border: '1px solid #ffc107'
      }}>
        <h3 style={{ marginTop: 0 }}>⚙️ Требуется переменная окружения:</h3>
        <p>Установите <code>TELEGRAM_BOT_TOKEN</code> в настройках Vercel:</p>
        <pre style={{
          background: '#f4f4f4',
          padding: '10px',
          borderRadius: '5px',
          fontFamily: 'monospace',
          fontSize: '0.9rem'
        }}>
TELEGRAM_BOT_TOKEN=your_bot_token_here
        </pre>
        <p style={{ fontSize: '0.9rem', marginBottom: 0 }}>
          Получить токен можно у <a href="https://t.me/BotFather" target="_blank" rel="noopener">@BotFather</a> в Telegram
        </p>
      </div>

      <div style={{
        marginTop: '30px',
        fontSize: '0.9rem',
        color: '#666',
        borderTop: '1px solid #ddd',
        paddingTop: '20px'
      }}>
        <p>Создано для агентства недвижимости • Powered by Next.js & Telegraf</p>
      </div>
    </div>
  );
}
