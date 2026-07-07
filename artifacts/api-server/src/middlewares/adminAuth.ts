import type { Request, Response, NextFunction } from "express";

const ADMIN_PIN = "skylark2024";

export function adminAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || authHeader !== `Bearer ${ADMIN_PIN}`) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  next();
}
