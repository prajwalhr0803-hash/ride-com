import { Body, Controller, Post } from "@nestjs/common";

import type { GoogleLoginInput, GoogleLoginOutput } from "../interfaces/auth-inputs";
import { AuthService } from "./auth.service";

/** Auth endpoints: POST /auth/google. */
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("google")
  loginGoogle(@Body() input: GoogleLoginInput): Promise<GoogleLoginOutput> {
    return this.authService.loginGoogle(input.idToken);
  }
}
