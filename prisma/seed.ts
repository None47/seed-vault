import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const products = [
  {
    name: "HYV Wheat WH-147",
    description: "High-yielding variety wheat developed for irrigated conditions. Resistant to yellow rust and leaf rust. Suitable for North India plains.",
    category: "Cereals & Millets",
    variety: "WH-147",
    hsnCode: "1001",
    gstRate: 5,
    mrp: 3200,
    pricePerUnit: 2840,
    unit: "Quintal",
    minOrderQty: 10,
    stockQty: 4500,
    lowStockAlert: 200,
    certifications: ["ISC Certified", "Non-GMO"],
    isFeatured: true,
    isActive: true,
    bulkPricing: [
      { minQty: 10, maxQty: 49, price: 2840 },
      { minQty: 50, maxQty: 199, price: 2750 },
      { minQty: 200, maxQty: 9999, price: 2650 }
    ]
  },
  {
    name: "Hybrid Maize DKC-9144",
    description: "Single cross hybrid maize with high yield potential. Drought tolerant, suitable for Kharif season across Karnataka, Maharashtra, AP.",
    category: "Cereals & Millets",
    variety: "DKC-9144",
    hsnCode: "1005",
    gstRate: 5,
    mrp: 1800,
    pricePerUnit: 1620,
    unit: "kg",
    minOrderQty: 50,
    stockQty: 80,
    lowStockAlert: 100,
    certifications: ["ISC Certified", "Hybrid"],
    isFeatured: true,
    isActive: true,
    bulkPricing: [
      { minQty: 50, maxQty: 249, price: 1620 },
      { minQty: 250, maxQty: 999, price: 1550 },
      { minQty: 1000, maxQty: 9999, price: 1480 }
    ]
  },
  {
    name: "Soybean JS-335",
    description: "Improved soybean variety with determinate growth habit. Matures in 95-100 days. Suitable for rainfed conditions in Madhya Pradesh.",
    category: "Oilseeds",
    variety: "JS-335",
    hsnCode: "1201",
    gstRate: 5,
    mrp: 1100,
    pricePerUnit: 980,
    unit: "kg",
    minOrderQty: 100,
    stockQty: 2800,
    lowStockAlert: 300,
    certifications: ["ISC Certified", "Non-GMO"],
    isFeatured: true,
    isActive: true,
    bulkPricing: [
      { minQty: 100, maxQty: 499, price: 980 },
      { minQty: 500, maxQty: 1999, price: 940 },
      { minQty: 2000, maxQty: 9999, price: 900 }
    ]
  },
  {
    name: "Sunflower KBSH-44",
    description: "High-oleic hybrid sunflower with resistance to sunflower downy mildew. Popular in Karnataka, AP, and Rajasthan for its high oil content.",
    category: "Oilseeds",
    variety: "KBSH-44",
    hsnCode: "1206",
    gstRate: 5,
    mrp: 3500,
    pricePerUnit: 3100,
    unit: "kg",
    minOrderQty: 20,
    stockQty: 1200,
    lowStockAlert: 100,
    certifications: ["ISC Certified", "Hybrid"],
    isFeatured: true,
    isActive: true,
    bulkPricing: [
      { minQty: 20, maxQty: 99, price: 3100 },
      { minQty: 100, maxQty: 499, price: 2950 },
      { minQty: 500, maxQty: 9999, price: 2800 }
    ]
  },
  {
    name: "Cotton MCU-5",
    description: "Medium-staple cotton variety. Suited for rainfed conditions. High ginning percentage and good fibre quality. Widely grown in Tamil Nadu.",
    category: "Cash Crops",
    variety: "MCU-5",
    hsnCode: "5201",
    gstRate: 5,
    mrp: 950,
    pricePerUnit: 850,
    unit: "kg",
    minOrderQty: 50,
    stockQty: 3200,
    lowStockAlert: 200,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 50, maxQty: 199, price: 850 },
      { minQty: 200, maxQty: 999, price: 810 },
      { minQty: 1000, maxQty: 9999, price: 775 }
    ]
  },
  {
    name: "Mustard Pusa Bold",
    description: "Bold-seeded mustard variety with high oil content (42-43%). Suitable for Rabi season. Matures in 125-135 days. Popular in Rajasthan and Haryana.",
    category: "Oilseeds",
    variety: "Pusa Bold",
    hsnCode: "1205",
    gstRate: 5,
    mrp: 260,
    pricePerUnit: 220,
    unit: "kg",
    minOrderQty: 100,
    stockQty: 5000,
    lowStockAlert: 400,
    certifications: ["ISC Certified", "Non-GMO"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 100, maxQty: 499, price: 220 },
      { minQty: 500, maxQty: 1999, price: 205 },
      { minQty: 2000, maxQty: 9999, price: 190 }
    ]
  },
  {
    name: "Paddy IR-64",
    description: "Semi-dwarf indica variety with high-yielding potential in irrigated lowland conditions. Widely cultivated in West Bengal, Odisha, Bihar.",
    category: "Cereals & Millets",
    variety: "IR-64",
    hsnCode: "1006",
    gstRate: 5,
    mrp: 420,
    pricePerUnit: 350,
    unit: "kg",
    minOrderQty: 100,
    stockQty: 6000,
    lowStockAlert: 500,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 100, maxQty: 499, price: 350 },
      { minQty: 500, maxQty: 1999, price: 330 },
      { minQty: 2000, maxQty: 9999, price: 310 }
    ]
  },
  {
    name: "Tomato Arka Rakshak",
    description: "Triple disease resistant hybrid tomato. Resistant to ToLCV, TYLCV, and bacterial wilt. Determinate, suitable for fresh market and processing.",
    category: "Vegetables",
    variety: "Arka Rakshak",
    hsnCode: "0702",
    gstRate: 5,
    mrp: 5200,
    pricePerUnit: 4500,
    unit: "kg",
    minOrderQty: 5,
    stockQty: 45,
    lowStockAlert: 10,
    certifications: ["ISC Certified", "Hybrid"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 5, maxQty: 24, price: 4500 },
      { minQty: 25, maxQty: 99, price: 4200 },
      { minQty: 100, maxQty: 9999, price: 3800 }
    ]
  },
  {
    name: "Chilli Byadagi",
    description: "Premium Byadagi type chilli with high colour value (ASTA 200+). Grown exclusively in Dharwad/Haveri region of Karnataka. High demand in export markets.",
    category: "Vegetables",
    variety: "Byadagi",
    hsnCode: "0904",
    gstRate: 5,
    mrp: 7200,
    pricePerUnit: 6200,
    unit: "kg",
    minOrderQty: 5,
    stockQty: 180,
    lowStockAlert: 20,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 5, maxQty: 24, price: 6200 },
      { minQty: 25, maxQty: 99, price: 5800 },
      { minQty: 100, maxQty: 9999, price: 5400 }
    ]
  },
  {
    name: "Onion Nasik Red",
    description: "Popular Nasik Red onion variety with pungent taste, deep red colour and good shelf life. 110-130 days to maturity. Premium export quality.",
    category: "Vegetables",
    variety: "Nasik Red",
    hsnCode: "0703",
    gstRate: 5,
    mrp: 220,
    pricePerUnit: 180,
    unit: "kg",
    minOrderQty: 50,
    stockQty: 0,
    lowStockAlert: 200,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 50, maxQty: 499, price: 180 },
      { minQty: 500, maxQty: 1999, price: 165 },
      { minQty: 2000, maxQty: 9999, price: 150 }
    ]
  },
  {
    name: "Groundnut TAG-24",
    description: "Improved groundnut variety with Spanish type growth habit. Suitable for light soils. Good quality oil (48-50%). Popular in Gujarat and Rajasthan.",
    category: "Oilseeds",
    variety: "TAG-24",
    hsnCode: "1202",
    gstRate: 5,
    mrp: 680,
    pricePerUnit: 580,
    unit: "kg",
    minOrderQty: 100,
    stockQty: 2200,
    lowStockAlert: 300,
    certifications: ["ISC Certified", "Non-GMO"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 100, maxQty: 499, price: 580 },
      { minQty: 500, maxQty: 1999, price: 550 },
      { minQty: 2000, maxQty: 9999, price: 520 }
    ]
  },
  {
    name: "Chickpea JG-62",
    description: "Desi type chickpea variety suitable for central and peninsular India. Matures in 105-110 days. Good resistance to Fusarium wilt.",
    category: "Pulses & Legumes",
    variety: "JG-62",
    hsnCode: "0713",
    gstRate: 5,
    mrp: 500,
    pricePerUnit: 420,
    unit: "kg",
    minOrderQty: 100,
    stockQty: 3800,
    lowStockAlert: 400,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 100, maxQty: 499, price: 420 },
      { minQty: 500, maxQty: 1999, price: 395 },
      { minQty: 2000, maxQty: 9999, price: 370 }
    ]
  },
  {
    name: "Pigeon Pea ICPH-2671",
    description: "Hybrid pigeon pea with very high yield. First commercial hybrid of pigeon pea. Duration 135-140 days. Suitable for Maharashtra, Karnataka, AP.",
    category: "Pulses & Legumes",
    variety: "ICPH-2671",
    hsnCode: "0713",
    gstRate: 5,
    mrp: 460,
    pricePerUnit: 380,
    unit: "kg",
    minOrderQty: 100,
    stockQty: 1600,
    lowStockAlert: 200,
    certifications: ["ISC Certified", "Hybrid"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 100, maxQty: 499, price: 380 },
      { minQty: 500, maxQty: 1999, price: 360 },
      { minQty: 2000, maxQty: 9999, price: 340 }
    ]
  },
  {
    name: "Lentil L-4076",
    description: "Improved lentil variety with early maturity (110-115 days). Tolerant to cold and suitable for late-sown conditions. Popular in Punjab and UP.",
    category: "Pulses & Legumes",
    variety: "L-4076",
    hsnCode: "0713",
    gstRate: 5,
    mrp: 800,
    pricePerUnit: 680,
    unit: "kg",
    minOrderQty: 50,
    stockQty: 900,
    lowStockAlert: 100,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 50, maxQty: 249, price: 680 },
      { minQty: 250, maxQty: 999, price: 640 },
      { minQty: 1000, maxQty: 9999, price: 600 }
    ]
  },
  {
    name: "Green Gram SML-668",
    description: "Improved mung bean variety with synchronous maturity. Suitable for spring/summer season. Resistant to MYMV (yellow mosaic virus). 60-65 day maturity.",
    category: "Pulses & Legumes",
    variety: "SML-668",
    hsnCode: "0713",
    gstRate: 5,
    mrp: 420,
    pricePerUnit: 340,
    unit: "kg",
    minOrderQty: 100,
    stockQty: 2500,
    lowStockAlert: 300,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 100, maxQty: 499, price: 340 },
      { minQty: 500, maxQty: 1999, price: 315 },
      { minQty: 2000, maxQty: 9999, price: 290 }
    ]
  },
  {
    name: "Black Gram TU-94-2",
    description: "Improved black gram variety adapted to summer cultivation. Resistant to MYMV. 70-75 day maturity. High seed yield potential in Andhra Pradesh.",
    category: "Pulses & Legumes",
    variety: "TU-94-2",
    hsnCode: "0713",
    gstRate: 5,
    mrp: 380,
    pricePerUnit: 310,
    unit: "kg",
    minOrderQty: 100,
    stockQty: 1900,
    lowStockAlert: 200,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 100, maxQty: 499, price: 310 },
      { minQty: 500, maxQty: 1999, price: 290 },
      { minQty: 2000, maxQty: 9999, price: 270 }
    ]
  },
  {
    name: "Sugarcane CoJ-83",
    description: "Early maturing sugarcane variety with high sucrose content (18-19%). Tolerant to red rot disease. Excellent ratoon crop performance across North India.",
    category: "Cash Crops",
    variety: "CoJ-83",
    hsnCode: "1212",
    gstRate: 5,
    mrp: 5000,
    pricePerUnit: 4200,
    unit: "Tonne",
    minOrderQty: 1,
    stockQty: 500,
    lowStockAlert: 50,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 1, maxQty: 9, price: 4200 },
      { minQty: 10, maxQty: 49, price: 3900 },
      { minQty: 50, maxQty: 9999, price: 3600 }
    ]
  },
  {
    name: "Turmeric Salem",
    description: "High-curcumin turmeric variety from Salem, Tamil Nadu. Curcumin content 3.5-4%. Yellow colour, long fingers, suitable for export. 9-10 month crop.",
    category: "Cash Crops",
    variety: "Salem Local",
    hsnCode: "0910",
    gstRate: 5,
    mrp: 9800,
    pricePerUnit: 8500,
    unit: "kg",
    minOrderQty: 10,
    stockQty: 60,
    lowStockAlert: 20,
    certifications: ["ISC Certified", "Organic"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 10, maxQty: 49, price: 8500 },
      { minQty: 50, maxQty: 199, price: 7900 },
      { minQty: 200, maxQty: 9999, price: 7400 }
    ]
  },
  {
    name: "Marigold Pusa Narangi",
    description: "African marigold variety with large, deep orange flowers. High essential oil content. Popular for garlands, decoration, and extraction. 75-80 day to first bloom.",
    category: "Floriculture",
    variety: "Pusa Narangi",
    hsnCode: "0603",
    gstRate: 12,
    mrp: 3200,
    pricePerUnit: 2800,
    unit: "kg",
    minOrderQty: 5,
    stockQty: 120,
    lowStockAlert: 20,
    certifications: ["ISC Certified"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 5, maxQty: 24, price: 2800 },
      { minQty: 25, maxQty: 99, price: 2600 },
      { minQty: 100, maxQty: 9999, price: 2400 }
    ]
  },
  {
    name: "Bajra HHB-67",
    description: "Downy mildew resistant pearl millet hybrid suitable for arid and semi-arid regions. Early maturity (75 days). Popular in Rajasthan, Haryana.",
    category: "Cereals & Millets",
    variety: "HHB-67",
    hsnCode: "1008",
    gstRate: 5,
    mrp: 340,
    pricePerUnit: 280,
    unit: "kg",
    minOrderQty: 100,
    stockQty: 4200,
    lowStockAlert: 400,
    certifications: ["ISC Certified", "Hybrid"],
    isFeatured: false,
    isActive: true,
    bulkPricing: [
      { minQty: 100, maxQty: 499, price: 280 },
      { minQty: 500, maxQty: 1999, price: 260 },
      { minQty: 2000, maxQty: 9999, price: 240 }
    ]
  }
];

async function main() {
  console.log("🌱 Starting seed...");

  // Seed admin user
  const passwordHash = await bcrypt.hash("Admin@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@seedvault.in" },
    update: {},
    create: {
      name: "SeedVault Admin",
      email: "admin@seedvault.in",
      phone: "9999999999",
      passwordHash,
      role: "ADMIN",
      status: "ACTIVE"
    }
  });
  console.log("✅ Admin user created:", admin.email);

  // Clear existing products and seed fresh
  await prisma.cartItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  console.log("🗑️  Cleared existing products");

  for (const product of products) {
    const created = await prisma.product.create({
      data: {
        name: product.name,
        description: product.description,
        category: product.category,
        variety: product.variety,
        hsnCode: product.hsnCode,
        gstRate: product.gstRate,
        mrp: product.mrp,
        pricePerUnit: product.pricePerUnit,
        unit: product.unit,
        minOrderQty: product.minOrderQty,
        stockQty: product.stockQty,
        lowStockAlert: product.lowStockAlert,
        certifications: product.certifications,
        isActive: product.isActive,
        isFeatured: product.isFeatured,
        bulkPricing: product.bulkPricing,
        images: []
      }
    });
    console.log(`✅ Product: ${created.name} (stock: ${created.stockQty} ${created.unit})`);
  }

  // Seed InvoiceSettings if not exists
  const existingSettings = await prisma.invoiceSettings.findFirst();
  if (!existingSettings) {
    await prisma.invoiceSettings.create({
      data: {
        nextOrderSeq: 1,
        nextInvoiceSeq: 1
      }
    });
    console.log("✅ Invoice settings initialized");
  }

  console.log("\n🎉 Seed complete!");
  console.log("📧 Admin login: admin@seedvault.in");
  console.log("🔑 Admin password: Admin@123");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
