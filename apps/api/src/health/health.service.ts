import { Injectable } from "@nestjs/common";

/** Health payload returned by GET /health. */
export interface HealthStatus {
  status: string;
}

/** Reports process liveness for load balancers and smoke checks. */
@Injectable()
export class HealthService {
  getHealth(): HealthStatus {
    return { status: "ok" };
  }
}
