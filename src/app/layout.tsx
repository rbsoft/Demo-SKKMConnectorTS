import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Демо SkkmConnector",
    description: "Интерактивное демо TypeScript-коннектора RBSoftSkkm к Серверу ККМ 4.0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="ru" className="h-full">
            <body className="h-full bg-[#17171a] text-[#e6e6ea]" suppressHydrationWarning>
                {children}
            </body>
        </html>
    );
}
