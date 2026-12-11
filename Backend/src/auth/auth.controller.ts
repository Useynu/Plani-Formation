import { Controller, Post, Body, Get, UseGuards, Request, Patch, Query } from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // Créer un compte
  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }
 // Vérifier l'adresse email
@Get('verify-email')
verifyEmail(@Query('token') token: string) {
  return this.authService.verifyEmail(token);
}
  // Connexion
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  // Consulter le profil
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@Request() req: any) {
    return req.user;
  }

  // Demander la réinitialisation du mot de passe
  @Post('forgot-password')
  forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  // Réinitialiser le mot de passe
  @Post('reset-password')
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }
  // MODIFIER LE PROFIL
@Patch('profile')
@UseGuards(JwtAuthGuard)
updateProfile(
  @Request() req: any,
  @Body() updateProfileDto: UpdateProfileDto,
) {
  return this.authService.updateProfile(
    req.user.userId,
    updateProfileDto,
  );
}

// CHANGER LE MOT DE PASSE
@Patch('change-password')
@UseGuards(JwtAuthGuard)
changePassword(
  @Request() req: any,
  @Body() changePasswordDto: ChangePasswordDto,
) {
  return this.authService.changePassword(
    req.user.userId,
    changePasswordDto.currentPassword,
    changePasswordDto.newPassword,
  );
}
}