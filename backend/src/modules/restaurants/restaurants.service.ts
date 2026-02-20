import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class RestaurantsService {
  constructor(private prisma: PrismaService) {}

  async searchRestaurants(keyword: string) {
    // 1. Normalize keyword
    const normalizedKeyword = keyword.trim().toLowerCase();

    // 2. Check Cache
    const cachedResult = await this.prisma.searchCache.findUnique({
      where: { keyword: normalizedKeyword },
    });

    if (cachedResult && cachedResult.expiresAt > new Date()) {
      return {
        source: 'CACHE',
        data: cachedResult.results,
      };
    }

    // 3. Cache Miss - Query Database
    // Simulated query where name or address contains keyword
    const restaurants = await this.prisma.restaurant.findMany({
      where: {
        OR: [
          { name: { contains: normalizedKeyword, mode: 'insensitive' } },
          { address: { contains: normalizedKeyword, mode: 'insensitive' } },
          { description: { contains: normalizedKeyword, mode: 'insensitive' } },
        ],
      },
      take: 10,
    });

    // 4. Update Cache (TTL: 1 Hour)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    await this.prisma.searchCache.upsert({
      where: { keyword: normalizedKeyword },
      update: {
        results: restaurants as unknown as Prisma.JsonArray,
        expiresAt,
      },
      create: {
        keyword: normalizedKeyword,

        results: restaurants as unknown as Prisma.JsonArray,
        expiresAt,
      },
    });

    return {
      source: 'DATABASE',
      data: restaurants,
    };
  }
}
