import './globals.css';
import Providers from '@/providers/Providers';

export const metadata = {
  title: {
    default: 'CINEMA — бронирование билетов в кинотеатр',
    template: '%s | CINEMA',
  },
  description: 'Онлайн-бронирование билетов в кинотеатр: фильмы, сеансы, выбор мест и электронные билеты.',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
