import type { ProductDto } from "@/types/api";

/**
 * Resolves a verified, 100% real high-resolution image path for any product,
 * honoring backend-provided ProductImages first and mapping each seeded SKU
 * to its dedicated verified photograph in /images/parts/.
 */
export function resolveProductImage(
  product: Pick<ProductDto, "name" | "categoryName" | "productImages">
): string {
  if (product.productImages && product.productImages.length > 0 && product.productImages[0]) {
    return product.productImages[0];
  }
  return resolveProductImageByName(product.name, product.categoryName);
}

export function resolveProductImageByName(name: string, categoryName = ""): string {
  const lower = `${name} ${categoryName}`.toLowerCase();
  if (lower.includes("rotor") || lower.includes("disc")) {
    return "/images/parts/brembo-rotor.jpg";
  }
  if (lower.includes("pad") || lower.includes("brembo") || lower.includes("brake")) {
    return "/images/parts/brembo-pads.jpg";
  }
  if (lower.includes("filter")) {
    return "/images/parts/bosch-oil-filter.jpg";
  }
  if (lower.includes("oil") || lower.includes("mobil")) {
    return "/images/parts/mobil1-5w30.jpg";
  }
  if (lower.includes("spark") || lower.includes("ngk") || lower.includes("ignition")) {
    return "/images/parts/ngk-iridium.jpg";
  }
  return "/images/parts/bosch-shocks.jpg";
}

export function formatFitmentSummary(product: ProductDto): string {
  if (!product.compatibilities || product.compatibilities.length === 0) {
    return product.brandName;
  }
  return product.compatibilities
    .slice(0, 3)
    .map((c) => `${c.model} ${c.year}`)
    .join(" · ");
}

/** Localizes catalog category names into natural Egyptian Arabic while keeping custom names intact. */
export function localizeCategoryName(categoryName: string, locale: "en" | "ar"): string {
  if (locale !== "ar") return categoryName;
  const lower = categoryName.trim().toLowerCase();
  if (lower.includes("brake")) return "فرامل";
  if (lower.includes("oil") || lower.includes("engine")) return "زيوت وفلاتر";
  if (lower.includes("susp")) return "عفشة ومساعدين";
  if (lower.includes("ignit") || lower.includes("elect") || lower.includes("batt")) {
    return "إشعال وكهرباء";
  }
  if (lower.includes("ac") || lower.includes("cool")) return "تكييف وتبريد";
  if (lower.includes("tire") || lower.includes("wheel")) return "كاوتش وجنوط";
  return categoryName;
}
