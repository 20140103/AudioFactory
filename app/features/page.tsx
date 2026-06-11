/**
 * Features Page
 * Detailed product features and capabilities
 */

"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Mic,
  Globe,
  FolderOpen,
  FileText,
  Zap,
  Shield,
  Users,
  Download,
  Search,
  Settings,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"
import { Header } from "@/components/layout/header"
import { SiteFooter } from "@/components/layout/site-footer"
import { SignUpDialog } from "@/components/auth/signup-dialog"
import { LoginDialog } from "@/components/auth/login-dialog"
import { useAuth } from "@/lib/context/auth-context"

const features = [
  {
    icon: Mic,
    title: "高质量语音合成",
    description: "使用先进的 AI 技术，生成自然流畅的语音音频",
    details: [
      "支持多种语言和方言",
      "丰富的语音风格选择",
      "可调节语速、音调和情感",
      "实时预览和试听",
      "批量生成支持",
    ],
  },
  {
    icon: Globe,
    title: "多语言支持",
    description: "支持全球主要语言，满足国际化需求",
    details: [
      "中文（简体/繁体）",
      "英语（美式/英式）",
      "日语、韩语、西班牙语",
      "法语、德语、意大利语",
      "更多语言持续更新",
    ],
  },
  {
    icon: FolderOpen,
    title: "智能分组管理",
    description: "创建分组来组织和管理您的音频文件",
    details: [
      "自定义分组名称和描述",
      "批量移动和删除",
      "快速搜索和过滤",
      "分组内文件排序",
      "分组统计信息",
    ],
  },
  {
    icon: FileText,
    title: "参数模板系统",
    description: "保存常用参数配置，快速复用提高效率",
    details: [
      "保存语言、语音、风格配置",
      "一键应用模板",
      "模板分类管理",
      "模板分享功能",
      "模板导入导出",
    ],
  },
  {
    icon: Zap,
    title: "快速批量生成",
    description: "高效处理大量文本，快速生成音频",
    details: [
      "顺序批量生成",
      "实时进度跟踪",
      "错误自动重试",
      "生成队列管理",
      "批量下载支持",
    ],
  },
  {
    icon: Search,
    title: "强大的搜索功能",
    description: "快速找到您需要的音频文件",
    details: [
      "全文搜索",
      "按日期范围过滤",
      "按分组和语音特征过滤",
      "搜索结果排序",
      "高级筛选选项",
    ],
  },
  {
    icon: Users,
    title: "访客和注册用户",
    description: "灵活的访问模式，满足不同需求",
    details: [
      "访客模式：无需注册即可试用",
      "注册用户：完整功能访问",
      "配额管理系统",
      "使用统计和报告",
      "个性化设置",
    ],
  },
  {
    icon: Shield,
    title: "安全可靠",
    description: "企业级安全保障，保护您的数据",
    details: [
      "数据加密存储",
      "安全的文件访问",
      "隐私保护",
      "定期数据备份",
      "合规性认证",
    ],
  },
]

export default function FeaturesPage() {
  const { user, loading } = useAuth()
  const isGuest = !loading && !user
  const [signupOpen, setSignupOpen] = React.useState(false)
  const [loginOpen, setLoginOpen] = React.useState(false)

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
        <section className="container py-12 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-4">
              功能详情
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              AudioFactory 功能
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              探索 AudioFactory 的强大功能，了解如何提升您的音频生成效率
            </p>
          </div>
        </section>

        {/* Features Grid */}
        <section className="container py-12">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 md:grid-cols-2">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <Card key={index} className="h-full">
                    <CardHeader>
                      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle className="text-2xl">{feature.title}</CardTitle>
                      <CardDescription className="text-base">
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {feature.details.map((detail, detailIndex) => (
                          <li key={detailIndex} className="flex items-start space-x-2">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary shrink-0" />
                            <span className="text-sm text-muted-foreground">{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="container py-12 md:py-24">
          <div className="mx-auto max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                应用场景
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                AudioFactory 适用于各种音频内容创作场景
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>内容创作</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    为视频、播客、有声书等内容快速生成高质量配音
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>教育培训</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    制作多语言教学音频，提升学习体验
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>企业应用</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    为产品演示、客服系统等生成专业语音内容
                  </p>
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
              准备开始使用？
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              立即注册或试用，体验 AudioFactory 的强大功能
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" className="w-full sm:w-auto" onClick={() => setSignupOpen(true)}>
                免费注册
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Link href="/generate">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  立即试用
                </Button>
              </Link>
            </div>
          </div>
        </section>
        )}
      </main>

      <SiteFooter showHomeLink />
    </div>
  )
}
