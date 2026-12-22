import { loginConfig } from "@/config/login.config";

const normalize = (e: string) => e.trim().toLowerCase();

export const isEmailShapeValid = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

/**
 * Email check. If `verifyEndpoint` is set, the decision is made by the server
 * (POST { email } -> { ok }); otherwise the local config list is used.
 */
export async function verifyEmail(email: string): Promise<boolean> {
  if (loginConfig.verifyEndpoint) {
    try {
      const r = await fetch(loginConfig.verifyEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "email", email: normalize(email) }),
      });
      return !!(await r.json()).ok;
    } catch {
      return false;
    }
  }
  return loginConfig.allowedEmails.map(normalize).includes(normalize(email));
}

export async function verifyPin(email: string, pin: string): Promise<boolean> {
  if (loginConfig.verifyEndpoint) {
    try {
      const r = await fetch(loginConfig.verifyEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "pin", email: normalize(email), pin }),
      });
      return !!(await r.json()).ok;
    } catch {
      return false;
    }
  }
  return pin === loginConfig.pin;
}
