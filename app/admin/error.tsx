"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error en el panel de administración:", error.message);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-brand-primary font-black text-xl">
          !
        </div>
        <h2 className="text-xl font-bold text-gray-900">
          Ocurrió un error inesperado
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          No pudimos cargar esta sección del panel. Puedes intentarlo de nuevo o
          volver al inicio.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="cursor-pointer rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-800"
          >
            Reintentar
          </button>
          <Link
            href="/admin/productos"
            className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
          >
            Ir a productos
          </Link>
        </div>
      </div>
    </div>
  );
}
