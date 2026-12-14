import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const COOKIE_NAME = "prestava_admin";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function signature(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function readCookie(req: Request, key: string) {
  const cookies = req.headers.cookie?.split(";") ?? [];
  for (const item of cookies) {
    const separator = item.indexOf("=");
    if (separator < 0) continue;
    if (item.slice(0, separator).trim() === key) {
      return decodeURIComponent(item.slice(separator + 1).trim());
    }
  }
  return null;
}

function verifyToken(token: string, secret: string) {
  const [expiresAt, nonce, actualSignature, extra] = token.split(".");
  if (!expiresAt || !nonce || !actualSignature || extra !== undefined) return false;
  if (!/^\d+$/.test(expiresAt) || Number(expiresAt) <= Date.now()) return false;
  const expected = Buffer.from(signature(`${expiresAt}.${nonce}`, secret));
  const actual = Buffer.from(actualSignature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function isAdminAuthenticated(req: Request) {
  const secret = process.env.SESSION_SECRET;
  const token = readCookie(req, COOKIE_NAME);
  return Boolean(secret && token && verifyToken(token, secret));
}

export function isLoginRateLimited(ip: string) {
  const attempt = loginAttempts.get(ip);
  if (!attempt) return false;
  if (Date.now() >= attempt.resetAt) {
    loginAttempts.delete(ip);
    return false;
  }
  return attempt.count >= MAX_LOGIN_ATTEMPTS;
}

export function recordLoginFailure(ip: string) {
  const now = Date.now();
  const attempt = loginAttempts.get(ip);
  if (!attempt || now >= attempt.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return;
  }
  attempt.count += 1;
}

export function clearLoginFailures(ip: string) {
  loginAttempts.delete(ip);
}

export function matchesAdminPassword(candidate: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const candidateBuffer = Buffer.from(candidate);
  const expectedBuffer = Buffer.from(expected);
  return (
    candidateBuffer.length === expectedBuffer.length &&
    timingSafeEqual(candidateBuffer, expectedBuffer)
  );
}

export function setAdminSessionCookie(res: Response) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  const expiresAt = String(Date.now() + SESSION_TTL_MS);
  const nonce = randomBytes(16).toString("base64url");
  const payload = `${expiresAt}.${nonce}`;
  const token = `${payload}.${signature(payload, secret)}`;
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
    maxAge: SESSION_TTL_MS,
  });
}

export function clearAdminSessionCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
  });
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({ error: "يجب تسجيل الدخول لإدارة المتجر" });
    return;
  }
  next();
}
