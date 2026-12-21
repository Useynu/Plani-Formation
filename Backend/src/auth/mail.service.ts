import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';

@Injectable()
export class MailService {
  private oauth2Client: InstanceType<typeof google.auth.OAuth2>;

  constructor(private configService: ConfigService) {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    const refreshToken = this.configService.get<string>('GOOGLE_REFRESH_TOKEN');

    if (!clientId || !clientSecret || !refreshToken) {
      throw new Error('Configuration Gmail OAuth incomplète.');
    }

    this.oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      'https://developers.google.com/oauthplayground',
    );

    this.oauth2Client.setCredentials({
      refresh_token: refreshToken,
    });
  }

  private async sendEmail(
    to: string,
    subject: string,
    html: string,
    text?: string,
  ): Promise<void> {
    const gmail = google.gmail({
      version: 'v1',
      auth: this.oauth2Client,
    });

    const from = this.configService.get<string>('MAIL_FROM_EMAIL');

    if (!from) {
      throw new Error('MAIL_FROM_EMAIL est absent de la configuration.');
    }

    const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`;

    const message = [
      `From: Plani-Formation <${from}>`,
      `To: ${to}`,
      `Subject: ${encodedSubject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
      '',
      html,
    ].join('\r\n');

    const encodedMessage = Buffer.from(message, 'utf8').toString('base64url');

    try {
      await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedMessage,
        },
      });

      console.log(`E-mail envoyé avec succès à ${to}.`);
    } catch (error) {
      console.error('Erreur Gmail API :', error);
      throw new Error("L'envoi de l'e-mail a échoué.");
    }
  }

  // ENVOI DU LIEN POUR FINALISER L'INSCRIPTION
  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL')
      ?.replace(/\/$/, '');

    if (!frontendUrl) {
      throw new Error('FRONTEND_URL est absent de la configuration.');
    }

    const lien = `${frontendUrl}/verify-email?token=${encodeURIComponent(token)}`;

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:25px;border:1px solid #ddd;border-radius:10px;">
        <h2 style="color:#0069B5;">Bienvenue sur Plani-Formation !</h2>

        <p>Vous avez demandé à créer un compte sur notre plateforme.</p>

        <p>
          Pour confirmer votre adresse e-mail et finaliser votre inscription,
          cliquez sur le bouton ci-dessous :
        </p>

        <div style="text-align:center;margin:30px 0;">
          <a
            href="${lien}"
            style="background-color:#0069B5;color:white;padding:14px 25px;text-decoration:none;border-radius:6px;display:inline-block;"
          >
            Confirmer mon adresse e-mail
          </a>
        </div>

        <p>Ce lien expire dans <strong>24 heures</strong>.</p>

        <p>
          <strong>Important :</strong>
          votre inscription ne sera finalisée qu'après la confirmation
          de votre adresse e-mail.
        </p>

        <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</p>

        <hr style="border:0;border-top:1px solid #ddd;margin:25px 0;">

        <p style="color:#777;font-size:12px;">
          L'équipe Plani-Formation
        </p>
      </div>
    `;

    await this.sendEmail(
      email,
      'Confirmez votre adresse e-mail - Plani-Formation',
      html,
    );
  }

  // ENVOI DU LIEN DE RÉINITIALISATION DU MOT DE PASSE
  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL')
      ?.replace(/\/$/, '');

    if (!frontendUrl) {
      throw new Error('FRONTEND_URL est absent de la configuration.');
    }

    const lien = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:25px;border:1px solid #ddd;border-radius:10px;">
        <h2 style="color:#0069B5;">Réinitialisation de votre mot de passe</h2>

        <p>Vous avez demandé à réinitialiser votre mot de passe Plani-Formation.</p>

        <div style="text-align:center;margin:30px 0;">
          <a
            href="${lien}"
            style="background-color:#0069B5;color:white;padding:12px 20px;text-decoration:none;border-radius:5px;display:inline-block;"
          >
            Réinitialiser mon mot de passe
          </a>
        </div>

        <p>Ce lien expire dans <strong>15 minutes</strong>.</p>

        <p>
          Si vous n'avez pas demandé cette réinitialisation,
          ignorez cet e-mail.
        </p>

        <hr style="border:0;border-top:1px solid #ddd;margin:25px 0;">

        <p style="color:#777;font-size:12px;">
          L'équipe Plani-Formation
        </p>
      </div>
    `;

    await this.sendEmail(
      email,
      'Réinitialisation de votre mot de passe',
      html,
    );
  }
}