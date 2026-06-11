import type { Metadata } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/lib/context/auth-context"
import { ToastProvider } from "@/components/ui/toast-provider"
import { QueryProvider } from "@/lib/providers/query-provider"

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "AudioFactory - AI 语音合成",
    template: "%s | AudioFactory",
  },
  description: "使用 AI 驱动的 TTS 技术，从文本生成高质量音频",
  applicationName: "AudioFactory",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" className={fontSans.variable}>
      {/* suppressHydrationWarning: Browser extensions (like DemoWay) may add attributes to body */}
      <body className="font-sans antialiased" suppressHydrationWarning>
        <QueryProvider>
          <AuthProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
