"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error global en la aplicación:", error.message);
  }, [error]);

  return (
    <html lang="es">
      <body className="flex min-h-screen items-center justify-center bg-gray-50 p-6 font-sans text-gray-900 antialiased">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl font-black text-[#e20a33]">
            !
          </div>
          <h1 className="text-xl font-bold text-gray-900">
            Algo salió mal
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Ocurrió un error inesperado en la aplicación. Por favor, intenta
            nuevamente.
          </p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="cursor-pointer rounded-xl bg-[#e20a33] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#b8082a]"
            >
              Reintentar
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
