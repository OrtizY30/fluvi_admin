"use client";

import { updateProduct } from "@/actions/product/update-product-action";
import { Product } from "@/src/schemas";
import {
  startTransition,
  useActionState,
  useCallback,
  useRef,
  useState,
} from "react";
import ImageUpload from "./ImageUpload";
import OpcionesAvanzadas from "./OpcionesAvanzadas";
import ModeSimple from "./ModeSimple";
import { Button, SideDrawer, TextAreaField, TextField } from "@/components/ui/fluvi";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { useCategoriesStore } from "@/store/useCategoriesStore";

type ProductFormProps = {
  product: Product;
  open: boolean;
  setOpen: () => void;
  onProductUpdated?: (patch: Partial<Product>) => void;
};

export default function ProductForm({
  open,
  setOpen,
  product,
  onProductUpdated,
}: ProductFormProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [formData, setFormData] = useState({
    name: product?.name || "",
    price: product?.price || 0,
    description: product?.description || "",
    image: product?.image || "",
    isOnSale: product?.isOnSale || false,
    discount: product?.discount || 0,
    modifiers: product?.modifiers?.map((m) => m.modifierGroup.id) || [],
    modifiersGroup: product?.modifiers?.map((m) => m.modifierGroup) || [],
  });
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const pendingPatchRef = useRef<Partial<Product> | null>(null);
  // Cambio pendiente del debounce (para "Guardar" inmediato o "Cancelar").
  const pendingRunRef = useRef<(() => void) | null>(null);

  const updateProductWithId = updateProduct.bind(null, product!.id!);
  const [state, dispatch] = useActionState(updateProductWithId, {
    errors: [],
    success: "",
    data: formData,
  });

  useActionFeedback(state, {
    onSuccess: () => {
      const patch = pendingPatchRef.current;
      if (!patch) return;
      onProductUpdated?.(patch);
      const currentCategories = useCategoriesStore.getState().categories;
      if (currentCategories) {
        useCategoriesStore.getState().setCategories(
          currentCategories.map((category) => ({
            ...category,
            products: category.products.map((item) =>
              item.id === product.id ? { ...item, ...patch } : item
            ),
          }))
        );
      }
    },
  });

  const onClose = () => {
    setOpen();
  };

  // "Guardar cambios": envía de inmediato el cambio pendiente (si lo hay) y cierra.
  const handleSaveAndClose = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const run = pendingRunRef.current;
    pendingRunRef.current = null;
    run?.();
    setOpen();
  };

  // "Cancelar": descarta el cambio que aún no se ha enviado y cierra.
  const handleCancel = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    pendingRunRef.current = null;
    setOpen();
  };

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value, type } = e.target;

      // 👇 Si el input es un checkbox, forzamos el cast
      const checked =
        type === "checkbox" && "checked" in e.target
          ? (e.target as HTMLInputElement).checked
          : undefined;

      // actualizar estado local
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));

      // limpiar debounce previo
      if (debounceRef.current) clearTimeout(debounceRef.current);

      // nuevo debounce
      const run = () => {
        if (!product) return;

        const fd = new FormData();
        fd.append("field", name);
        fd.append(
          "value",
          type === "checkbox" ? String(checked ?? false) : value,
        );

        startTransition(() => {
          // Si es el campo "name" y está vacío, no disparamos la acción
          if (name === "name" && value.trim() === "") {
            return;
          }

          if (name === "name" || name === "description") {
            pendingPatchRef.current = { [name]: value };
          } else if (name === "price" || name === "discount") {
            pendingPatchRef.current = { [name]: value === "" ? 0 : Number(value) };
          } else if (name === "isOnSale") {
            pendingPatchRef.current = { isOnSale: Boolean(checked) };
          } else if (name === "image") {
            pendingPatchRef.current = { image: value || null };
          }

          // Para todo lo demás, sí la disparamos
          dispatch(fd);
        });
      };
      pendingRunRef.current = run;
      debounceRef.current = setTimeout(() => {
        pendingRunRef.current = null;
        run();
      }, 2000); // ⏳ espera 2s desde la última tecla
    },
    [product, dispatch],
  );

  const handleChangeField = (field: string, value: string) => {
    const fd = new FormData();
    fd.append("field", field);
    fd.append("value", value);

    if (field === "image") {
      pendingPatchRef.current = { image: value || null };
      setFormData((prev) => ({ ...prev, image: value }));
    }

    startTransition(() => {
      dispatch(fd);
    });
  };
  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      anchor="right"
      width={640}
      title={formData.name || "Producto sin nombre"}
      subtitle={`${product?.category?.name ? `${product.category.name} · ` : ""}Los cambios se guardan automáticamente`}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={handleCancel}>
            Cancelar
          </Button>
          <Button type="button" variant="primary" fullWidth onClick={handleSaveAndClose}>
            Guardar cambios
          </Button>
        </>
      }
    >
      <form
        id="product-form"
        noValidate
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-5"
      >
        {/* Foto */}
        <ImageUpload
          setImageUrl={setImageUrl}
          image={formData.image}
          imageUrl={imageUrl}
          onChangeField={handleChangeField}
        />

        {/* Información básica */}
        <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface-card p-5">
          <h3 className="text-sm font-bold text-ink">Información</h3>
          <TextField
            label="Nombre del producto"
            name="name"
            placeholder="Ej: Hamburguesa con queso"
            value={formData.name}
            onChange={handleChange}
          />
          <TextAreaField
            label="Descripción"
            name="description"
            placeholder="Cuéntales qué hace especial a este producto…"
            value={formData.description}
            onChange={handleChange}
            rows={4}
          />
        </section>

        {/* Precio / variantes */}
        <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface-card p-5">
          <h3 className="text-sm font-bold text-ink">Precio</h3>
          <ModeSimple price={formData.price} onChange={handleChange} product={product!} />
        </section>

        {/* Oferta, modificadores y receta */}
        <OpcionesAvanzadas
          product={product}
          modifiers={formData.modifiers}
          setFormData={setFormData}
          formData={formData}
          onChange={handleChange}
        />
      </form>
    </SideDrawer>
  );
}
