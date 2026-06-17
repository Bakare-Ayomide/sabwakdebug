import { generateSecret, generateURI, verify } from "otplib";
import qrcode from "qrcode";

export function generateTwoFactorSecret() {
  return generateSecret();
}

export function generateTwoFactorOTPAuthUrl(email: string, secret: string) {
  return generateURI({
    label: email,
    issuer: "SabiWaka",
    secret,
  });
}

export async function generateTwoFactorQRCode(otpauthUrl: string) {
  try {
    return await qrcode.toDataURL(otpauthUrl);
  } catch (err) {
    console.error("Failed to generate QR code", err);
    throw new Error("Failed to generate QR code");
  }
}

export async function verifyTwoFactorToken(token: string, secret: string) {
  return verify({ token, secret });
}
