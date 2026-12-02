import { TextField } from "@/components/ui/fluvi";

type InputModifiersGroupProps = {
  name: string;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
};

export default function InputModifiersGroup({ name, handleChange }: InputModifiersGroupProps) {
  return (
    <TextField
      name="name"
      label="Nombre del grupo"
      placeholder="Ej: Salsas"
      value={name}
      onChange={handleChange}
    />
  );
}
