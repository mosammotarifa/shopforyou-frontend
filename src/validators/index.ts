import { z } from "zod";
import { validateBangladeshPhone } from "@/lib/validation";

export const bangladeshPhoneSchema = z
  .string()
  .trim()
  .superRefine((val, ctx) => {
    const check = validateBangladeshPhone(val);
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: check.error || "Invalid Bangladesh phone number.",
      });
    }
  });

export const optionalBangladeshPhoneSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .superRefine((val, ctx) => {
    if (!val) return;
    const check = validateBangladeshPhone(val);
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: check.error || "Invalid Bangladesh phone number.",
      });
    }
  });

export const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
    message: "Please enter a valid http:// or https:// URL.",
  });

export const signInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters."),
  role: z.enum(["customer", "seller"]),
});

export type SignUpFormValues = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters."),
  phone: optionalBangladeshPhoneSchema,
  image: optionalUrlSchema,
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const addressSchema = z.object({
  label: z.enum(["home", "office", "other"], {
    message: "Please select home, office, or other.",
  }),
  fullName: z.string().trim().min(2, "Full name is required."),
  phone: bangladeshPhoneSchema,
  division: z.string().trim().min(2, "Division is required."),
  district: z.string().trim().min(2, "District is required."),
  area: z.string().trim().min(2, "Area / Thana is required."),
  streetAddress: z.string().trim().min(3, "Street address is required."),
  postalCode: z.string().trim().optional().or(z.literal("")),
  isDefault: z.boolean(),
});

export type AddressFormValues = z.infer<typeof addressSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name must be at least 2 characters."),
  slug: z.string().trim().optional().or(z.literal("")),
  description: z.string().trim().optional().or(z.literal("")),
  image: optionalUrlSchema,
  isActive: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

export const storeSchema = z.object({
  name: z.string().trim().min(2, "Store name must be at least 2 characters."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid store contact email address."),
  phone: bangladeshPhoneSchema,
  description: z
    .string()
    .trim()
    .min(10, "Store description must be at least 10 characters."),
  logo: optionalUrlSchema,
  banner: optionalUrlSchema,
  categoryId: z.string().trim().optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
});

export type StoreFormValues = z.infer<typeof storeSchema>;

export const createProductSchema = z.object({
  name: z.string().trim().min(2, "Product name is required."),
  categoryId: z.string().trim().min(1, "Please select a category."),
  brand: z.string().trim().optional().or(z.literal("")),
  imageUrl: optionalUrlSchema,
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters."),
  sku: z.string().trim().min(2, "SKU is required."),
  price: z.coerce.number().positive("Price must be greater than 0."),
  discountPrice: z
    .union([z.coerce.number().positive("Discount must be greater than 0."), z.literal("")])
    .optional(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative."),
  submitNow: z.boolean(),
});

export type CreateProductFormValues = z.infer<typeof createProductSchema>;

export const updateProductSchema = z.object({
  name: z.string().trim().min(2, "Product name is required."),
  categoryId: z.string().trim().min(1, "Please select a category."),
  brand: z.string().trim().optional().or(z.literal("")),
  imageUrl: optionalUrlSchema,
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters."),
});

export type UpdateProductFormValues = z.infer<typeof updateProductSchema>;

const variantBaseFields = {
  price: z
    .string()
    .trim()
    .min(1, "Price is required.")
    .refine(
      (v) => Number.isFinite(Number(v)) && Number(v) > 0,
      "Price must be greater than 0.",
    ),
  discountPrice: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine(
      (v) => !v || (Number.isFinite(Number(v)) && Number(v) > 0),
      "Discount price must be greater than 0.",
    ),
  stock: z
    .string()
    .trim()
    .min(1, "Stock is required.")
    .refine((v) => /^\d+$/.test(v), "Stock must be a non-negative integer."),
};

function validateDiscountBelowPrice(
  values: { price: string; discountPrice?: string },
  ctx: z.RefinementCtx,
) {
  if (!values.discountPrice) return;
  const price = Number(values.price);
  const discount = Number(values.discountPrice);
  if (Number.isFinite(price) && Number.isFinite(discount) && discount >= price) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["discountPrice"],
      message: "Discount price must be less than regular price.",
    });
  }
}

export const updateVariantSchema = z
  .object({
    ...variantBaseFields,
    isActive: z.boolean(),
  })
  .superRefine(validateDiscountBelowPrice);

export type UpdateVariantFormValues = z.infer<typeof updateVariantSchema>;

export const createVariantSchema = z
  .object({
    sku: z.string().trim().min(2, "SKU must be at least 2 characters."),
    ...variantBaseFields,
  })
  .superRefine(validateDiscountBelowPrice);

export type CreateVariantFormValues = z.infer<typeof createVariantSchema>;

export const couponSchema = z.object({
  code: z.string().trim().min(3, "Coupon code must be at least 3 characters."),
  type: z.enum(["percentage", "fixed"]),
  discountValue: z.coerce.number().positive("Discount value must be greater than 0."),
  description: z.string().trim().min(3, "Description is required."),
  minOrderAmount: z.coerce.number().min(0).optional(),
  expiresAt: z.string().min(1, "Expiration date is required."),
});

export type CouponFormValues = z.infer<typeof couponSchema>;

export const reviewSchema = z.object({
  orderId: z.string().trim().min(1, "Please select a paid order to review."),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2, "Please enter a short review title."),
  comment: z.string().trim().min(3, "Please enter a brief review comment."),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;
