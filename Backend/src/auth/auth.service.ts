import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { User } from './entities/user.entity.js';
import { PendingRegistration } from './entities/pending-registration.entity.js';

import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

import * as bcrypt from 'bcrypt';

import { JwtService } from '@nestjs/jwt';

import { createHash, randomBytes } from 'crypto';

import { MailService } from './mail.service.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,

    @InjectRepository(PendingRegistration)
    private pendingRegistrationRepository: Repository<PendingRegistration>,

    private jwtService: JwtService,

    private mailService: MailService,

    private dataSource: DataSource,
  ) {}

  // ==========================================
  // VÉRIFICATION GOOGLE RECAPTCHA
  // ==========================================

  private async verifyRecaptcha(token: string): Promise<void> {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
    const apiKey = process.env.GOOGLE_CLOUD_API_KEY;
    const siteKey = process.env.RECAPTCHA_SITE_KEY;

    // Vérifier la configuration
    if (!projectId || !apiKey || !siteKey) {
      throw new InternalServerErrorException(
        'La configuration CAPTCHA du serveur est incomplète.',
      );
    }

    if (!token) {
      throw new BadRequestException(
        'Veuillez confirmer que vous n’êtes pas un robot.',
      );
    }

    const url =
      `https://recaptchaenterprise.googleapis.com/v1/projects/${projectId}/assessments?key=${encodeURIComponent(apiKey)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          event: {
            token: token,
            siteKey: siteKey,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur de communication avec Google.');
      }

      const result = await response.json();

      // Vérifier la validité du CAPTCHA
      if (result.tokenProperties?.valid !== true) {
        throw new BadRequestException(
          'Vérification CAPTCHA invalide ou expirée. Veuillez réessayer.',
        );
      }

    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException(
        'Impossible de vérifier le CAPTCHA. Veuillez réessayer.',
      );
    }
  }

  // ==========================================
  // INSCRIPTION
  // ==========================================

  async register(registerDto: RegisterDto) {

    // Vérifier le CAPTCHA AVANT toute inscription
    await this.verifyRecaptcha(registerDto.recaptchaToken);

    const { nom, prenom, email, password } = registerDto;

    // Vérifier si le compte existe déjà
    const utilisateurExiste = await this.userRepository.findOne({
      where: { email },
    });

    if (utilisateurExiste) {
      throw new ConflictException(
        'Cette adresse email est déjà utilisée.',
      );
    }

    // Vérifier une inscription en attente
    let inscriptionEnAttente =
      await this.pendingRegistrationRepository.findOne({
        where: { email },
      });

    // Crypter le mot de passe
    const motDePasseHash = await bcrypt.hash(password, 10);

    // Générer un token sécurisé
    const token = randomBytes(32).toString('hex');

    // Hasher le token
    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    // Date d'expiration : 24 heures
    const expiration = new Date(
      Date.now() + 24 * 60 * 60 * 1000,
    );

    if (inscriptionEnAttente) {
      // Mettre à jour l'inscription existante
      inscriptionEnAttente.nom = nom;
      inscriptionEnAttente.prenom = prenom;
      inscriptionEnAttente.password = motDePasseHash;
      inscriptionEnAttente.emailVerificationToken = tokenHash;
      inscriptionEnAttente.emailVerificationExpires = expiration;

    } else {
      // Créer une nouvelle inscription temporaire
      inscriptionEnAttente =
        this.pendingRegistrationRepository.create({
          nom,
          prenom,
          email,
          password: motDePasseHash,
          emailVerificationToken: tokenHash,
          emailVerificationExpires: expiration,
        });
    }

    // Enregistrer dans pending_registrations
    await this.pendingRegistrationRepository.save(
      inscriptionEnAttente,
    );

    // Envoyer le lien de confirmation
    await this.mailService.sendVerificationEmail(
      email,
      token,
    );

    return {
      success: true,
      message:
        'Inscription enregistrée ! Consultez votre boîte mail pour confirmer votre adresse.',
    };
  }

  // ==========================================
  // CONNEXION
  // ==========================================

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const utilisateur = await this.userRepository.findOne({
      where: { email },
    });

    if (!utilisateur) {
      const inscriptionEnAttente =
        await this.pendingRegistrationRepository.findOne({
          where: { email },
        });

      if (inscriptionEnAttente) {
        throw new UnauthorizedException(
          'Veuillez vérifier votre adresse email avant de vous connecter.',
        );
      }

      throw new UnauthorizedException(
        'Email ou mot de passe incorrect.',
      );
    }

    // Vérifier le mot de passe
    const motDePasseValide = await bcrypt.compare(
      password,
      utilisateur.password,
    );

    if (!motDePasseValide) {
      throw new UnauthorizedException(
        'Email ou mot de passe incorrect.',
      );
    }

    // Vérifier l'adresse email
    if (!utilisateur.isEmailVerified) {
      throw new UnauthorizedException(
        'Veuillez vérifier votre adresse email avant de vous connecter.',
      );
    }

    // Préparer le JWT
    const payload = {
      sub: utilisateur.id,
      email: utilisateur.email,
      nom: utilisateur.nom,
      prenom: utilisateur.prenom,
    };

    // Générer le token
    const token = await this.jwtService.signAsync(payload);

    return {
      access_token: token,
    };
  }

  // ==========================================
  // VÉRIFICATION DE L'ADRESSE EMAIL
  // ==========================================

  async verifyEmail(token: string) {
    if (!token) {
      throw new UnauthorizedException(
        'Token de vérification manquant.',
      );
    }

    // Hasher le token reçu
    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    // Rechercher l'inscription temporaire
    const inscription =
      await this.pendingRegistrationRepository.findOne({
        where: {
          emailVerificationToken: tokenHash,
        },
      });

    if (!inscription) {
      throw new UnauthorizedException(
        'Lien de vérification invalide ou déjà utilisé.',
      );
    }

    // Vérifier l'expiration
    if (
      inscription.emailVerificationExpires < new Date()
    ) {
      await this.pendingRegistrationRepository.remove(
        inscription,
      );

      throw new UnauthorizedException(
        'Le lien de vérification a expiré. Veuillez recommencer votre inscription.',
      );
    }

    // Vérifier si l'adresse existe déjà
    const utilisateurExiste = await this.userRepository.findOne({
      where: { email: inscription.email },
    });

    if (utilisateurExiste) {
      await this.pendingRegistrationRepository.remove(
        inscription,
      );

      throw new ConflictException(
        'Cette adresse email possède déjà un compte.',
      );
    }

    // Création définitive et suppression temporaire
    // dans une transaction pour éviter une création partielle.

    await this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(User);

      const pendingRepository =
        manager.getRepository(PendingRegistration);

      const nouvelUtilisateur = userRepository.create({
        nom: inscription.nom,
        prenom: inscription.prenom,
        email: inscription.email,
        password: inscription.password,
        isEmailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpires: null,
      });

      await userRepository.save(nouvelUtilisateur);

      await pendingRepository.delete(inscription.id);
    });

    return {
      success: true,
      message:
        'Votre adresse email a été vérifiée avec succès ! Vous pouvez maintenant vous connecter.',
    };
  }

  // ==========================================
  // MOT DE PASSE OUBLIÉ
  // ==========================================

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ) {
    const { email } = forgotPasswordDto;

    const utilisateur = await this.userRepository.findOne({
      where: { email },
    });

    const message =
      'Si cette adresse existe, un lien de réinitialisation sera envoyé.';

    if (!utilisateur) {
      return { message };
    }

    // Générer un token
    const token = randomBytes(32).toString('hex');

    // Hasher le token
    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    // Expiration après 15 minutes
    utilisateur.resetPasswordToken = tokenHash;

    utilisateur.resetPasswordExpires = new Date(
      Date.now() + 15 * 60 * 1000,
    );

    await this.userRepository.save(utilisateur);

    // Envoyer l'email
    await this.mailService.sendPasswordResetEmail(
      email,
      token,
    );

    return { message };
  }

  // ==========================================
  // RÉINITIALISER LE MOT DE PASSE
  // ==========================================

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
  ) {
    const { token, newPassword } = resetPasswordDto;

    if (!token) {
      throw new UnauthorizedException(
        'Token de réinitialisation manquant.',
      );
    }

    // Hasher le token
    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    // Rechercher l'utilisateur
    const utilisateur = await this.userRepository.findOne({
      where: {
        resetPasswordToken: tokenHash,
      },
    });

    if (!utilisateur) {
      throw new UnauthorizedException(
        'Lien de réinitialisation invalide.',
      );
    }

    // Vérifier l'expiration
    if (
      !utilisateur.resetPasswordExpires ||
      utilisateur.resetPasswordExpires < new Date()
    ) {
      throw new UnauthorizedException(
        'Le lien de réinitialisation a expiré.',
      );
    }

    // Crypter le nouveau mot de passe
    utilisateur.password = await bcrypt.hash(
      newPassword,
      10,
    );

    // Invalider le token
    utilisateur.resetPasswordToken = null;
    utilisateur.resetPasswordExpires = null;

    await this.userRepository.save(utilisateur);

    return {
      message:
        'Votre mot de passe a été réinitialisé avec succès.',
    };
  }

  // ==========================================
  // MODIFIER LE PROFIL
  // ==========================================

  async updateProfile(
    userId: number,
    updateProfileDto: UpdateProfileDto,
  ) {
    const { nom, prenom, email } = updateProfileDto;

    const utilisateur = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!utilisateur) {
      throw new UnauthorizedException(
        'Utilisateur introuvable.',
      );
    }

    // Vérifier si l'email est modifié
    if (email !== utilisateur.email) {
      throw new BadRequestException(
        'La modification de l’adresse email nécessite une procédure de vérification.',
      );
    }

    // Modifier les informations personnelles
    utilisateur.nom = nom;
    utilisateur.prenom = prenom;

    const utilisateurModifie =
      await this.userRepository.save(utilisateur);

    // Ne pas retourner les informations sensibles
    const {
      password,
      resetPasswordToken,
      resetPasswordExpires,
      emailVerificationToken,
      emailVerificationExpires,
      ...resultat
    } = utilisateurModifie;

    return resultat;
  }

  // ==========================================
  // CHANGER LE MOT DE PASSE
  // ==========================================

  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ) {
    const utilisateur = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!utilisateur) {
      throw new UnauthorizedException(
        'Utilisateur introuvable.',
      );
    }

    // Vérifier l'ancien mot de passe
    const ancienMotDePasseValide = await bcrypt.compare(
      currentPassword,
      utilisateur.password,
    );

    if (!ancienMotDePasseValide) {
      throw new UnauthorizedException(
        'Votre ancien mot de passe est incorrect.',
      );
    }

    // Crypter le nouveau mot de passe
    utilisateur.password = await bcrypt.hash(
      newPassword,
      10,
    );

    await this.userRepository.save(utilisateur);

    return {
      message:
        'Votre mot de passe a été modifié avec succès.',
    };
  }
}