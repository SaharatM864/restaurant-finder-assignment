import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5433/restaurant_db?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
// Explicit cast assignment isolated from class object arguments
const prismaOptions: any = { adapter };
// eslint-disable-next-line @typescript-eslint/no-unsafe-argument
const prisma: any = new PrismaClient(prismaOptions);

const restaurants = [
  {
    name: 'Bang Sue Grand Noodle',
    description: 'Famous boat noodles near the new central station',
    address: 'Bang Sue, Bangkok 10800',
    imageUrl:
      'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&q=80&w=400',
    rating: 4.5,
    lat: 13.8041,
    lng: 100.5398,
  },
  {
    name: 'Station Cafe & Bistro',
    description: 'Cozy cafe perfect for waiting your train',
    address: 'Chatuchak (Near Bang Sue), Bangkok 10900',
    imageUrl:
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=400',
    rating: 4.2,
    lat: 13.8055,
    lng: 100.5401,
  },
  {
    name: 'Tao Poon Dim Sum',
    description: 'Authentic Cantonese dim sum',
    address: 'Tao Poon Interchange, Bang Sue, Bangkok',
    imageUrl:
      'https://images.unsplash.com/photo-1627344691769-d4da7ac615bf?auto=format&fit=crop&q=80&w=400',
    rating: 4.8,
    lat: 13.8062,
    lng: 100.5305,
  },
  {
    name: 'Somtum Bang Pho',
    description: 'Spicy papaya salad and grilled chicken',
    address: 'Bang Pho, Bang Sue, Bangkok 10800',
    imageUrl:
      'https://images.unsplash.com/photo-1564834724105-918b73d1b9e0?auto=format&fit=crop&q=80&w=400',
    rating: 4.6,
    lat: 13.8123,
    lng: 100.5218,
  },
  {
    name: 'Pracha Chuen Seafood',
    description: 'Fresh seafood restaurant by the canal',
    address: 'Pracha Chuen Road, Bang Sue',
    imageUrl:
      'https://images.unsplash.com/photo-1615719413546-198b25453f85?auto=format&fit=crop&q=80&w=400',
    rating: 4.3,
    lat: 13.8189,
    lng: 100.5385,
  },
  {
    name: 'Khao Soi Northern Taste',
    description: 'Northern Thai coconut curry noodle soup',
    address: 'Wongsawang, Bang Sue',
    imageUrl:
      'https://images.unsplash.com/photo-1626804475297-4160ceeaebdd?auto=format&fit=crop&q=80&w=400',
    rating: 4.7,
    lat: 13.8285,
    lng: 100.5284,
  },
  {
    name: 'Chatuchak Night Street Food',
    description: 'Various street food stalls mixed together',
    address: 'Kamphaeng Phet Road, near Bang Sue',
    imageUrl:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=400',
    rating: 4.4,
    lat: 13.8015,
    lng: 100.5485,
  },
  {
    name: 'Healthy Bowl Bang Sue',
    description: 'Salad and poke bowls for health conscious',
    address: 'Gateway at Bangsue, Bangkok',
    imageUrl:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400',
    rating: 4.1,
    lat: 13.8068,
    lng: 100.5225,
  },
  {
    name: 'Sukiyaki Gateway',
    description: 'Japanese premium sukiyaki buffet',
    address: 'Gateway at Bangsue, Bangkok',
    imageUrl:
      'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&q=80&w=400',
    rating: 4.5,
    lat: 13.8071,
    lng: 100.5228,
  },
  {
    name: 'Bake & Brew',
    description: 'Artisan bakery and specialty coffee',
    address: 'Pracha Rat Sai 1 Road, Bang Sue',
    imageUrl:
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=400',
    rating: 4.9,
    lat: 13.8155,
    lng: 100.5188,
  },
  {
    name: 'Ratchayothin BBQ',
    description: 'Korean BBQ with premium meat',
    address: 'Ratchadaphisek Road (Bang Sue area)',
    imageUrl:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=400',
    rating: 4.6,
    lat: 13.8251,
    lng: 100.5601,
  },
  {
    name: 'Pad Thai Khun Yui',
    description: 'Traditional Pad Thai wrapped in egg',
    address: 'Techa Wanit Road, Bang Sue',
    imageUrl:
      'https://images.unsplash.com/photo-1559314809-0d155014e29e?auto=format&fit=crop&q=80&w=400',
    rating: 4.3,
    lat: 13.8021,
    lng: 100.5312,
  },
  {
    name: 'Sriyan Duck Noodle',
    description: 'Braised duck noodle soup',
    address: 'Nakhon Chaisi Road, near Bang Sue',
    imageUrl:
      'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&q=80&w=400',
    rating: 4.4,
    lat: 13.7915,
    lng: 100.5199,
  },
  {
    name: 'Bangpo Riverview',
    description: 'Thai authentic food with Chao Phraya river view',
    address: 'Pracha Rat Sai 1, Bang Pho',
    imageUrl:
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&q=80&w=400',
    rating: 4.8,
    lat: 13.8115,
    lng: 100.5165,
  },
  {
    name: 'Wongsawang Steakhouse',
    description: 'Affordable local steakhouse',
    address: 'Wongsawang Road, Bang Sue',
    imageUrl:
      'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&q=80&w=400',
    rating: 4.0,
    lat: 13.8291,
    lng: 100.5295,
  },
];

async function main() {
  console.log('Start seeding restaurant data...');

  // Clear old data
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  await prisma.restaurant.deleteMany({});
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  await prisma.searchCache.deleteMany({});

  // Insert new mock data
  for (const restaurant of restaurants) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
    const result = await prisma.restaurant.create({
      data: restaurant,
    });
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    console.log(`Created restaurant: ${result.name}`);
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await prisma.$disconnect();
  });
