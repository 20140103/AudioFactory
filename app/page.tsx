/**
 * Home Page
 * Product introduction and landing page
 */

"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mic, Sparkles, FolderOpen, FileText, Zap, Globe, Shield, ArrowRight } from "lucide-react"
import { Header } from "@/components/layout/header"
import { SiteFooter } from "@/components/layout/site-footer"
import { SignUpDialog } from "@/components/auth/signup-dialog"
import { LoginDialog } from "@/components/auth/login-dialog"
import { useAuth } from "@/lib/context/auth-context"

export default function HomePage() {
  const { user, loading } = useAuth()
  const [signupOpen, setSignupOpen] = React.useState(false)
  const [loginOpen, setLoginOpen] = React.useState(false)
  const isGuest = !loading && !user

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <SignUpDialog
        open={signupOpen}
        onOpenChange={setSignupOpen}
        onSwitchToLogin={() => setLoginOpen(true)}
      />
      <LoginDialog
        open={loginOpen}
        onOpenChange={setLoginOpen}
        onSwitchToSignup={() => setSignupOpen(true)}
      />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="container py-24 md:py-32">
          <div className="mx-auto flex max-w-[980px] flex-col items-center gap-4 text-center">
            <Badge variant="secondary" className="mb-2">
              <Sparkles className="mr-2 h-3 w-3" />
              专业 AI 语音合成平台
            </Badge>
            <h1 className="text-4xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1]">
              AudioFactory
            </h1>
            <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
              高质量文本转语音服务，支持多种语言和语音风格，轻松创建专业音频内容
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              {user ? (
                <>
                  <Link href="/dashboard">
                    <Button size="lg" className="w-full sm:w-auto">
                      进入仪表盘
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/generate">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto">
                      生成音频
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/generate">
                    <Button size="lg" className="w-full sm:w-auto">
                      立即开始
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/features">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto">
                      了解更多
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container py-12 md:py-24">
          <div className="mx-auto max-w-5xl">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                强大功能
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                专业级音频生成工具，满足您的所有需求
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Mic className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>高质量语音合成</CardTitle>
                  <CardDescription>
                    使用先进的 AI 技术，生成自然流畅的语音音频
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 多种语言支持</li>
                    <li>• 丰富的语音风格</li>
                    <li>• 可调节语速和音调</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Globe className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>多语言支持</CardTitle>
                  <CardDescription>
                    支持中文、英文、日文、韩文等多种语言
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 中文（简体/繁体）</li>
                    <li>• 英语（美式/英式）</li>
                    <li>• 日语、韩语、西班牙语等</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <FolderOpen className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>分组管理</CardTitle>
                  <CardDescription>
                    创建分组来组织和管理您的音频文件
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 自定义分组</li>
                    <li>• 批量管理</li>
                    <li>• 快速查找</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>参数模板</CardTitle>
                  <CardDescription>
                    保存常用参数配置，快速复用
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 保存常用配置</li>
                    <li>• 一键应用</li>
                    <li>• 提高效率</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>快速生成</CardTitle>
                  <CardDescription>
                    简单易用的界面，快速生成音频
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 实时预览</li>
                    <li>• 批量生成</li>
                    <li>• 即时下载</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>安全可靠</CardTitle>
                  <CardDescription>
                    企业级安全保障，保护您的数据
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 数据加密</li>
                    <li>• 安全存储</li>
                    <li>• 隐私保护</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        {isGuest && (
        <section className="container py-12 md:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              准备开始了吗？
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              立即注册账户，体验完整的音频生成功能
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" className="w-full sm:w-auto" onClick={() => setSignupOpen(true)}>
                免费注册
              </Button>
              <Link href="/generate">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  立即试用（访客模式）
                </Button>
              </Link>
            </div>
          </div>
        </section>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}
