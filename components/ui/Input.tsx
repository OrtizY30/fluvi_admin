type InputTypesProps = {
  name: string;
  defaultValue: string;
  type: string;
  placeholder?: string;
};

export default function Input({ name, defaultValue, ...props }: InputTypesProps) {
  return (
    <div className="flex flex-col">
      <input
        id={name}
        name={name}
        defaultValue={defaultValue}
        required
        {...props}
        className="h-11 w-full rounded-sm border border-line-strong bg-surface-card px-3 text-base text-ink shadow-soft placeholder:text-ink-disabled focus:border-brand-primary focus:shadow-focus focus:outline-none md:text-sm"
      />
    </div>
  );
}
