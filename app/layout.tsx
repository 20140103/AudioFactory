import type { Metadata } from "next"
import "./globals.css"
import { AuthProvider } from "@/lib/context/auth-context"
import { ToastProvider } from "@/components/ui/toast-provider"
import { QueryProvider } from "@/lib/providers/query-provider"

export const metadata: Metadata = {
  title: "AudioFactory - Text-to-Speech Audio Generation",
  description: "Generate high-quality audio from text using AI-powered TTS",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      {/* suppressHydrationWarning: Browser extensions (like DemoWay) may add attributes to body */}
      <body suppressHydrationWarning>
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
