import { SettingsNav } from "@/components/settings/settings-nav"

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 container mx-auto p-4 md:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">设置</h1>
            <p className="text-muted-foreground">管理账户、TTS 平台与偏好</p>
          </div>
          <SettingsNav />
          {children}
        </div>
      </main>
    </div>
  )
}
