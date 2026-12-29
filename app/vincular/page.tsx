import { redirect } from "next/navigation";
import getToken from "@/src/auth/token";
import { parseLoginCode } from "@/src/lib/login-qr";

/** Destino del QR del login cuando se lee con la cámara del teléfono. */
export default async function LinkEntryPage({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const code = parseLoginCode((await searchParams).codigo);
  const query = code ? `?codigo=${code}` : "";
  redirect((await getToken()) ? `/admin/vincular${query}` : `/auth/login${query}`);
}
