"use server";

import getToken from "@/src/auth/token";
import { API_URL } from "@/src/config/site";

export async function getSocketToken(): Promise<string | null> {
  const token = await getToken();
  if (!token) {
    return null;
  }

  try {
    const res = await fetch(
      `${API_URL}/auth/socket-token`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return null;
    }

    const data: unknown = await res.json();
    if (
      typeof data === "object" &&
      data !== null &&
      "token" in data &&
      typeof (data as { token?: unknown }).token === "string"
    ) {
      return (data as { token: string }).token;
    }

    return null;
  } catch {
    return null;
  }
}
