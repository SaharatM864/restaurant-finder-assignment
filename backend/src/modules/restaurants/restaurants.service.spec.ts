import { Test, TestingModule } from '@nestjs/testing';
import { RestaurantsService } from './restaurants.service';
import { PrismaService } from '../../common/prisma/prisma.service';

describe('RestaurantsService', () => {
  let service: RestaurantsService;

  const mockPrismaService = {
    searchCache: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    restaurant: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RestaurantsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<RestaurantsService>(RestaurantsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return from cache if valid cache exists', async () => {
    const futureDate = new Date();
    futureDate.setHours(futureDate.getHours() + 1);

    mockPrismaService.searchCache.findUnique.mockResolvedValue({
      keyword: 'test',
      results: [{ id: 1, name: 'Test Restaurant' }],
      expiresAt: futureDate,
    });

    const result = await service.searchRestaurants('test');

    expect(result.source).toBe('CACHE');
    expect(result.data).toEqual([{ id: 1, name: 'Test Restaurant' }]);
    expect(mockPrismaService.restaurant.findMany).not.toHaveBeenCalled();
  });

  it('should query DB and update cache if cache misses', async () => {
    mockPrismaService.searchCache.findUnique.mockResolvedValue(null);
    mockPrismaService.restaurant.findMany.mockResolvedValue([
      { id: 2, name: 'New Restaurant' },
    ]);

    const result = await service.searchRestaurants('new');

    expect(result.source).toBe('DATABASE');
    expect(result.data).toEqual([{ id: 2, name: 'New Restaurant' }]);
    expect(mockPrismaService.restaurant.findMany).toHaveBeenCalled();
    expect(mockPrismaService.searchCache.upsert).toHaveBeenCalled();
  });

  it('should query DB and update cache if cache is expired', async () => {
    const pastDate = new Date();
    pastDate.setHours(pastDate.getHours() - 1);

    mockPrismaService.searchCache.findUnique.mockResolvedValue({
      keyword: 'old',
      results: [{ id: 3, name: 'Old Restaurant' }],
      expiresAt: pastDate, // expired
    });
    mockPrismaService.restaurant.findMany.mockResolvedValue([
      { id: 4, name: 'Updated Restaurant' },
    ]);

    const result = await service.searchRestaurants('old');

    expect(result.source).toBe('DATABASE');
    expect(result.data).toEqual([{ id: 4, name: 'Updated Restaurant' }]);
    expect(mockPrismaService.restaurant.findMany).toHaveBeenCalled();
    expect(mockPrismaService.searchCache.upsert).toHaveBeenCalled();
  });
});
