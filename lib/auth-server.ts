import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { resend } from "./resend";
import { verifyEmailHtml, passwordResetHtml } from "./emailTemplates";

// Minimal type we actually need in this callback
type VerificationUser = {
  email: string | null;
};

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,

  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    "http://localhost:3000",
    "http://localhost:3001",
    "http://10.144.68.62:3000",
    "http://10.144.68.62:3001",
    "http://192.168.4.101:3000",
    "https://vendachain.com",
    "https://www.vendachain.com",
  ],

  user: {
    modelName: "user",
    additionalFields: {
      role: {
        type: "string",
        input: false,
        defaultValue: "BUYER",
        returned: true,
      },
      sellerStatus: {
        type: "string",
        input: false,
        required: false,
        returned: true,
      },
      deliveryPersonStatus: {
        type: "string",
        input: false,
        required: false,
        returned: true,
      },
      phoneNumber: {
        type: "string",
        input: false,
        required: false,
        returned: true,
      },
      storeName: {
        type: "string",
        input: false,
        required: false,
        returned: true,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    autoSignInAfterSignUp: false,
    requireEmailVerification: true,
    sendVerificationOnSignUp: true,

    sendVerificationEmail: async (
      user: VerificationUser,
      token: string,
      _req: unknown
    ): Promise<void> => {
      console.log("🔔 sendVerificationEmail callback triggered!");
      console.log("User data:", user);
      console.log("Token:", token);
      
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      if (!user?.email) {
        console.error("❌ Cannot send verification email: user.email is missing");
        throw new Error("Cannot send verification email: user.email is missing");
      }

      const verifyUrl =
        `${appUrl}/verify-email?token=${encodeURIComponent(token)}` +
        `&email=${encodeURIComponent(user.email)}`;

      console.log("📧 Attempting to send verification email...");
      console.log("From:", process.env.EMAIL_FROM);
      console.log("To:", user.email);
      console.log("Verify URL:", verifyUrl);

      try {
        const result = await resend.emails.send({
          from: process.env.EMAIL_FROM || "Venda Shop Kenya <noreply@vendachain.com>",
          to: [user.email],
          subject: "Confirm your Venda Shop Kenya email",
          html: verifyEmailHtml(verifyUrl),
        });

        console.log(`✅ Verification email sent successfully to ${user.email}`);
        console.log(`📬 Resend response:`, JSON.stringify(result, null, 2));
      } catch (error) {
        console.error(`❌ Failed to send verification email to ${user.email}`);
        console.error("Error details:", error);
        throw error;
      }
    },

    sendResetPassword: async (data, _request) => {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      if (!data.user?.email) {
        throw new Error("Cannot send password reset email: user.email is missing");
      }

      const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(data.token)}`;

      await resend.emails.send({
        from: process.env.EMAIL_FROM || "Venda Shop Kenya <noreply@vendachain.com>",
        to: [data.user.email],
        subject: "Reset your Venda Shop Kenya password",
        html: passwordResetHtml(resetUrl),
      });

      console.log(`Password reset email sent to ${data.user.email}`);
    },
  },

  session: {
    modelName: "session",
  },

  account: {
    modelName: "account",
  },
});
