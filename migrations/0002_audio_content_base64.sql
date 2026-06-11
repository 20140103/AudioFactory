-- Store audio binary as base64 in D1 (no R2 required)
ALTER TABLE audio_files ADD COLUMN content_base64 TEXT;

-- storage_path kept for compatibility; new rows use d1:// prefix
UPDATE audio_files SET storage_path = 'd1://' || id WHERE storage_path IS NOT NULL AND content_base64 IS NULL;
