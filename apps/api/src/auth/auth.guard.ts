import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";

import { AuthService } from "./auth.service";

/** Bearer-token guard: validates the session token in the Authorization header. */
@Injectable()
export class AuthGuard {
  constructor(private readonly authService: AuthService) {}

  /** Handle the request; returns the authenticated user or throws. */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedException("Missing Bearer session token");
    }
    const accessToken = authHeader.slice("Bearer ".length);
    const user = await this.authService.validateSession(accessToken);
    request.user = user;
    return true;
  }
}
