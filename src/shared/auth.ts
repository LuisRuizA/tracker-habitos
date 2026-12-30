import argon2 from "argon2";
import type { NextFunction, Request, Response } from "express";

export type AuthUser = {
  id: string;
  role: string;
};

export type AuthedRequest = Request & {
  user?: AuthUser;
};

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password);
}

export async function verifyPassword(
  hash: string,
  password: string,
): Promise<boolean> {
  return argon2.verify(hash, password);
}

export function requireRole(...allowedRoles: string[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "No autenticado" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Acceso denegado" });
    }
    return next();
  };
}