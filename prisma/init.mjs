import { appendFileSync } from 'node:fs'
import { loadEnvFile } from 'node:process'
if (!process.env.DATABASE_URL) loadEnvFile()
const file = process.env.DATABASE_URL.slice(5)
appendFileSync(new URL(file, import.meta.url), '')
