import Fuse from "fuse.js";

export interface SearchableProduct {
  id: string;
  name: string;
  variety: string;
  description: string;
  category: string;
  certifications: string[];
  pricePerUnit: number;
  unit: string;
  stockQty: number;
  gstRate: number;
  isFeatured: boolean;
  minOrderQty: number;
  createdAt: Date;
}

export function searchProducts(products: SearchableProduct[], query: string) {
  if (!query.trim()) return products;

  const fuse = new Fuse(products, {
    keys: [
      { name: "name", weight: 0.4 },
      { name: "variety", weight: 0.3 },
      { name: "category", weight: 0.2 },
      { name: "description", weight: 0.1 },
      { name: "certifications", weight: 0.1 }
    ],
    threshold: 0.4,
    includeScore: true,
    minMatchCharLength: 2
  });

  return fuse.search(query).map((result) => result.item);
}
