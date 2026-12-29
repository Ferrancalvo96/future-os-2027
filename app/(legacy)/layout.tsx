import "@fontsource-variable/dm-sans";
import "@fontsource-variable/newsreader";
import "./style.css";
export const metadata = {
  title: "Future OS · 2027",
  description: "Turn your vision into monthly actions.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
