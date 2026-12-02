export default function ErrorMessage({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="my-4 rounded-md bg-danger-soft px-4 py-3 text-center text-sm font-semibold text-danger">
      {children}
    </p>
  );
}
