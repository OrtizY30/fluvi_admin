import FinancesDashboard from "@/components/finanzas/FinancesDashboard";

export default function FinanzasPage() {
  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-surface-base">
      <header className="px-11 p-6 flex-shrink-0">
        <h1 className="text-3xl md:text-left text-center font-bold text-neutral-800">Módulo de Finanzas</h1>
        <p className="text-gray-500 text-sm mt-1">Monitorea los ingresos, costos de preparación, gastos operativos y rentabilidad real de tu restaurante.</p>
      </header>

      <div className="flex-1 p-4 pb-16 md:pb-8 md:px-11">
        <FinancesDashboard />
      </div>
    </div>
  );
}
