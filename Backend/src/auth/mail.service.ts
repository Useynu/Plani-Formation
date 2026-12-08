// Importation des outils NestJS
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Importation de Nodemailer
import * as nodemailer from 'nodemailer';

// Déclaration du service
@Injectable()
export class MailService {

  // Déclaration du transporteur
  private transporter: nodemailer.Transporter;

  // Constructeur et injection de ConfigService
  constructor(private configService: ConfigService) {

    // Configuration de la connexion Gmail
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST'),
      port: Number(this.configService.get<string>('MAIL_PORT')),
      secure: false,

      // Informations d'authentification
      auth: {
        user: this.configService.get<string>('MAIL_USER'),
        pass: this.configService.get<string>('MAIL_PASS'),
      },
    });
  }

  // Méthode d'envoi de l'email
  async sendPasswordResetEmail(email: string, token: string) {

    // Création du lien de réinitialisation
    const lien = `${this.configService.get<string>('FRONTEND_URL')}/reset-password?token=${token}`;

    // Envoi de l'email
    await this.transporter.sendMail({

      // Expéditeur
      from: `"Plani-Formation" <${this.configService.get<string>('MAIL_USER')}>`,

      // Destinataire
      to: email,

      // Sujet
      subject: 'Réinitialisation de votre mot de passe',

      // Contenu HTML
      html: `
        <h2>Mot de passe oublié ?</h2>
        <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
        <p>Cliquez sur le lien ci-dessous :</p>
        <a href="${lien}">Réinitialiser mon mot de passe</a>
        <p>Ce lien expire dans 15 minutes.</p>
        <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
      `,
    });
  }
}