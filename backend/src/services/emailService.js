import nodemailer from "nodemailer";

class EmailService {
  constructor() {
    this.transporter = null;
  }

  getTransporter() {
    if (this.transporter) return this.transporter;

    console.log("📧 Création du transporter email...");

    const emailService = process.env.EMAIL_SERVICE;
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASSWORD;

    console.log("Service:", emailService);
    console.log("User:", emailUser);
    console.log("Pass exists:", !!emailPass);

    if (!emailUser || !emailPass) {
      throw new Error("Variables d'environnement EMAIL non configurées!");
    }

    // Configuration pour Ethereal
    if (emailService === "ethereal") {
      this.transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: emailUser,
          pass: emailPass,
        },
      });
    } else {
      // Configuration standard pour autres services
      this.transporter = nodemailer.createTransport({
        service: emailService || "gmail",
        auth: {
          user: emailUser,
          pass: emailPass,
        },
      });
    }

    return this.transporter;
  }

  /**
   * Envoyer un email de réinitialisation de mot de passe
   */
  async sendResetPasswordEmail(userEmail, userName, resetUrl) {
    try {
      const mailOptions = {
        from: `"Réseau Social" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: "Réinitialiser votre mot de passe",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center; color: white; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0;">Réinitialisation de mot de passe</h1>
            </div>
            
            <div style="padding: 30px; background-color: #f9f9f9; border: 1px solid #ddd; border-radius: 0 0 8px 8px;">
              <p>Bonjour <strong>${userName}</strong>,</p>
              
              <p>Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le lien ci-dessous pour le modifier :</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                  Réinitialiser mon mot de passe
                </a>
              </div>
              
              <p style="font-size: 12px; color: #666;">
                Ou copiez ce lien :<br/>
                <code style="background: #f0f0f0; padding: 5px 10px; border-radius: 3px;">${resetUrl}</code>
              </p>
              
              <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
              
              <p style="font-size: 12px; color: #999;">
                <strong>Important :</strong> Ce lien expire dans 1 heure.<br/>
                Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
              </p>
              
              <p style="font-size: 12px; color: #999; margin-top: 20px;">
                © 2025 Réseau Social. Tous droits réservés.
              </p>
            </div>
          </div>
        `,
      };

      const transporter = this.getTransporter();
      const info = await transporter.sendMail(mailOptions);
      console.log("✅ Email envoyé :", info.response);
      return true;
    } catch (error) {
      console.error("❌ Erreur Nodemailer détaillée:", error.message);
      console.error("Code d'erreur:", error.code);
      console.error("Détails:", error);
      throw new Error(`Erreur email: ${error.message}`);
    }
  }

  /**
   * Envoyer un email de bienvenue
   */
  async sendWelcomeEmail(userEmail, userName) {
    try {
      const mailOptions = {
        from: `"Réseau Social" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: "Bienvenue dans notre communauté !",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center; color: white; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0;">Bienvenue ${userName} ! 🎉</h1>
            </div>
            
            <div style="padding: 30px; background-color: #f9f9f9; border: 1px solid #ddd; border-radius: 0 0 8px 8px;">
              <p>Merci de vous être inscrit sur notre plateforme !</p>
              <p>Vous pouvez maintenant accéder à votre compte et commencer à explorer notre communauté.</p>
              <p style="font-size: 12px; color: #999; margin-top: 30px;">
                © 2025 Réseau Social. Tous droits réservés.
              </p>
            </div>
          </div>
        `,
      };

      const transporter = this.getTransporter();
      await transporter.sendMail(mailOptions);
      console.log("✅ Email de bienvenue envoyé à", userEmail);
      return true;
    } catch (error) {
      console.error(
        "❌ Erreur lors de l'envoi de l'email de bienvenue :",
        error
      );
      // Ne pas lever d'erreur pour ne pas bloquer l'inscription
      return false;
    }
  }
}

export default new EmailService();
