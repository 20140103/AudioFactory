export type StorageProvider = "r2" | "local"

export interface AudioStorageUploadOptions {
  contentType: string
  upsert?: boolean
}

export interface AudioStorage {
  upload(
    path: string,
    data: ArrayBuffer | Uint8Array,
    options: AudioStorageUploadOptions
  ): Promise<void>
  remove(path: string): Promise<void>
  get(path: string): Promise<{ body: ReadableStream; contentType: string } | null>
}
