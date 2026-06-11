import { Skeleton } from "@/components/ui/skeleton"

export function DashboardLoadingSkeleton() {
  return (
    <div className="space-y-6 p-4 tablet:p-6 desktop:p-8" aria-busy="true" aria-label="加载仪表盘">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-lg" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
    </div>
  )
}

export function LibraryLoadingSkeleton() {
  return (
    <div className="space-y-6 p-4 tablet:p-6 desktop:p-8" aria-busy="true" aria-label="加载音频库">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 w-full max-w-sm" />
      </div>
      <div className="flex gap-6">
        <Skeleton className="hidden h-80 w-56 shrink-0 rounded-lg lg:block" />
        <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function GenerateLoadingSkeleton() {
  return (
    <div
      className="container mx-auto max-w-6xl space-y-6 p-4 tablet:p-6 desktop:p-8"
      aria-busy="true"
      aria-label="加载音频生成"
    >
      <Skeleton className="h-8 w-40" />
      <div className="grid gap-6 lg:grid-cols-5">
        <Skeleton className="h-96 rounded-lg lg:col-span-3" />
        <Skeleton className="h-64 rounded-lg lg:col-span-2" />
      </div>
    </div>
  )
}
