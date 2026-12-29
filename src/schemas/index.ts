import { string, z } from "zod";

export const RegisterShcema = z
  .object({
    ownerName: z.string().min(1, { message: "Escribe tu nombre." }),
    businessName: z
      .string()
      .min(1, { message: "Escribe el nombre de tu negocio." })
      .max(60, { message: "El nombre del negocio es muy largo." }),
    password: z
      .string()
      .min(8, { message: "Tu contraseña debe tener mínimo 8 caracteres." }),
    password_confirmation: z.string(),
    phone: z
      .string()
      .min(1, { message: "Tu número de celular es obligatorio." }),
    country: z.string().min(1, { message: "Elige un país" }),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: "Debes aceptar los términos y condiciones." }),
    }),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Las contraseñas no coinciden.",
    path: ["password_confirmation"],
  });

export const TokenSchema = z
  .string({ message: "Token no valido." })
  .length(6, { message: "Token no válido." });

export const ForgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, { message: "El Email es Obligatorio." })
    .email({ message: "Email no válido." }),
});

export const ResetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: "La contraseña debe tener al menos 8 caracteres." }),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Las contraseñas no coinciden.",
    path: ["password_confirmation."],
  });

export const LoginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "El Email es obligatorio" })
    .email({ message: "Email no válido" }),
  password: z.string().min(1, { message: "Debes ingresar una contraseña." }),
});

export const DraftCategorySchema = z.object({
  name: z
    .string()
    .min(1, { message: "El Nombre de la categoría es obligatorio." }),
});

export const DraftVariantSchema = z.object({
  name: z.string(),
  price: z.number(),
  discount: z.number().default(0),
});

export const DraftProductSchema = z
  .object({
    name: z
      .string()
      .min(1, { message: "El Nombre el producto es obligatorio." }),
    price: z.number({ message: "El precio debe ser un numero." }),
    description: z.string(),
    image: z.string(),
    isOnSale: z.boolean(),
    discount: z.number({
      message: "El precio de oferta debe ser un un número.",
    }),
    modifiers: z
      .array(z.number().int("Los IDs de grupo deben ser enteros"))
      .optional(),
  })
  .refine(
    (data) => {
      if (!data.isOnSale) return data.discount === 0;
      return true;
    },
    {
      message: "Si el producto no está en oferta, el descuento debe ser 0.",
      path: ["discount"],
    }
  );

export const DraftAddonsGroupSchema = z.object({
  name: z.string().min(1, { message: "El Nombre del grupo es obligatorio." }),
  required: z.coerce.boolean(),
  maxSelections: z.coerce
    .number()
    .int()
    .min(1, { message: "Debe permitir al menos una selección." })
    .optional(), // o .default(1) si quieres tener un valor fijo
});
export const DraftAddonSchema = z.object({
  name: z
    .string()
    .min(1, { message: "El Nombre de la opción es obligatorio." }),
  price: z.number().optional(),
});

export const DraftSocialSchema = z.object({
  instagram: z.string().nullable().optional(),
  facebook: z.string().nullable().optional(),
  tiktok: z.string().nullable().optional(),
  whatsapp: z.string().nullable().optional(),
});

export const DraftBranchSchema = z.object({
  name: z.string().min(1, { message: "El campo descripción es obligatorio." }),
  address: z.string().min(1, { message: "El campo dirección es obligatorio." }),
  phone: z.string().min(1, { message: "El campo teléfono es obligatorio." }),
});

export const DraftHorarySchema = z.object({
  day: z.string().min(1, { message: "El día es obligatorio." }),
  openTime: z
    .string()
    .min(1, { message: "La hora de apertura es obligatoria." }),
  closeTime: z
    .string()
    .min(1, { message: "La hora de cierre es obligatoria." }),
});

export const DraftProfileSchema = z.object({
  name: z
    .string()
    .min(1, { message: "El nombre del restaurante es obligatorio." }),
  description: z.string().optional(),
  image: z.string().optional(),
  logo: z.string().optional(),
});
export const DraftThemeSchema = z.object({
  primary: z.string().min(1, { message: "El color primario es obligatorio." }),
  secondary: z
    .string()
    .min(1, { message: "El color secundario es obligatorio." }),
});

export const BANNER_DELAY_DEFAULT = 3;
export const BANNER_DELAY_MAX = 60;

export const DraftBannerSchema = z.object({
  banner: z
    .string()
    .nullable() // acepta null
    .or(z.literal("")), // acepta string vacío
  bannerDelaySeconds: z.coerce
    .number({ invalid_type_error: "Los segundos deben ser un número." })
    .int("Los segundos deben ser un número entero.")
    .min(0, "Los segundos no pueden ser negativos.")
    .max(BANNER_DELAY_MAX, `El máximo es ${BANNER_DELAY_MAX} segundos.`)
    .optional(),
  // Producto que se abre al tocar el banner (null = ninguno).
  bannerProductId: z.number().int().positive().nullable().optional(),
});

export const PasswordValidationSchema = z
  .string()
  .min(1, { message: "Contraseña no válida" });

export const SuccessSchema = z.string();

export const ErrorResponSchema = z.object({
  error: z.string().optional(),
});

export const businessSchema = z.object({
  id: z.number(),
  // ✅ Permite null u opcional cuando el usuario no ha puesto nombre aún
  name: z.string().min(1, "El nombre es requerido").nullable().optional(),
  // ✅ No usamos .url() porque si el backend devuelve un string vacío falla.
  image: z.string().optional().nullable(),
  banner: z.string().optional().nullable(),
  bannerDelaySeconds: z.number().int().optional(),
  bannerProductId: z.number().int().nullable().optional(),
  popups: z.string().optional().nullable(),
  logo: z.string().optional().nullable(),
  description: z.string().optional().nullable(),

  // ✅ Permite que el backend envíe null, sino z.boolean() falla
  isOpen: z.boolean().nullable().optional().default(true),
  timezone: z.string().optional(),
  // Suspendido desde Fluvi Central (menú fuera de línea y sin pedidos).
  isSuspended: z.boolean().optional().default(false),
  suspendedAt: z.coerce.date().nullable().optional(),
  suspendedReason: z.string().nullable().optional(),

  // ✅ Si el backend devuelve "1" como string, no fallará
  userId: z.union([z.number().int(), z.string()]),

  theme: z.any().optional(),
  branches: z.any().optional(),
  categories: z.array(z.any()).optional(),
  socialMedia: z.any().optional(),
  modifierGroups: z.any().optional(),
  paymentMethod: z.array(z.any()).optional(),
  horary: z.any().optional(),
  user: z.any().optional(),
});

export const BusinessApiResponseSchema = z.object({
  id: z.number(),
  name: z.string(),

  image: z.string().nullable().optional(),
  banner: z.string().nullable().optional(),
  popups: z.string().nullable().optional(),
  logo: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  isOpen: z.boolean(),

  // Relaciones simplificadas
  theme: z.any().optional(),
  branches: z.any().optional(),
  categories: z.any().optional(),
  socialMedia: z.any().optional(),
  modifiersGroups: z.any().optional(),
  horary: z.any().optional(),
  paymentMethod: z.any(),
  user: z.any().optional(),

  userId: z.number(),
});

export const VariantApiResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  price: z.number(),
  discount: z.number(),
  variantGroupId: z.number(),
  recipeItems: z.array(z.any()).optional(),
});

export const VariantGroupApiResponseSchema = z.object({
  id: z.number(),
  title: z.string(),
  variants: z.array(VariantApiResponseSchema),
  productId: z.number(),
});

export const ProductAPIResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  image: z.string().nullable(),
  price: z.number(),
  position: z.number(),
  isAvailable: z.boolean(),
  isOnSale: z.boolean(),
  discount: z.number(),
  categoryId: z.number(),
  category: z.object({
    id: z.number(),
    name: z.string(),
  }),
  modifiers: z.array(
    z.object({
      modifierGroup: z.object({
        id: z.number(),
        name: z.string(),
        required: z.boolean(),
        position: z.number(),
        // null = sin límite (grupos de selección múltiple). Antes se exigía número y un solo
        // producto con un grupo así hacía descartar TODAS las categorías en el admin.
        maxSelections: z
          .number()
          .int()
          .nullable()
          .transform((val) => val ?? Infinity),
        modifiers: z.array(
          z.object({
            id: z.number(),
            name: z.string(),
            price: z.number().nullable(),
            discount: z.number().optional(),
          })
        ),
      }),
    })
  ),
  variantGroup: VariantGroupApiResponseSchema.nullable(),
  recipeItems: z.array(z.any()).optional(),
});

// --- Esquemas de Inventario ---

export const IngredientUnitEnum = z.enum(["GRAMS", "MILLILITERS", "UNITS", "KILOGRAMS", "LITERS"]);

export const IngredientSchema = z.object({
  id: z.number(),
  name: z.string(),
  stock: z.number(),
  minStock: z.number(),
  unit: IngredientUnitEnum,
  averageCost: z.number(),
  costPrice: z.number().optional().default(0),
  expirationDate: z.string().nullable().optional(),
  businessId: z.number(),
});

export const DraftIngredientSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio"),
  unit: IngredientUnitEnum,
  stock: z.coerce.number().min(0, "El stock no puede ser negativo"),
  minStock: z.coerce.number().min(0, "El stock mínimo no puede ser negativo"),
  averageCost: z.coerce.number().min(0, "El costo no puede ser negativo"),
  costPrice: z.coerce.number().min(0, "El precio de compra no puede ser negativo").optional(),
  expirationDate: z.string().optional().nullable(),
});

export const RecipeItemSchema = z.object({
  id: z.number(),
  ingredientId: z.number(),
  quantity: z.number(),
  productId: z.number().nullable().optional(),
  variantId: z.number().nullable().optional(),
  modifierId: z.number().nullable().optional(),
  ingredient: IngredientSchema.optional(),
});

export const IngredientMovementSchema = z.object({
  id: z.number(),
  type: z.enum(["IN", "OUT"]),
  quantity: z.number(),
  previousStock: z.number(),
  newStock: z.number(),
  cost: z.number().nullable(),
  description: z.string().nullable(),
  createdAt: z.string(),
});

// --- Esquemas de Pedidos ---

export const OrderItemModifierSchema = z.object({
  id: z.number().optional(),
  modifierId: z.number().nullable().optional(),
  orderItemId: z.number().optional(),
  modifierName: z.string().optional(),
  modifierPrice: z.number().optional(),
  modifier: z
    .object({
      id: z.number().optional(),
      name: z.string(),
      price: z.number().nullable().optional(),
      recipeItems: z.array(z.any()).optional(),
    })
    .nullable()
    .optional(),
});

export const OrderItemSchema = z.object({
  id: z.number().optional(),
  productId: z.number().nullable().optional(),
  variantId: z.number().nullable().optional(),
  productName: z.string().optional(),
  variantName: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  quantity: z.number(),
  unitPrice: z.number(),
  costAtSale: z.number().optional().default(0),
  subtotal: z.number(),
  modifiers: z.array(OrderItemModifierSchema).optional(),
  product: z
    .object({
      id: z.number().optional(),
      name: z.string(),
      recipeItems: z.array(z.any()).optional(),
    })
    .nullable()
    .optional(),
  variant: z
    .object({
      id: z.number().optional(),
      name: z.string(),
      recipeItems: z.array(z.any()).optional(),
    })
    .nullable()
    .optional(),
});

export const OrderStockMovementSchema = z.object({
  id: z.number().optional(),
  ingredientName: z.string(),
  quantity: z.number(),
  unitCost: z.number().nullable().optional(),
  unit: z.string().nullable().optional(),
  type: z.string(),
});

export const OrderSchema = z.object({
  id: z.number(),
  ticketNumber: z.number().default(1),
  businessId: z.number(),
  branchId: z.number().nullable().optional(),
  branch: z
    .object({
      id: z.number(),
      name: z.string(),
    })
    .nullable()
    .optional(),
  publicToken: z.string().optional(),
  total: z.number(),
  deliveryFee: z.number().optional().default(0),
  deliveryDistanceKm: z.number().nullable().optional(),
  customerName: z.string().nullable().optional(),
  customerPhone: z.string().nullable().optional(),
  customerEmail: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  paymentMethod: z.string().nullable().optional(),
  cancelReason: z.string().nullable().optional(),
  paymentType: z.string().nullable().optional(),
  proofRequestedAt: z.string().nullable().optional(),
  paidAt: z.string().nullable().optional(),
  alertSnoozedUntil: z.string().nullable().optional(),
  // Pedido de mesa; la cuenta sigue abierta mientras no haya tableClosedAt
  tableId: z.number().nullable().optional(),
  tableName: z.string().nullable().optional(),
  guests: z.number().nullable().optional(),
  tableClosedAt: z.string().nullable().optional(),
  confirmedAt: z.string().nullable().optional(),
  preparingAt: z.string().nullable().optional(),
  deliveredAt: z.string().nullable().optional(),
  cancelledAt: z.string().nullable().optional(),
  status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "DELIVERED", "CANCELLED"]),
  items: z.array(OrderItemSchema),
  stockMovements: z.array(OrderStockMovementSchema).optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

// Enum correspondiente a SubscriptionType
export const SubscriptionTypeEnum = z.enum(["FREE", "BASIC", "PREMIUM"]);

export const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  ownerName: z.string().nullable().optional(),
  domain: z.string(),
  email: z.string().email(),
  phone: z.string(),
  country: z.string(),
  subscriptionEnd: z.coerce.date().nullable().optional(),
  subscriptionType: SubscriptionTypeEnum,
  isActive: z.boolean(),
  business: businessSchema,
});

/** Plan que aplica hoy (con la gracia) y lo que incluye. Lo manda GET /auth/session. */
export const SessionPlanSchema = z.object({
  code: SubscriptionTypeEnum,
  onlineOrders: z.boolean(),
  maxBranches: z.number().nullable(),
});
export type SessionPlan = z.infer<typeof SessionPlanSchema>;

export const BranchAPIResponseSchema = z.object({
  id: z.number(),
  name: string(),
  address: z.string(),
  phone: z.string(),
  businessId: z.number(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
});

/** Domicilio por distancia (GET/PUT /business/delivery). */
export const DeliveryConfigSchema = z.object({
  deliveryByDistance: z.boolean(),
  deliveryPricePerKm: z.number(),
  deliveryBaseFee: z.number(),
  deliveryMinFee: z.number(),
  deliveryRoundTo: z.number(),
  deliveryRouteFactor: z.number(),
  deliveryMaxKm: z.number().nullable(),
  deliveryFreeFrom: z.number().nullable(),
});
export type DeliveryConfig = z.infer<typeof DeliveryConfigSchema>;

export const PAYMENT_METHOD_TYPES = ["CASH", "CARD", "NEQUI", "DAVIPLATA", "BREB", "TRANSFER", "OTHER"] as const;
export type PaymentMethodType = (typeof PAYMENT_METHOD_TYPES)[number];

export const MethodApiResponse = z.object({
  id: z.number(),
  name: z.string(),
  active: z.boolean(),
  businessId: z.number(),
  type: z.enum(PAYMENT_METHOD_TYPES).catch("OTHER").default("OTHER"),
  accountValue: z.string().nullable().optional(),
  holderName: z.string().nullable().optional(),
  bankName: z.string().nullable().optional(),
  accountType: z.string().nullable().optional(),
  instructions: z.string().nullable().optional(),
});

export const ThemeApiResponseSchema = z.object({
  id: z.number(),
  fontColor: z.string(),
  otherColors: z.string(),
  discountColor: z.string(),
  buttonBgColor: z.string(),
  buttonTextColor: z.string(),
  backgroundColor: z.string(),
  cardContrastColor: z.string(),
  // Carta estilo PDF (opcionales para no romper con un backend viejo)
  cartaEnabled: z.boolean().optional().default(false),
  defaultView: z.enum(["menu", "carta"]).catch("menu").optional().default("menu"),
  cartaStyle: z.string().optional().default("clasica"),
  cartaPhotos: z.boolean().optional().default(false),
  cartaColumns: z.number().int().optional().default(1),
  sectionStyle: z.enum(["simple", "franja", "portada"]).catch("simple").optional().default("simple"),
  businessId: z.number(),
});

export const CategoryAPIResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  position: z.number(),
  // Carta estilo PDF: nota de la sección y si se oculta en la carta
  note: z.string().nullable().optional(),
  hideInCarta: z.boolean().optional().default(false),
  image: z.string().nullable().optional(),
  businessId: z.number(),
  products: z.array(ProductAPIResponseSchema),
});

export const ModifierGroupsAPIResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  required: z.boolean(),
  maxSelections: z
    .number()
    .int()
    .nullable()
    .transform((val) => val ?? Infinity),
  selectionType: z.string(),
  modifiers: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      price: z.number().nullable(),
    })
  ),
});
export const ModifierAPIResponseSchema = z.object({
  id: z.coerce.number(),
  name: z.string(),
  price: z.number().nullable(),
  recipeItems: z.array(z.any()).optional(),
});

export const SocialMediaApiResponseSchema = z.object({
  id: z.number(),
  instagram: z.string().optional().nullable(),
  facebook: z.string().optional().nullable(),
  tiktok: z.string().optional().nullable(),
  whatsapp: z.string().optional().nullable(),
});

export const HoraryApiResponseSchema = z.object({
  id: z.number(),
  day: z.string(),
  openTime: z.string(),
  closeTime: z.string(),
  businessId: z.number(),
});

export const CategoriesAPIResponseSchema = z.array(CategoryAPIResponseSchema);
export const ProductsAPIResponseSchema = z.array(ProductAPIResponseSchema);
export const VariantsAPIResponseSchema = z.array(VariantApiResponseSchema);
export const MethodsApiResponse = z.array(MethodApiResponse);
export type MethodsApiResponseType = z.infer<typeof MethodsApiResponse>;
export const ModifierGroupsArrayAPIResponseSchema = z.array(
  ModifierGroupsAPIResponseSchema
);
export const HorariesApiResponseSchema = z.array(HoraryApiResponseSchema);

export const BranchsAPIResponseSchema = z.array(BranchAPIResponseSchema);
export const SocialMediaApiArrayResponseSchema = z.array(
  SocialMediaApiResponseSchema
);
export const AddonsArrayAPIResponseSchema = z.array(ModifierAPIResponseSchema);

export type User = z.infer<typeof UserSchema>;
export type Business = z.infer<typeof businessSchema>;
export type Category = z.infer<typeof CategoryAPIResponseSchema>;
export type Product = z.infer<typeof ProductAPIResponseSchema>;
export type ModifierGroup = z.infer<typeof ModifierGroupsAPIResponseSchema>;
export type Modifier = z.infer<typeof ModifierAPIResponseSchema>;
export type SocialMedia = z.infer<typeof SocialMediaApiResponseSchema>;
export type Branch = z.infer<typeof BranchAPIResponseSchema>;
export type Horary = z.infer<typeof HoraryApiResponseSchema>;
export type Profile = z.infer<typeof BusinessApiResponseSchema>;
export type Variant = z.infer<typeof VariantApiResponseSchema>;
export type VariantGroup = z.infer<typeof VariantGroupApiResponseSchema>;
export type Methods = z.infer<typeof MethodApiResponse>;
export type Theme = z.infer<typeof ThemeApiResponseSchema>;
export type Ingredient = z.infer<typeof IngredientSchema>;
export type RecipeItem = z.infer<typeof RecipeItemSchema>;
export type Order = z.infer<typeof OrderSchema>;
export type OrderItem = z.infer<typeof OrderItemSchema>;
export type OrderItemModifier = z.infer<typeof OrderItemModifierSchema>;
export type OrderStockMovement = z.infer<typeof OrderStockMovementSchema>;
export type IngredientMovement = z.infer<typeof IngredientMovementSchema>;
export type IngredientUnit = z.infer<typeof IngredientUnitEnum>;

// types.ts o donde prefieras
export type RegisterFormFields = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  subscriptionType: string;
  phone: string;
  country: string;
};

export type ActionStateType = {
  errors: string[];
  success?: string;
  data: Partial<RegisterFormFields>;
};
