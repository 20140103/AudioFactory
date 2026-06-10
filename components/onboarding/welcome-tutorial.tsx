/**
 * Welcome Tutorial Component
 * Step-by-step onboarding guide for new users
 */

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mic, FolderOpen, FileText, Sparkles, ArrowRight, ArrowLeft, X } from "lucide-react"
import { useAuth } from "@/lib/context/auth-context"

interface TutorialStep {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  features: string[]
}

const tutorialSteps: TutorialStep[] = [
  {
    id: "welcome",
    title: "欢迎使用 AudioFactory",
    description: "让我们快速了解如何使用这个强大的文本转语音平台",
    icon: <Sparkles className="h-12 w-12 text-primary" />,
    features: [
      "高质量 AI 语音合成",
      "支持多种语言和语音",
      "轻松管理和组织音频文件",
    ],
  },
  {
    id: "generation",
    title: "音频生成",
    description: "输入文本，选择语言和语音，即可生成高质量音频",
    icon: <Mic className="h-12 w-12 text-primary" />,
    features: [
      "支持多种语言和语音风格",
      "可调整语速和风格参数",
      "实时预览和下载",
    ],
  },
  {
    id: "groups",
    title: "分组管理",
    description: "创建分组来组织和管理您的音频文件",
    icon: <FolderOpen className="h-12 w-12 text-primary" />,
    features: [
      "创建自定义分组",
      "批量管理音频文件",
      "快速查找和访问",
    ],
  },
  {
    id: "templates",
    title: "参数模板",
    description: "保存常用参数配置为模板，快速复用",
    icon: <FileText className="h-12 w-12 text-primary" />,
    features: [
      "保存常用参数组合",
      "一键应用模板",
      "提高工作效率",
    ],
  },
]

export function WelcomeTutorial() {
  const router = useRouter()
  const { user } = useAuth()
  const [currentStep, setCurrentStep] = React.useState(0)
  const [isCompleting, setIsCompleting] = React.useState(false)

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleComplete()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSkip = async () => {
    await markOnboardingComplete()
    router.push("/generate")
  }

  const handleComplete = async () => {
    setIsCompleting(true)
    await markOnboardingComplete()
    router.push("/generate")
  }

  const markOnboardingComplete = async () => {
    if (!user) return

    try {
      const response = await fetch("/api/users/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: true }),
      })

      if (!response.ok) {
        console.error("Failed to mark onboarding as complete")
      }
    } catch (error) {
      console.error("Error marking onboarding complete:", error)
    }
  }

  const currentStepData = tutorialSteps[currentStep]
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === tutorialSteps.length - 1

  return (
    <div className="container flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            {currentStepData.icon}
          </div>
          <CardTitle className="text-2xl">{currentStepData.title}</CardTitle>
          <CardDescription className="text-base">{currentStepData.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center space-x-2">
            {tutorialSteps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all ${index === currentStep
                    ? "w-8 bg-primary"
                    : index < currentStep
                      ? "w-2 bg-primary/50"
                      : "w-2 bg-muted"
                  }`}
                aria-label={`步骤 ${index + 1}`}
              />
            ))}
          </div>

          <div className="space-y-3">
            {currentStepData.features.map((feature, index) => (
              <div key={index} className="flex items-start space-x-3">
                <Badge variant="secondary" className="mt-0.5">
                  {index + 1}
                </Badge>
                <p className="text-sm text-muted-foreground">{feature}</p>
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <div>
            {!isFirstStep && (
              <Button variant="secondary" onClick={handlePrevious} disabled={isCompleting}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                上一步
              </Button>
            )}
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleSkip} disabled={isCompleting}>
              <X className="mr-2 h-4 w-4" />
              跳过
            </Button>
            <Button onClick={handleNext} disabled={isCompleting} isLoading={isCompleting && isLastStep}>
              {isLastStep ? (
                "开始使用"
              ) : (
                <>
                  下一步
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
