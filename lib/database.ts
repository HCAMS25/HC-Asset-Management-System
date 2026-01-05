import { createPool, type Pool, type PoolConfig } from "mariadb"
import { EnvConfigManager } from "./env-config"

/**
 * Database Connection Manager
 * Handles MariaDB connection pooling with auto-reconnect
 */
class DatabaseManager {
  private static instance: DatabaseManager
  private pool: Pool | null = null

  private constructor() {}

  static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager()
    }
    return DatabaseManager.instance
  }

  /**
   * Initialize database connection pool
   */
  async initialize(): Promise<Pool> {
    if (this.pool) {
      return this.pool
    }

    const config: PoolConfig = {
      host: EnvConfigManager.get("DB_HOST", "localhost"),
      port: Number.parseInt(EnvConfigManager.get("DB_PORT", "3306")),
      user: EnvConfigManager.get("DB_USER", "fams_user"),
      password: EnvConfigManager.get("DB_PASSWORD"),
      database: EnvConfigManager.get("DB_NAME", "fams_db"),
      connectionLimit: Number.parseInt(EnvConfigManager.get("DB_CONNECTION_LIMIT", "10")),
      acquireTimeout: 30000,
      connectTimeout: 10000,
      idleTimeout: 600000, // 10 minutes
      minimumIdle: 2,
      allowPublicKeyRetrieval: true,
    }

    try {
      this.pool = createPool(config)
      console.log("[Database] Connection pool initialized successfully")

      // Test connection
      const conn = await this.pool.getConnection()
      await conn.query("SELECT 1")
      conn.release()

      return this.pool
    } catch (error) {
      console.error("[Database] Failed to initialize connection pool:", error)
      throw error
    }
  }

  /**
   * Get connection pool
   */
  getPool(): Pool {
    if (!this.pool) {
      throw new Error("Database pool not initialized. Call initialize() first.")
    }
    return this.pool
  }

  /**
   * Close all connections
   */
  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end()
      this.pool = null
      console.log("[Database] Connection pool closed")
    }
  }

  /**
   * Get connection pool stats
   */
  getStats() {
    if (!this.pool) {
      return null
    }
    return {
      totalConnections: this.pool.totalConnections(),
      activeConnections: this.pool.activeConnections(),
      idleConnections: this.pool.idleConnections(),
    }
  }
}

export const db = DatabaseManager.getInstance()
export default db

/**
 * Get database connection pool
 * Helper function for convenient access
 */
export function getPool(): Pool {
  return db.getPool()
}

/**
 * Initialize database connection
 * Should be called on application startup
 */
export async function initializeDatabase(): Promise<Pool> {
  return db.initialize()
}
