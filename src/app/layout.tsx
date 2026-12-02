import type { Metadata } from "next";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "TrustSign – Quản lý và ký hợp đồng điện tử",
  description: "Nền tảng quản lý và ký kết hợp đồng điện tử TrustSign",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning className="h-full">
      <body className="min-h-full flex flex-col bg-page text-fg font-sans antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
