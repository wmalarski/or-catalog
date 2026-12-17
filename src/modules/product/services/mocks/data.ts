export type MockProductReview = {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail: string;
};

export type MockProduct = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  brand?: string;
  sku: string;
  weight: number;
  dimensions: { width: number; height: number; depth: number };
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  reviews: MockProductReview[];
  returnPolicy: string;
  minimumOrderQuantity: number;
  meta: { createdAt: string; updatedAt: string; barcode: string; qrCode: string };
  thumbnail: string;
  images: string[];
};

type ProductSeed = {
  title: string;
  category: string;
  price: number;
  brand: string;
};

const productSeeds: ProductSeed[] = [
  { title: "Essence Mascara Lash Princess", category: "beauty", price: 9.99, brand: "Essence" },
  { title: "Eyeshadow Palette with Mirror", category: "beauty", price: 19.99, brand: "Glamour" },
  { title: "Powder Canister", category: "beauty", price: 14.99, brand: "Glow" },
  { title: "Chanel Coco Noir Eau De", category: "fragrances", price: 129.99, brand: "Chanel" },
  {
    title: "Dolce Shine Eau de",
    category: "fragrances",
    price: 69.99,
    brand: "Dolce & Gabbana",
  },
  { title: "Gucci Bloom Eau de", category: "fragrances", price: 79.99, brand: "Gucci" },
  {
    title: "Annibale Colombo Sofa",
    category: "furniture",
    price: 2499.99,
    brand: "Annibale Colombo",
  },
  {
    title: "Bedside Table African Cherry",
    category: "furniture",
    price: 299.99,
    brand: "Furniture Co.",
  },
  {
    title: "Knives Set Stainless Steel",
    category: "furniture",
    price: 49.99,
    brand: "Master Chef",
  },
  { title: "Fresh Red Apples", category: "groceries", price: 3.99, brand: "Fresh Farms" },
  { title: "Premium Beef Steak", category: "groceries", price: 12.99, brand: "Prime Cuts" },
  { title: "Golden Cooking Oil", category: "groceries", price: 5.99, brand: "Golden Harvest" },
  {
    title: "Eco Bamboo Spatula",
    category: "kitchen-accessories",
    price: 7.99,
    brand: "Eco Kitchen",
  },
  { title: "Hand Blender Pro", category: "kitchen-accessories", price: 24.99, brand: "BlendCo" },
  {
    title: "Glass Coffee Maker",
    category: "kitchen-accessories",
    price: 39.99,
    brand: "BrewMaster",
  },
  { title: "Apple MacBook Pro 14 Inch", category: "laptops", price: 1999.99, brand: "Apple" },
  { title: "Asus Zenbook 14", category: "laptops", price: 899.99, brand: "Asus" },
  { title: "Lenovo Yoga 360", category: "laptops", price: 749.99, brand: "Lenovo" },
  { title: "iPhone 15 Pro", category: "smartphones", price: 999.99, brand: "Apple" },
  { title: "Samsung Galaxy S24", category: "smartphones", price: 849.99, brand: "Samsung" },
  { title: "Google Pixel 8", category: "smartphones", price: 699.99, brand: "Google" },
  { title: "Prada Women Bag", category: "womens-bags", price: 599.99, brand: "Prada" },
  { title: "Coach Hobo Bag", category: "womens-bags", price: 299.99, brand: "Coach" },
  {
    title: "Michael Kors Jet Set Tote",
    category: "womens-bags",
    price: 349.99,
    brand: "Michael Kors",
  },
];

const reviewers = [
  { name: "Mila Kovac", email: "mila.kovac@example.com" },
  { name: "Noah Williams", email: "noah.williams@example.com" },
  { name: "Ava Thompson", email: "ava.thompson@example.com" },
  { name: "Liam Chen", email: "liam.chen@example.com" },
];

const reviewComments = [
  "Very satisfied with this product.",
  "Great value for the price.",
  "Exactly as described and shipped quickly.",
  "Would buy again.",
];

const round = (value: number) => Math.round(value * 100) / 100;
const pad = (value: number) => String(value).padStart(3, "0");

const productImage = (id: number, size: number, index = 0) =>
  `https://picsum.photos/seed/or-catalog-${id}-${index}/${size}/${size}`;

const createProduct = (seed: ProductSeed, index: number, id: number): MockProduct => {
  const stock = (index + 1) % 7 === 0 ? 0 : 12 + ((index * 11) % 80);
  const rating = round(3.5 + ((index * 7) % 15) / 10);
  const createdAt = new Date(Date.UTC(2024, 0, 1 + index, 9)).toISOString();
  const updatedAt = new Date(Date.UTC(2024, 5, 1 + index, 12)).toISOString();

  return {
    id,
    title: seed.title,
    description: `A mocked product description for ${seed.title} from the ${seed.category.replaceAll("-", " ")} category.`,
    category: seed.category,
    price: seed.price,
    discountPercentage: round(((index * 13) % 20) + 1.5),
    rating,
    stock,
    tags: [seed.category, ...seed.title.toLowerCase().split(" ").slice(0, 2)],
    brand: seed.brand,
    sku: `MOCK-${seed.category.slice(0, 3).toUpperCase()}-${pad(id)}`,
    weight: round(0.5 + ((index * 17) % 50) / 10),
    dimensions: {
      width: round(8 + ((index * 3) % 20) / 2),
      height: round(6 + ((index * 5) % 18) / 2),
      depth: round(2 + ((index * 7) % 12) / 2),
    },
    warrantyInformation: index % 2 === 0 ? "1 month warranty" : "6 months warranty",
    shippingInformation: index % 3 === 0 ? "Ships overnight" : "Ships in 2-3 business days",
    availabilityStatus: stock === 0 ? "Out of Stock" : stock < 10 ? "Low Stock" : "In Stock",
    reviews: [0, 1].map((reviewIndex) => {
      const reviewer = reviewers[(index + reviewIndex) % reviewers.length]!;
      return {
        rating: Math.max(1, Math.round(rating) - reviewIndex),
        comment: reviewComments[(index + reviewIndex) % reviewComments.length]!,
        date: new Date(Date.UTC(2024, 6, 1 + index + reviewIndex, 10)).toISOString(),
        reviewerName: reviewer.name,
        reviewerEmail: reviewer.email,
      };
    }),
    returnPolicy: "30 days return policy",
    minimumOrderQuantity: 1 + (index % 3),
    meta: {
      createdAt,
      updatedAt,
      barcode: String(1000000000000 + id),
      qrCode: `https://dummyjson.com/qr/${id}`,
    },
    thumbnail: productImage(id, 300),
    images: [productImage(id, 600, 1), productImage(id, 800, 2), productImage(id, 600, 3)],
  };
};

const createSeedProducts = () =>
  productSeeds.map((seed, index) => createProduct(seed, index, index + 1));

let products = createSeedProducts();

export const listMockProducts = (): MockProduct[] => products;

export const findMockProduct = (id: number): MockProduct | undefined =>
  products.find((product) => product.id === id);

/** @public */
export const resetMockProducts = (): void => {
  products = createSeedProducts();
};

export type NewMockProduct = Partial<Omit<MockProduct, "id">> & {
  title: string;
};

export const addMockProduct = (input: NewMockProduct): MockProduct => {
  const nextId = products.reduce((maxId, product) => Math.max(maxId, product.id), 0) + 1;
  const now = new Date().toISOString();
  const category = input.category ?? "miscellaneous";
  const images = input.images ?? [productImage(nextId, 600, 1), productImage(nextId, 800, 2)];
  const thumbnail = input.thumbnail ?? images[0] ?? productImage(nextId, 300);

  const product: MockProduct = {
    id: nextId,
    title: input.title,
    description: input.description ?? "",
    category,
    price: input.price ?? 0,
    discountPercentage: input.discountPercentage ?? 0,
    rating: input.rating ?? 0,
    stock: input.stock ?? 10,
    tags: input.tags ?? [category],
    brand: input.brand,
    sku: input.sku ?? `MOCK-${category.slice(0, 3).toUpperCase()}-${pad(nextId)}`,
    weight: input.weight ?? 1,
    dimensions: input.dimensions ?? { width: 10, height: 10, depth: 10 },
    warrantyInformation: input.warrantyInformation ?? "1 month warranty",
    shippingInformation: input.shippingInformation ?? "Ships in 2-3 business days",
    availabilityStatus: input.availabilityStatus ?? "In Stock",
    reviews: input.reviews ?? [],
    returnPolicy: input.returnPolicy ?? "30 days return policy",
    minimumOrderQuantity: input.minimumOrderQuantity ?? 1,
    meta: {
      createdAt: input.meta?.createdAt ?? now,
      updatedAt: now,
      barcode: input.meta?.barcode ?? String(1000000000000 + nextId),
      qrCode: input.meta?.qrCode ?? `https://dummyjson.com/qr/${nextId}`,
    },
    thumbnail,
    images,
  };

  products = [...products, product];
  return product;
};

export const updateMockProduct = (
  id: number,
  input: Partial<Omit<MockProduct, "id">>,
): MockProduct | undefined => {
  const existing = findMockProduct(id);
  if (!existing) return undefined;

  const updated: MockProduct = {
    ...existing,
    ...input,
    id,
    meta: {
      ...existing.meta,
      ...input.meta,
      updatedAt: new Date().toISOString(),
    },
  };

  products = products.map((product) => (product.id === id ? updated : product));
  return updated;
};

export const deleteMockProduct = (id: number): MockProduct | undefined => {
  const existing = findMockProduct(id);
  if (!existing) return undefined;

  products = products.filter((product) => product.id !== id);
  return existing;
};
