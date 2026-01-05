import type { NextRequest } from "next/server"
import { extractTokenFromHeader, verifyAuthToken } from "./auth-utils"

export interface AuthenticatedUser {
  id: string
  email: string
  role: string
  name: string
}

/**
 * Check if user has required permission
 */
export function hasPermission(user: AuthenticatedUser | null, permission: string): boolean {
  if (!user) return false

  // Super Admin and Admin have all permissions
  if (user.role === "Super Admin" || user.role === "admin") return true

  // Check specific permissions (to be expanded as needed)
  const permissionMap: Record<string, string[]> = {
    "tags.create": ["Super Admin", "admin", "Asset Officer"],
    "tags.update": ["Super Admin", "admin", "Asset Officer"],
    "tags.delete": ["Super Admin", "admin"],
    "assets.create": ["Super Admin", "admin", "Asset Officer"],
    "assets.update": ["Super Admin", "admin", "Asset Officer"],
  }

  const allowedRoles = permissionMap[permission]
  return allowedRoles ? allowedRoles.includes(user.role) : false
}

/**
 * Extract and verify user from request
 * Returns null if no auth or invalid token
 */
export async function getUserFromRequest(request: NextRequest): Promise<AuthenticatedUser | null> {
  try {
    const authHeader = request.headers.get("authorization")
    const token = extractTokenFromHeader(authHeader)

    if (!token) return null

    const decoded = await verifyAuthToken(token)
    return {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      name: decoded.name,
    }
  } catch (error) {
    return null
  }
}

/**
 * Require authentication - throws if no valid user
 */
export async function requireAuth(request: NextRequest): Promise<AuthenticatedUser> {
  const user = await getUserFromRequest(request)

  if (!user) {
    throw new Error("UNAUTHORIZED")
  }

  return user
}

/**
 * Require specific permission - throws if user doesn't have permission
 */
export async function requirePermission(request: NextRequest, permission: string): Promise<AuthenticatedUser> {
  const user = await requireAuth(request)

  if (!hasPermission(user, permission)) {
    throw new Error("FORBIDDEN")
  }

  return user
}
