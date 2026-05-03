export type ProductCategory = "Travel" | "Fashion" | "Tech" | "Home" | "Beauty" | "Outdoors";
export type ProductSort = "price" | "popularity";

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  wasPrice?: number;
  popularity: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  badge?: string;
};

export type ProductQueryVariables = {
  search: string;
  category: "all" | ProductCategory;
  sort: ProductSort;
  page: number;
  pageSize: number;
  simulateError?: boolean;
  delayMs?: number;
};

export type ProductQueryResult = {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
};

export const productCategories: ProductCategory[] = ["Travel", "Fashion", "Tech", "Home", "Beauty", "Outdoors"];

export const mockProducts: Product[] = [
  { id: "p-1", name: "Carry-On Compression Packing Cubes", category: "Travel", price: 34, wasPrice: 48, popularity: 92, rating: 4.7, reviewCount: 418, imageUrl: "https://images.unsplash.com/photo-1553531384-cc64ac80f931?auto=format&fit=crop&w=640&q=80", badge: "Deal" },
  { id: "p-2", name: "Merino Travel Hoodie", category: "Fashion", price: 86, wasPrice: 110, popularity: 89, rating: 4.6, reviewCount: 281, imageUrl: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=640&q=80", badge: "Popular" },
  { id: "p-3", name: "USB-C GaN Charger Trio", category: "Tech", price: 59, popularity: 95, rating: 4.8, reviewCount: 692, imageUrl: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=640&q=80" },
  { id: "p-4", name: "Compact Espresso Starter Kit", category: "Home", price: 128, wasPrice: 160, popularity: 77, rating: 4.5, reviewCount: 143, imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=640&q=80" },
  { id: "p-5", name: "Daily Mineral Sunscreen Set", category: "Beauty", price: 42, popularity: 84, rating: 4.4, reviewCount: 236, imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=640&q=80" },
  { id: "p-6", name: "Packable Rain Shell", category: "Outdoors", price: 74, wasPrice: 99, popularity: 81, rating: 4.5, reviewCount: 188, imageUrl: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?auto=format&fit=crop&w=640&q=80" },
  { id: "p-7", name: "Noise-Canceling Work Pods", category: "Tech", price: 149, popularity: 97, rating: 4.7, reviewCount: 821, imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=640&q=80", badge: "Top Rated" },
  { id: "p-8", name: "Weekend Canvas Tote", category: "Fashion", price: 52, popularity: 73, rating: 4.3, reviewCount: 129, imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=640&q=80" },
  { id: "p-9", name: "Hotel-Weight Waffle Robe", category: "Home", price: 68, wasPrice: 85, popularity: 70, rating: 4.6, reviewCount: 204, imageUrl: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=640&q=80" },
  { id: "p-10", name: "Refillable Serum Discovery Kit", category: "Beauty", price: 58, popularity: 79, rating: 4.2, reviewCount: 91, imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=640&q=80" },
  { id: "p-11", name: "Ultralight Daypack 18L", category: "Outdoors", price: 64, wasPrice: 78, popularity: 86, rating: 4.6, reviewCount: 317, imageUrl: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=640&q=80" },
  { id: "p-12", name: "Cable Organizer Travel Roll", category: "Travel", price: 24, popularity: 76, rating: 4.4, reviewCount: 157, imageUrl: "https://images.unsplash.com/photo-1520004434532-668416a08753?auto=format&fit=crop&w=640&q=80" },
  { id: "p-13", name: "Smart Luggage Tracker Card", category: "Tech", price: 39, popularity: 90, rating: 4.5, reviewCount: 504, imageUrl: "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=640&q=80" },
  { id: "p-14", name: "Recycled Knit Beanie", category: "Fashion", price: 29, wasPrice: 36, popularity: 61, rating: 4.1, reviewCount: 74, imageUrl: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=640&q=80" },
  { id: "p-15", name: "Ceramic Meal Prep Bowls", category: "Home", price: 46, popularity: 69, rating: 4.5, reviewCount: 166, imageUrl: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=640&q=80" },
  { id: "p-16", name: "Barrier Repair Night Cream", category: "Beauty", price: 36, popularity: 75, rating: 4.3, reviewCount: 122, imageUrl: "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?auto=format&fit=crop&w=640&q=80" },
  { id: "p-17", name: "Insulated Trail Bottle", category: "Outdoors", price: 31, wasPrice: 44, popularity: 88, rating: 4.8, reviewCount: 459, imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=640&q=80" },
  { id: "p-18", name: "RFID Passport Wallet", category: "Travel", price: 27, popularity: 83, rating: 4.4, reviewCount: 279, imageUrl: "https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?auto=format&fit=crop&w=640&q=80" },
  { id: "p-19", name: "Portable Monitor 15 Inch", category: "Tech", price: 189, wasPrice: 229, popularity: 82, rating: 4.5, reviewCount: 213, imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=640&q=80" },
  { id: "p-20", name: "Linen Oversized Shirt", category: "Fashion", price: 72, popularity: 67, rating: 4.2, reviewCount: 98, imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=640&q=80" },
  { id: "p-21", name: "Dimmable Desk Lamp", category: "Home", price: 54, wasPrice: 72, popularity: 80, rating: 4.6, reviewCount: 341, imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=640&q=80" },
  { id: "p-22", name: "Tinted Lip Balm Trio", category: "Beauty", price: 25, popularity: 78, rating: 4.4, reviewCount: 184, imageUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=640&q=80" },
  { id: "p-23", name: "Folding Camp Chair", category: "Outdoors", price: 57, popularity: 74, rating: 4.3, reviewCount: 149, imageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=640&q=80" },
  { id: "p-24", name: "Wrinkle-Release Travel Spray", category: "Travel", price: 18, popularity: 72, rating: 4.1, reviewCount: 83, imageUrl: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=640&q=80" },
];

const defaultVariables: ProductQueryVariables = {
  search: "",
  category: "all",
  sort: "popularity",
  page: 1,
  pageSize: 8,
};

export function queryProducts(variables: Partial<ProductQueryVariables> = {}): ProductQueryResult {
  const resolved = { ...defaultVariables, ...variables };
  const search = resolved.search.trim().toLowerCase();
  const filtered = mockProducts.filter((product) => {
    const matchesSearch = search.length === 0 || product.name.toLowerCase().includes(search);
    const matchesCategory = resolved.category === "all" || product.category === resolved.category;
    return matchesSearch && matchesCategory;
  });
  const sorted = [...filtered].sort((a, b) =>
    resolved.sort === "price" ? a.price - b.price : b.popularity - a.popularity,
  );
  const totalPages = Math.max(1, Math.ceil(sorted.length / resolved.pageSize));
  const page = Math.min(Math.max(1, resolved.page), totalPages);
  const start = (page - 1) * resolved.pageSize;
  const items = sorted.slice(start, start + resolved.pageSize);

  return {
    items,
    total: sorted.length,
    page,
    pageSize: resolved.pageSize,
    totalPages,
    pageInfo: {
      hasNextPage: page < totalPages,
      endCursor: items.at(-1)?.id ?? null,
    },
  };
}

export async function fetchProducts(variables: Partial<ProductQueryVariables> = {}): Promise<ProductQueryResult> {
  const delayMs = variables.delayMs ?? 180;
  await new Promise((resolve) => window.setTimeout(resolve, delayMs));
  if (variables.simulateError || variables.search?.trim().toLowerCase() === "network-error") {
    throw new Error("Mock GraphQL network error while loading products");
  }
  return queryProducts(variables);
}

export const PRODUCTS_QUERY = `
  query Products($search: String, $category: String, $sort: ProductSort, $page: Int, $pageSize: Int) {
    products(search: $search, category: $category, sort: $sort, page: $page, pageSize: $pageSize) {
      items { id name category price wasPrice popularity rating reviewCount imageUrl badge }
      total
      page
      totalPages
    }
  }
`;
