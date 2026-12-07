import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './entities/user.entity.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';

import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'crypto';
import { MailService } from './mail.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,

    private jwtService: JwtService,
     private mailService: MailService,
  ) {}

  // INSCRIPTION
  async register(registerDto: RegisterDto) {
    const { nom, prenom, email, password } = registerDto;

    const utilisateurExiste = await this.userRepository.findOne({
      where: { email },
    });

    if (utilisateurExiste) {
      throw new ConflictException(
        'Cette adresse email est déjà utilisée',
      );
    }

    const motDePasseHash = await bcrypt.hash(password, 10);

    const nouvelUtilisateur = this.userRepository.create({
      nom,
      prenom,
      email,
      password: motDePasseHash,
    });

    const utilisateurEnregistre =
      await this.userRepository.save(nouvelUtilisateur);

    const { password: motDePasse, ...utilisateurSansMotDePasse } =
      utilisateurEnregistre;

    return utilisateurSansMotDePasse;
  }

  // CONNEXION
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const utilisateur = await this.userRepository.findOne({
      where: { email },
    });

    if (!utilisateur) {
      throw new UnauthorizedException(
        'Email ou mot de passe incorrect',
      );
    }

    const motDePasseValide = await bcrypt.compare(
      password,
      utilisateur.password,
    );

    if (!motDePasseValide) {
      throw new UnauthorizedException(
        'Email ou mot de passe incorrect',
      );
    }

    const payload = {
  sub: utilisateur.id,
  email: utilisateur.email,
  nom: utilisateur.nom,
  prenom: utilisateur.prenom,
};

    const token = await this.jwtService.signAsync(payload);

    return {
      access_token: token,
    };
  }

  // MOT DE PASSE OUBLIE
  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;

    const utilisateur = await this.userRepository.findOne({
      where: { email },
    });

    if (!utilisateur) {
      return {
        message: 'Si cette adresse existe, un lien de réinitialisation sera envoyé.',
      };
    }

    const token = randomBytes(32).toString('hex');

    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    utilisateur.resetPasswordToken = tokenHash;

    utilisateur.resetPasswordExpires =
      new Date(Date.now() + 15 * 60 * 1000);

    await this.userRepository.save(utilisateur);
    await this.mailService.sendPasswordResetEmail(email, token);

   return {
       message: 'Si cette adresse existe, un lien de réinitialisation sera envoyé.',
 };
  }
  // REINITIALISER LE MOT DE PASSE
async resetPassword(resetPasswordDto: ResetPasswordDto) {
  const { token, newPassword } = resetPasswordDto;

  // Transformer le token en hash
  const tokenHash = createHash('sha256')
    .update(token)
    .digest('hex');

  // Rechercher l'utilisateur avec ce token
  const utilisateur = await this.userRepository.findOne({
    where: {
      resetPasswordToken: tokenHash,
    },
  });

  // Vérifier si le token existe
  if (!utilisateur) {
    throw new UnauthorizedException(
      'Lien de réinitialisation invalide.',
    );
  }

  // Vérifier si le token a expiré
  if (
    !utilisateur.resetPasswordExpires ||
    utilisateur.resetPasswordExpires < new Date()
  ) {
    throw new UnauthorizedException(
      'Le lien de réinitialisation a expiré.',
    );
  }

  // Crypter le nouveau mot de passe
  utilisateur.password = await bcrypt.hash(newPassword, 10);

  // Rendre le token inutilisable
  utilisateur.resetPasswordToken = null;
  utilisateur.resetPasswordExpires = null;

  // Enregistrer les modifications
  await this.userRepository.save(utilisateur);

  return {
    message: 'Votre mot de passe a été réinitialisé avec succès.',
  };
}
// MODIFIER LE PROFIL
async updateProfile(userId: number, updateProfileDto: UpdateProfileDto) {
  const { nom, prenom, email } = updateProfileDto;

  const utilisateur = await this.userRepository.findOne({
    where: { id: userId },
  });

  if (!utilisateur) {
    throw new UnauthorizedException('Utilisateur introuvable.');
  }

  const emailExiste = await this.userRepository.findOne({
    where: { email },
  });

  if (emailExiste && emailExiste.id !== userId) {
    throw new ConflictException(
      'Cette adresse email est déjà utilisée.',
    );
  }

  utilisateur.nom = nom;
  utilisateur.prenom = prenom;
  utilisateur.email = email;

  const utilisateurModifie = await this.userRepository.save(utilisateur);

  const { password, resetPasswordToken, resetPasswordExpires, ...resultat } =
    utilisateurModifie;

  return resultat;
}

// CHANGER LE MOT DE PASSE
async changePassword(userId: number, currentPassword: string, newPassword: string) {
  const utilisateur = await this.userRepository.findOne({
    where: { id: userId },
  });

  if (!utilisateur) {
    throw new UnauthorizedException('Utilisateur introuvable.');
  }

  const ancienMotDePasseValide = await bcrypt.compare(
    currentPassword,
    utilisateur.password,
  );

  if (!ancienMotDePasseValide) {
    throw new UnauthorizedException(
      'Votre ancien mot de passe est incorrect.',
    );
  }

  utilisateur.password = await bcrypt.hash(newPassword, 10);

  await this.userRepository.save(utilisateur);

  return {
    message: 'Votre mot de passe a été modifié avec succès.',
  };
}
}