import "./globals.css";

export const metadata = {
  title: "Maxpay | Admin Panel",
  description: "Maxpay Recharge and Financial Services Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}