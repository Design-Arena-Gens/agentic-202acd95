import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CRM Агентство Недвижимости - Telegram Bot',
  description: 'Система управления клиентами для агентства недвижимости',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
