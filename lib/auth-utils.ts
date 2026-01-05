import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"
const JWT_EXPIRES_IN = "7d"

interface JWTPayload {
  id: string
  email: string
  role: string
  name: string
}

/**
 * Generate JWT token for user
 */
export function generateAuthToken(user: JWTPayload): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

/**
 * Verify and decode JWT token
 */
export async function verifyAuthToken(token: string): Promise<JWTPayload> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload
    return decoded
  } catch (error) {
    throw new Error("Invalid or expired token")
  }
}

/**
 * Generate refresh token
 */
export function generateRefreshToken(userId: string): string {
  return jwt.sign({ userId, type: "refresh" }, JWT_SECRET, { expiresIn: "30d" })
}

/**
 * Verify refresh token
 */
export async function verifyRefreshToken(token: string): Promise<string> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; type: string }

    if (decoded.type !== "refresh") {
      throw new Error("Invalid token type")
    }

    return decoded.userId
  } catch (error) {
    throw new Error("Invalid or expired refresh token")
  }
}

/**
 * Hash password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10
  return await bcrypt.hash(password, saltRounds)
}

/**
 * Compare password with hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

/**
 * Extract token from Authorization header
 */
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null

  const parts = authHeader.split(" ")
  if (parts.length === 2 && parts[0] === "Bearer") {
    return parts[1]
  }

  return null
}

export { generateAuthToken as generateToken }
