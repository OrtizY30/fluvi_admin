import "server-only";
import { cookies } from "next/headers";

/** Guarda la sesión del panel en este navegador (30 días, igual que la vida del token). */
export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set({
    name: "FLUVI_AUTH_TOKEN",
    value: token,
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
