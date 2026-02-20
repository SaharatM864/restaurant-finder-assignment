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

  it('should normalize keyword with trim and toLowerCase', async () => {
    mockPrismaService.searchCache.findUnique.mockResolvedValue(null);
    mockPrismaService.restaurant.findMany.mockResolvedValue([]);

    await service.searchRestaurants('  Bang Sue  ');

    // ต้องค้นหาด้วย keyword ที่ normalize แล้ว
    expect(mockPrismaService.searchCache.findUnique).toHaveBeenCalledWith({
      where: { keyword: 'bang sue' },
    });
    expect(mockPrismaService.searchCache.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { keyword: 'bang sue' },
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        create: expect.objectContaining({ keyword: 'bang sue' }),
      }),
    );
  });

  it('should call upsert with correct expiresAt (approximately 1 hour from now)', async () => {
    mockPrismaService.searchCache.findUnique.mockResolvedValue(null);
    mockPrismaService.restaurant.findMany.mockResolvedValue([
      { id: 5, name: 'Test' },
    ]);

    const before = new Date();
    await service.searchRestaurants('test-ttl');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const upsertCall = mockPrismaService.searchCache.upsert.mock.calls[0][0];
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const expiresAt = upsertCall.create.expiresAt as Date;

    // expiresAt ต้องอยู่ในช่วง 59-61 นาทีจากตอนนี้
    const diffMinutes = (expiresAt.getTime() - before.getTime()) / (1000 * 60);
    expect(diffMinutes).toBeGreaterThanOrEqual(59);
    expect(diffMinutes).toBeLessThanOrEqual(61);
  });

  it('should propagate error if database query fails', async () => {
    mockPrismaService.searchCache.findUnique.mockResolvedValue(null);
    mockPrismaService.restaurant.findMany.mockRejectedValue(
      new Error('Connection refused'),
    );

    await expect(service.searchRestaurants('fail')).rejects.toThrow(
      'Connection refused',
    );
  });

  it('should propagate error if cache upsert fails', async () => {
    mockPrismaService.searchCache.findUnique.mockResolvedValue(null);
    mockPrismaService.restaurant.findMany.mockResolvedValue([]);
    mockPrismaService.searchCache.upsert.mockRejectedValue(
      new Error('Cache write error'),
    );

    await expect(service.searchRestaurants('fail-cache')).rejects.toThrow(
      'Cache write error',
    );
  });
});
