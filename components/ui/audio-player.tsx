"use client"

import * as React from "react"
import { Play, Pause, Volume2, VolumeX, Download } from "lucide-react"
import { Button } from "./button"
import { cn } from "@/lib/utils"

export interface AudioPlayerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  title?: string
  onDownload?: () => void
  showDownload?: boolean
}

const AudioPlayer = React.forwardRef<HTMLDivElement, AudioPlayerProps>(
  (
    {
      className,
      src,
      title,
      onDownload,
      showDownload = true,
      ...props
    },
    ref
  ) => {
    const audioRef = React.useRef<HTMLAudioElement>(null)
    const [isPlaying, setIsPlaying] = React.useState(false)
    const [currentTime, setCurrentTime] = React.useState(0)
    const [duration, setDuration] = React.useState(0)
    const [volume, setVolume] = React.useState(1)
    const [isMuted, setIsMuted] = React.useState(false)
    const [isLoading, setIsLoading] = React.useState(false)

    // Update current time
    React.useEffect(() => {
      const audio = audioRef.current
      if (!audio) return

      const updateTime = () => setCurrentTime(audio.currentTime)
      const updateDuration = () => setDuration(audio.duration)
      const handleLoadStart = () => setIsLoading(true)
      const handleCanPlay = () => setIsLoading(false)
      const handleEnded = () => setIsPlaying(false)
      const handleError = () => {
        setIsLoading(false)
        setIsPlaying(false)
        console.error("Failed to load audio:", src)
      }

      audio.addEventListener("timeupdate", updateTime)
      audio.addEventListener("loadedmetadata", updateDuration)
      audio.addEventListener("loadstart", handleLoadStart)
      audio.addEventListener("canplay", handleCanPlay)
      audio.addEventListener("ended", handleEnded)
      audio.addEventListener("error", handleError)

      return () => {
        audio.removeEventListener("timeupdate", updateTime)
        audio.removeEventListener("loadedmetadata", updateDuration)
        audio.removeEventListener("loadstart", handleLoadStart)
        audio.removeEventListener("canplay", handleCanPlay)
        audio.removeEventListener("ended", handleEnded)
        audio.removeEventListener("error", handleError)
      }
    }, [src])

    const togglePlayPause = async () => {
      const audio = audioRef.current
      if (!audio) return

      if (isPlaying) {
        audio.pause()
        setIsPlaying(false)
      } else {
        try {
          await audio.play()
          setIsPlaying(true)
        } catch (err) {
          console.error("Audio playback failed:", err)
          setIsPlaying(false)
        }
      }
    }

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
      const audio = audioRef.current
      if (!audio) return

      const newTime = parseFloat(e.target.value)
      audio.currentTime = newTime
      setCurrentTime(newTime)
    }

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const audio = audioRef.current
      if (!audio) return

      const newVolume = parseFloat(e.target.value)
      audio.volume = newVolume
      setVolume(newVolume)
      setIsMuted(newVolume === 0)
    }

    const toggleMute = () => {
      const audio = audioRef.current
      if (!audio) return

      if (isMuted) {
        audio.volume = volume || 0.5
        setIsMuted(false)
      } else {
        audio.volume = 0
        setIsMuted(true)
      }
    }

    const formatTime = (seconds: number) => {
      if (isNaN(seconds)) return "0:00"
      const mins = Math.floor(seconds / 60)
      const secs = Math.floor(seconds % 60)
      return `${mins}:${secs.toString().padStart(2, "0")}`
    }

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0

    return (
      <div
        ref={ref}
        className={cn(
          "w-full space-y-4 rounded-lg border bg-card p-4",
          className
        )}
        {...props}
      >
        {title && (
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">{title}</h3>
            {showDownload && onDownload && (
              <Button
                variant="outline"
                size="sm"
                onClick={onDownload}
                aria-label="下载音频"
              >
                <Download className="h-4 w-4 mr-2" />
                下载
              </Button>
            )}
          </div>
        )}

        <audio ref={audioRef} src={src} preload="metadata" />

        {/* Play/Pause Button and Progress */}
        <div className="flex items-center gap-4">
          <Button
            variant="default"
            size="icon"
            onClick={togglePlayPause}
            disabled={!src || isLoading}
            aria-label={isPlaying ? "暂停" : "播放"}
            aria-busy={isLoading}
            className="bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-700 hover:to-cyan-600 text-white rounded-full h-12 w-12"
          >
            {isLoading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>

          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
                className="flex-1 h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
                aria-label="播放进度"
                aria-valuemin={0}
                aria-valuemax={duration}
                aria-valuenow={currentTime}
              />
              <span className="text-xs text-muted-foreground min-w-[80px] text-right">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          </div>
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMute}
            aria-label={isMuted ? "取消静音" : "静音"}
            className="h-8 w-8"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className="flex-1 h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
            aria-label="音量控制"
            aria-valuemin={0}
            aria-valuemax={1}
            aria-valuenow={isMuted ? 0 : volume}
          />
        </div>
      </div>
    )
  }
)
AudioPlayer.displayName = "AudioPlayer"

export { AudioPlayer }
