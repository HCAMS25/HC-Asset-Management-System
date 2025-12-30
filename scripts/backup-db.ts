import { exec } from "child_process"
import { promisify } from "util"
import * as fs from "fs"
import * as path from "path"

const execPromise = promisify(exec)

interface BackupOptions {
  environment: "development" | "staging" | "production"
  outputDir?: string
}

async function backupDatabase(options: BackupOptions) {
  const { environment, outputDir = "./backups" } = options

  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set")
  }

  // Parse connection string
  const urlMatch = databaseUrl.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/)
  if (!urlMatch) {
    throw new Error("Invalid DATABASE_URL format")
  }

  const [, user, password, host, port, database] = urlMatch

  // Create backup directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true })
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupFile = path.join(outputDir, `fams_${environment}_${timestamp}.sql`)

  console.log(`\n📦 Creating database backup for ${environment}...`)
  console.log(`Database: ${database}`)
  console.log(`Output: ${backupFile}\n`)

  try {
    // Run mysqldump
    const command = `mysqldump -h ${host} -P ${port} -u ${user} -p${password} \
      --single-transaction \
      --quick \
      --lock-tables=false \
      --routines \
      --triggers \
      --events \
      ${database} > ${backupFile}`

    await execPromise(command)

    // Compress backup
    console.log("🗜️  Compressing backup...")
    await execPromise(`gzip ${backupFile}`)

    const compressedFile = `${backupFile}.gz`
    const stats = fs.statSync(compressedFile)
    const sizeMB = (stats.size / (1024 * 1024)).toFixed(2)

    console.log(`✅ Backup completed successfully!`)
    console.log(`File: ${compressedFile}`)
    console.log(`Size: ${sizeMB} MB\n`)

    // Clean up old backups (keep last 30 days)
    await cleanupOldBackups(outputDir, 30)

    return compressedFile
  } catch (error) {
    console.error("❌ Backup failed:", error)
    throw error
  }
}

async function cleanupOldBackups(dir: string, daysToKeep: number) {
  const files = fs.readdirSync(dir)
  const now = Date.now()
  const maxAge = daysToKeep * 24 * 60 * 60 * 1000

  let deletedCount = 0
  for (const file of files) {
    if (!file.endsWith(".sql.gz")) continue

    const filePath = path.join(dir, file)
    const stats = fs.statSync(filePath)
    const age = now - stats.mtimeMs

    if (age > maxAge) {
      fs.unlinkSync(filePath)
      deletedCount++
    }
  }

  if (deletedCount > 0) {
    console.log(`🧹 Cleaned up ${deletedCount} old backup(s)\n`)
  }
}

// Run backup
const environment = (process.env.NODE_ENV || "development") as "development" | "staging" | "production"
backupDatabase({ environment }).catch((error) => {
  console.error("Backup failed:", error)
  process.exit(1)
})
