import type { Pool } from "mysql2/promise"
import { AssetRepository } from "./asset-repository"
import { DisposalRepository } from "./disposal-repository"
import { DepreciationRepository } from "./depreciation-repository"
import { TransferRepository } from "./transfer-repository"
import { RevaluationRepository } from "./revaluation-repository"
import { VerificationRepository } from "./verification-repository"
import { AuditRepository } from "./audit-repository"
import { ReportRepository } from "./report-repository"
import { UserRepository } from "./user-repository"
import { NotificationRepository } from "./notification-repository"

export class RepositoryFactory {
  private pool: Pool

  constructor(pool: Pool) {
    this.pool = pool
  }

  get assets(): AssetRepository {
    return new AssetRepository(this.pool)
  }

  get disposals(): DisposalRepository {
    return new DisposalRepository(this.pool)
  }

  get depreciation(): DepreciationRepository {
    return new DepreciationRepository(this.pool)
  }

  get transfers(): TransferRepository {
    return new TransferRepository(this.pool)
  }

  get revaluations(): RevaluationRepository {
    return new RevaluationRepository(this.pool)
  }

  get verification(): VerificationRepository {
    return new VerificationRepository(this.pool)
  }

  get audit(): AuditRepository {
    return new AuditRepository(this.pool)
  }

  get reports(): ReportRepository {
    return new ReportRepository(this.pool)
  }

  get users(): UserRepository {
    return new UserRepository(this.pool)
  }

  get notifications(): NotificationRepository {
    return new NotificationRepository(this.pool)
  }
}

// Export all repository types
export * from "./asset-repository"
export * from "./disposal-repository"
export * from "./depreciation-repository"
export * from "./transfer-repository"
export * from "./revaluation-repository"
export * from "./verification-repository"
export * from "./audit-repository"
export * from "./report-repository"
export * from "./user-repository"
export * from "./notification-repository"
