import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private resend: Resend;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');

    if (!apiKey) {
      throw new Error('RESEND_API_KEY est absent de la configuration.');
    }

    this.resend = new Resend(apiKey);
  }

  // ENVOI DU LIEN POUR FINALISER L'INSCRIPTION
  async sendVerificationEmail(email: string, token: string) {
    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL')
      ?.replace(/\/$/, '');

    if (!frontendUrl) {
      throw new Error('FRONTEND_URL est absent de la configuration.');
    }

    const lien = `${frontendUrl}/verify-email?token=${encodeURIComponent(token)}`;

    const { error } = await this.resend.emails.send({
      from: this.configService.get<string>('MAIL_FROM')!,
      to: email,
      subject: 'Confirmez votre adresse e-mail - Plani-Formation',

      text: `
Bienvenue sur Plani-Formation !

Vous avez demandé à créer un compte.

Pour confirmer votre adresse e-mail et finaliser votre inscription,
cliquez sur le lien suivant :

${lien}

Ce lien expire dans 24 heures.

Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.
Aucun compte actif ne sera créé sans confirmation.
      `,

      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:25px;border:1px solid #ddd;border-radius:10px;">

          <h2 style="color:#0069B5;">Bienvenue sur Plani-Formation !</h2>

          <p>Vous avez demandé à créer un compte sur notre plateforme.</p>

          <p>
            Pour confirmer que cette adresse e-mail vous appartient
            et finaliser votre inscription, cliquez sur le bouton ci-dessous :
          </p>

          <div style="text-align:center;margin:30px 0;">
            <a href="${lien}"
              style="background-color:#0069B5;color:white;padding:14px 25px;text-decoration:none;border-radius:6px;display:inline-block;">
              Confirmer mon adresse e-mail
            </a>
          </div>

          <p>Ce lien expire dans <strong>24 heures</strong>.</p>

          <p>
            <strong>Important :</strong> votre inscription ne sera finalisée
            qu'après la confirmation de votre adresse e-mail.
          </p>

          <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>

          <hr style="border:0;border-top:1px solid #ddd;margin:25px 0;">

          <p style="color:#777;font-size:12px;">
            L'équipe Plani-Formation
          </p>
        </div>
      `,
    });

    if (error) {
      console.error('Erreur Resend envoi vérification :', error);
      throw new Error("L'envoi de l'e-mail de vérification a échoué.");
    }
  }

  // ENVOI DU LIEN DE RÉINITIALISATION DU MOT DE PASSE
  async sendPasswordResetEmail(email: string, token: string) {
    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL')
      ?.replace(/\/$/, '');

    if (!frontendUrl) {
      throw new Error('FRONTEND_URL est absent de la configuration.');
    }

    const lien = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;

    const { error } = await this.resend.emails.send({
      from: this.configService.get<string>('MAIL_FROM')!,
      to: email,
      subject: 'Réinitialisation de votre mot de passe',

      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:25px;">
          <h2>Mot de passe oublié ?</h2>

          <p>Vous avez demandé à réinitialiser votre mot de passe.</p>

          <a href="${lien}"
            style="background-color:#0069B5;color:white;padding:12px 20px;text-decoration:none;border-radius:5px;">
            Réinitialiser mon mot de passe
          </a>

          <p>Ce lien expire dans 15 minutes.</p>

          <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet e-mail.</p>
        </div>
      `,
    });

    if (error) {
      console.error('Erreur Resend envoi réinitialisation :', error);
      throw new Error("L'envoi de l'e-mail de réinitialisation a échoué.");
    }
  }
}