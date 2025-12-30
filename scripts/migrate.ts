import { createConnection } from "mariadb"
import * as fs from "fs"
import * as path from "path"

interface Migration {
  version: number
  name: string
  file: string
  executed: boolean
}

async function runMigrations(environment: "development" | "staging" | "production") {
  const databaseUrl = process.env.DATABASE_URL

  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is not set")
  }

  const connection = await createConnection(databaseUrl)

  try {
    // Create migrations table if it doesn't exist
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        checksum VARCHAR(64),
        execution_time_ms INT
      )
    `)

    // Get list of migration files
    const migrationsDir = path.join(process.cwd(), "database", "migrations")
    const migrationFiles = fs
      .readdirSync(migrationsDir)
      .filter((file) => file.endsWith(".sql"))
      .sort()

    // Get executed migrations
    const executedMigrations = await connection.query("SELECT version FROM schema_migrations")
    const executedVersions = new Set(executedMigrations.map((m: any) => m.version))

    console.log(`\n🔄 Running migrations for ${environment} environment...\n`)

    for (const file of migrationFiles) {
      const match = file.match(/^(\d+)_(.+)\.sql$/)
      if (!match) continue

      const version = Number.parseInt(match[1])
      const name = match[2]

      if (executedVersions.has(version)) {
        console.log(`✓ Skipping migration ${version}: ${name} (already executed)`)
        continue
      }

      console.log(`⚙️  Running migration ${version}: ${name}`)

      const startTime = Date.now()
      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8")

      try {
        // Execute migration in transaction
        await connection.beginTransaction()

        // Split by semicolons and execute each statement
        const statements = sql.split(";").filter((s) => s.trim())
        for (const statement of statements) {
          if (statement.trim()) {
            await connection.query(statement)
          }
        }

        // Record migration
        const executionTime = Date.now() - startTime
        await connection.query("INSERT INTO schema_migrations (version, name, execution_time_ms) VALUES (?, ?, ?)", [
          version,
          name,
          executionTime,
        ])

        await connection.commit()
        console.log(`✅ Completed migration ${version} in ${executionTime}ms\n`)
      } catch (error) {
        await connection.rollback()
        console.error(`❌ Failed migration ${version}: ${error}`)
        throw error
      }
    }

    console.log("🎉 All migrations completed successfully!\n")
  } finally {
    await connection.end()
  }
}

// Run migrations
const environment = (process.env.NODE_ENV || "development") as "development" | "staging" | "production"
runMigrations(environment).catch((error) => {
  console.error("Migration failed:", error)
  process.exit(1)
})
