import { Storage } from '../../components/Storage';
import '@fontsource-variable/inter/index.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './side.css';
export const metadata = {
  title: 'SIDE OUT. — Build a life worth living.',
  description: 'Purpose. Performance. Balance.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icons/192.png', apple: '/icons/192.png' },
};
export const viewport = { themeColor: '#F5F5F0', viewportFit: 'cover' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Storage>{children}</Storage>
      </body>
    </html>
  );
}
