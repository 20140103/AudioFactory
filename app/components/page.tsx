/**
 * Components Showcase Page
 * Design system components demonstration
 */

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { Alert, AlertDescription, AlertTitle, AlertIcon } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { SkipToContent } from "@/components/ui/skip-to-content"
import { ToastProvider, useToast } from "@/components/ui/toast-provider"
import { Header } from "@/components/layout/header"

function ComponentShowcase() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const [textareaValue, setTextareaValue] = useState("")
  const [inputError, setInputError] = useState(false)
  const { addToast } = useToast()

  return (
    <div className="container mx-auto p-6 space-y-8">
      <SkipToContent />

      <main id="main-content" className="space-y-12">
        <div>
          <h1 className="text-4xl font-bold mb-2">设计系统组件展示</h1>
          <p className="text-muted-foreground">
            所有可用的 UI 组件和它们的变体
          </p>
        </div>

        {/* Buttons Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">按钮 (Buttons)</h2>
          <div className="flex flex-wrap gap-4">
            <Button>默认按钮</Button>
            <Button variant="primary">主要按钮</Button>
            <Button variant="secondary">次要按钮</Button>
            <Button variant="outline">轮廓按钮</Button>
            <Button variant="ghost">幽灵按钮</Button>
            <Button variant="link">链接按钮</Button>
            <Button disabled>禁用按钮</Button>
            <Button isLoading>加载中</Button>
          </div>
        </section>

        {/* Form Elements Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">表单元素</h2>
          <div className="space-y-4 max-w-md">
            <div className="space-y-2">
              <Label htmlFor="demo-input">输入框</Label>
              <Input
                id="demo-input"
                placeholder="输入一些文本..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                error={inputError}
                errorMessage={inputError ? "这是一个错误示例" : undefined}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="demo-textarea">文本区域</Label>
              <Textarea
                id="demo-textarea"
                placeholder="输入多行文本..."
                value={textareaValue}
                onChange={(e) => setTextareaValue(e.target.value)}
              />
            </div>
            <Button onClick={() => setInputError(!inputError)}>
              切换错误状态
            </Button>
          </div>
        </section>

        {/* Cards Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">卡片 (Cards)</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>卡片标题</CardTitle>
                <CardDescription>卡片描述文本</CardDescription>
              </CardHeader>
              <CardContent>
                <p>这是卡片的内容区域。</p>
              </CardContent>
              <CardFooter>
                <Button>操作按钮</Button>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>另一个卡片</CardTitle>
                <CardDescription>展示不同的内容</CardDescription>
              </CardHeader>
              <CardContent>
                <p>卡片可以包含任何内容。</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Alerts Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">提示 (Alerts)</h2>
          <div className="space-y-4">
            <Alert variant="default">
              <AlertTitle>默认提示</AlertTitle>
              <AlertDescription>这是一条默认提示信息。</AlertDescription>
            </Alert>
            <Alert variant="success">
              <AlertTitle>成功</AlertTitle>
              <AlertDescription>操作成功完成！</AlertDescription>
            </Alert>
            <Alert variant="error">
              <AlertTitle>错误</AlertTitle>
              <AlertDescription>发生了一个错误。</AlertDescription>
            </Alert>
            <Alert variant="warning">
              <AlertTitle>警告</AlertTitle>
              <AlertDescription>请注意这个警告信息。</AlertDescription>
            </Alert>
            <Alert variant="info">
              <AlertTitle>信息</AlertTitle>
              <AlertDescription>这是一条信息提示。</AlertDescription>
            </Alert>
          </div>
        </section>

        {/* Badges Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">徽章 (Badges)</h2>
          <div className="flex flex-wrap gap-2">
            <Badge>默认</Badge>
            <Badge variant="secondary">次要</Badge>
            <Badge variant="outline">轮廓</Badge>
            <Badge variant="destructive">危险</Badge>
          </div>
        </section>

        {/* Loading & Skeletons Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">加载状态</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <LoadingSpinner />
              <span>加载中...</span>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </section>

        {/* Dialog Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">对话框 (Dialog)</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>打开对话框</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>对话框标题</DialogTitle>
                <DialogDescription>
                  这是对话框的描述文本。您可以在这里放置任何内容。
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <p>对话框内容区域</p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={() => setIsDialogOpen(false)}>确认</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </section>

        {/* Tooltips Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">工具提示 (Tooltips)</h2>
          <TooltipProvider>
            <div className="flex gap-4">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline">悬停查看提示</Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>这是一个工具提示</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
        </section>

        {/* Toasts Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">通知 (Toasts)</h2>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => addToast({ title: "成功", description: "操作成功完成", variant: "success" })}
            >
              成功通知
            </Button>
            <Button
              onClick={() => addToast({ title: "错误", description: "发生了一个错误", variant: "error" })}
            >
              错误通知
            </Button>
            <Button
              onClick={() => addToast({ title: "警告", description: "请注意", variant: "warning" })}
            >
              警告通知
            </Button>
            <Button
              onClick={() => addToast({ title: "信息", description: "这是一条信息", variant: "info" })}
            >
              信息通知
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default function ComponentsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <ToastProvider>
        <ComponentShowcase />
      </ToastProvider>
    </div>
  )
}
