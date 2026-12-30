import "@fontsource-variable/dm-sans";
import "@fontsource-variable/noto-sans-malayalam";
import "@fontsource/bodoni-moda/400.css";
import "./style.css";
export const metadata = {
  title: "Archana Cineplex Payyanur | Movies, Showtimes & Tickets",
  description:
    "Explore four auditoriums in Payyanur, Kerala. Preview seat views, browse the demo programme and visit BookMyShow for current tickets.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
