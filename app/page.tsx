import { redirect } from "next/navigation";

// La raíz del panel lleva al dashboard; si no hay sesión, /admin redirige al login.
// (Los metadatos del sitio viven en app/layout.tsx y salen de src/config/site.ts.)
export default function Home() {
  redirect("/admin");
}
