import "./globals.css";
import Navbar from "../Components/Navbar";

export const metadata = {
  title: "Maxpay | Recharge & Financial Services",
  description: "Maxpay Recharge and Financial Services Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}