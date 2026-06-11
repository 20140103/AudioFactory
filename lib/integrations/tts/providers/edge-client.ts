/**
 * Edge Read Aloud TTS client (Workers-compatible, no API key).
 * Protocol aligned with Microsoft Edge browser Read Aloud v1 WebSocket API.
 */

const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4"
const BASE_URL = "speech.platform.bing.com/consumer/speech/synthesize/readaloud"
const WSS_BASE = `wss://${BASE_URL}/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}`
const VOICES_URL = `https://${BASE_URL}/voices/list?trustedclienttoken=${TRUSTED_CLIENT_TOKEN}`
const CHROMIUM_FULL_VERSION = "143.0.3650.75"
const CHROMIUM_MAJOR_VERSION = CHROMIUM_FULL_VERSION.split(".")[0]!
const SEC_MS_GEC_VERSION = `1-${CHROMIUM_FULL_VERSION}`

const VOICE_HEADERS: Record<string, string> = {
  "User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR_VERSION}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR_VERSION}.0.0.0`,
  Accept: "*/*",
  "Accept-Language": "en-US,en;q=0.9",
  Authority: "speech.platform.bing.com",
}

const WIN_EPOCH = 11644473600
const S_TO_NS = 1e9
let clockSkewSeconds = 0

export interface EdgeVoice {
  ShortName: string
  FriendlyName: string
  Locale: string
  Gender: "Male" | "Female"
}

function connectId(): string {
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)
  array[6] = (array[6]! & 0x0f) | 0x40
  array[8] = (array[8]! & 0x3f) | 0x80
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("")
}

function wsHeaders(): Record<string, string> {
  return {
    "User-Agent": VOICE_HEADERS["User-Agent"]!,
    "Accept-Encoding": "gzip, deflate, br, zstd",
    "Accept-Language": "en-US,en;q=0.9",
    Pragma: "no-cache",
    "Cache-Control": "no-cache",
    Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
    "Sec-WebSocket-Version": "13",
    Cookie: `muid=${connectId()};`,
  }
}

interface WsHandlers {
  onmessage: (event: MessageEvent) => void
  onerror: () => void
  onclose: () => void
}

interface WsConnection {
  send(data: string): void
  close(): void
}

async function connectWebSocket(
  url: string,
  handlers: Omit<WsHandlers, "onopen">
): Promise<WsConnection> {
  if (typeof WebSocketPair !== "undefined") {
    const httpUrl = url.replace(/^wss:/, "https:")
    const resp = await fetch(httpUrl, {
      headers: {
        Upgrade: "websocket",
        Connection: "Upgrade",
        ...wsHeaders(),
      },
    })

    const ws = resp.webSocket
    if (!ws) {
      throw new Error("Edge TTS WebSocket handshake failed")
    }

    ws.binaryType = "arraybuffer"
    ws.addEventListener("message", (ev) => handlers.onmessage(ev))
    ws.addEventListener("error", () => handlers.onerror())
    ws.addEventListener("close", () => handlers.onclose())
    ws.accept({ allowHalfOpen: true })

    return {
      send: (data) => ws.send(data),
      close: () => ws.close(),
    }
  }

  const isNode =
    typeof process !== "undefined" &&
    typeof process.versions?.node === "string"

  if (isNode) {
    try {
      const { default: WS } = await import("ws")
      const ws = new WS(url, { headers: wsHeaders() })

      return await new Promise<WsConnection>((resolve, reject) => {
        const conn: WsConnection = {
          send: (data) => ws.send(data),
          close: () => ws.close(),
        }

        ws.on("message", (data, isBinary) => {
          const payload = isBinary
            ? typeof Buffer !== "undefined" && Buffer.isBuffer(data)
              ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
              : data
            : data.toString()
          handlers.onmessage({ data: payload } as MessageEvent)
        })
        ws.on("error", () => handlers.onerror())
        ws.on("close", () => handlers.onclose())
        ws.on("open", () => resolve(conn))
        ws.once("error", reject)
      })
    } catch {
      // fall through to native WebSocket
    }
  }

  const ws = new WebSocket(url)
  ws.binaryType = "arraybuffer"

  return await new Promise<WsConnection>((resolve, reject) => {
    ws.addEventListener("open", () => {
      ws.addEventListener("message", (ev) => handlers.onmessage(ev))
      ws.addEventListener("error", () => handlers.onerror())
      ws.addEventListener("close", () => handlers.onclose())

      resolve({
        send: (data) => ws.send(data),
        close: () => ws.close(),
      })
    })
    ws.addEventListener("error", () => reject(new Error("WebSocket connection failed")))
  })
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function removeIncompatibleCharacters(str: string): string {
  const chars = "*/()[]{}$%^@#+=|\\~`><\"&"
  let clean = str
  for (const char of chars) {
    clean = clean.replace(new RegExp("\\" + char, "g"), "")
  }
  return clean
}

function dateToString(date = new Date()): string {
  return date.toISOString().replace(/[-:.]/g, "").slice(0, -1)
}

function getUnixTimestamp(): number {
  return Date.now() / 1000 + clockSkewSeconds
}

async function generateSecMsGec(): Promise<string> {
  let ticks = getUnixTimestamp()
  ticks += WIN_EPOCH
  ticks -= ticks % 300
  ticks *= S_TO_NS / 100
  const strToHash = `${ticks.toFixed(0)}${TRUSTED_CLIENT_TOKEN}`
  const data = new TextEncoder().encode(strToHash)
  const hashBuffer = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()
}

async function buildWsUrl(): Promise<string> {
  const secMsGec = await generateSecMsGec()
  return `${WSS_BASE}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}&ConnectionId=${connectId()}`
}

function buildSsml(text: string, voice: string, rate: string): string {
  const escaped = escapeXml(removeIncompatibleCharacters(text))
  return `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='${voice}'><prosody pitch='+0Hz' rate='${rate}' volume='+0%'>${escaped}</prosody></voice></speak>`
}

function ssmlMessage(requestId: string, ssml: string): string {
  return `X-RequestId:${requestId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${dateToString()}Z\r\nPath:ssml\r\n\r\n${ssml}`
}

function speechConfigMessage(): string {
  return `X-Timestamp:${dateToString()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`
}

function parseBinaryAudio(message: ArrayBuffer): Uint8Array | null {
  const data = new Uint8Array(message)
  if (data.length < 2) return null

  const headerLength = (data[0]! << 8) | data[1]!
  const headerBytes = data.slice(2, headerLength + 2)
  const headerString = new TextDecoder().decode(headerBytes)
  const headers: Record<string, string> = {}
  for (const line of headerString.split("\r\n")) {
    const idx = line.indexOf(":")
    if (idx > 0) {
      headers[line.slice(0, idx)] = line.slice(idx + 1).trim()
    }
  }

  if (headers.Path !== "audio" || headers["Content-Type"] !== "audio/mpeg") {
    return null
  }

  return data.slice(headerLength + 2)
}

export async function listEdgeVoices(): Promise<EdgeVoice[]> {
  const url = `${VOICES_URL}&Sec-MS-GEC=${await generateSecMsGec()}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}`
  const response = await fetch(url, { headers: VOICE_HEADERS })

  if (!response.ok) {
    if (response.status === 403) {
      const serverDate = response.headers.get("date")
      if (serverDate) {
        clockSkewSeconds = new Date(serverDate).getTime() / 1000 - Date.now() / 1000
        return listEdgeVoices()
      }
    }
    throw new Error(`Failed to list voices: HTTP ${response.status}`)
  }

  return response.json() as Promise<EdgeVoice[]>
}

export async function synthesizeEdgeSpeech(
  text: string,
  voice: string,
  rate: string,
  timeoutMs = 30000
): Promise<ArrayBuffer> {
  const audioChunks: Uint8Array[] = []
  const wsUrl = await buildWsUrl()

  return new Promise<ArrayBuffer>((resolve, reject) => {
    let wsConn: WsConnection | null = null
    let settled = false

    const finish = (err: Error | null, buffer?: ArrayBuffer) => {
      if (settled) return
      settled = true
      clearTimeout(timeout)
      if (err) reject(err)
      else resolve(buffer!)
    }

    const timeout = setTimeout(() => {
      wsConn?.close()
      finish(new Error("Edge TTS WebSocket timed out"))
    }, timeoutMs)

    void (async () => {
      try {
        wsConn = await connectWebSocket(wsUrl, {
          onmessage: async (event) => {
            if (typeof event.data === "string") {
              const path = event.data.match(/Path:([^\r\n]+)/)?.[1]
              if (path === "turn.end") {
                wsConn?.close()
              }
              return
            }

            let buffer: ArrayBuffer | null = null
            if (event.data instanceof ArrayBuffer) {
              buffer = event.data
            } else if (event.data instanceof Uint8Array) {
              buffer = event.data.buffer.slice(
                event.data.byteOffset,
                event.data.byteOffset + event.data.byteLength
              ) as ArrayBuffer
            } else if (event.data instanceof Blob) {
              buffer = await event.data.arrayBuffer()
            }

            if (buffer) {
              const audio = parseBinaryAudio(buffer)
              if (audio && audio.length > 0) {
                audioChunks.push(audio)
              }
            }
          },
          onerror: () => finish(new Error("Edge TTS WebSocket error")),
          onclose: () => {
            if (audioChunks.length === 0) {
              finish(new Error("Edge TTS returned no audio"))
              return
            }

            const total = audioChunks.reduce((sum, c) => sum + c.length, 0)
            const merged = new Uint8Array(total)
            let offset = 0
            for (const chunk of audioChunks) {
              merged.set(chunk, offset)
              offset += chunk.length
            }
            finish(null, merged.buffer)
          },
        })

        wsConn.send(speechConfigMessage())
        wsConn.send(ssmlMessage(connectId(), buildSsml(text, voice, rate)))
      } catch (error) {
        finish(error instanceof Error ? error : new Error(String(error)))
      }
    })()
  })
}
