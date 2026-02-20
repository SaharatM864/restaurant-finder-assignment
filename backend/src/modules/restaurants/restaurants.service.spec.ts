import { Test, TestingModule } from '@nestjs/testing';
import { RestaurantsService } from './restaurants.service';
import { PrismaService } from '../../common/prisma/prisma.service';

describe('RestaurantsService', () => {
  let service: RestaurantsService;

  const mockPrismaService = {
    searchCache: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
      deleteMany: jest.fn(),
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

  it('should NOT propagate error if cache upsert fails (graceful degradation)', async () => {
    mockPrismaService.searchCache.findUnique.mockResolvedValue(null);
    mockPrismaService.restaurant.findMany.mockResolvedValue([
      { id: 6, name: 'Cached Fail Restaurant' },
    ]);
    mockPrismaService.searchCache.upsert.mockRejectedValue(
      new Error('Cache write error'),
    );

    // ต้องไม่ throw error — ข้อมูลจาก DB ได้มาแล้ว ส่งกลับได้ปกติ
    const result = await service.searchRestaurants('fail-cache');

    expect(result.source).toBe('DATABASE');
    expect(result.data).toEqual([{ id: 6, name: 'Cached Fail Restaurant' }]);
  });

  it('should cache empty results to prevent cache stampede', async () => {
    mockPrismaService.searchCache.findUnique.mockResolvedValue(null);
    mockPrismaService.restaurant.findMany.mockResolvedValue([]);

    const result = await service.searchRestaurants('nonexistent-keyword');

    expect(result.source).toBe('DATABASE');
    expect(result.data).toEqual([]);
    // ผลลัพธ์ว่างก็ต้อง cache เพื่อป้องกัน cache stampede
    expect(mockPrismaService.searchCache.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        create: expect.objectContaining({
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          results: expect.any(Array),
        }),
      }),
    );
  });

  describe('cleanExpiredCache', () => {
    it('should call deleteMany with expired filter', async () => {
      mockPrismaService.searchCache.deleteMany.mockResolvedValue({ count: 3 });

      const before = new Date();
      const count = await service.cleanExpiredCache();

      expect(count).toBe(3);
      expect(mockPrismaService.searchCache.deleteMany).toHaveBeenCalledWith({
        where: {
          expiresAt: {
            lt: expect.any(Date) as Date,
          },
        },
      });

      // ตรวจสอบว่าวันที่ที่ส่งไปใกล้เคียงกับ "ตอนนี้"
      /* eslint-disable @typescript-eslint/no-unsafe-member-access */
      const calledDate = mockPrismaService.searchCache.deleteMany.mock
        .calls[0][0].where.expiresAt.lt as Date;
      /* eslint-enable @typescript-eslint/no-unsafe-member-access */
      const diffMs = Math.abs(calledDate.getTime() - before.getTime());
      expect(diffMs).toBeLessThan(1000); // ไม่ต่างกันเกิน 1 วินาที
    });

    it('should return 0 when no expired cache exists', async () => {
      mockPrismaService.searchCache.deleteMany.mockResolvedValue({ count: 0 });

      const count = await service.cleanExpiredCache();
      expect(count).toBe(0);
    });
  });
});
