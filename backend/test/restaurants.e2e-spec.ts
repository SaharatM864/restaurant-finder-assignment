import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { TransformInterceptor } from './../src/common/interceptors/transform.interceptor';
import { GlobalExceptionFilter } from './../src/common/filters/global-exception.filter';
import { PrismaService } from './../src/common/prisma/prisma.service';

describe('Restaurants (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    // ต้อง setup เหมือน main.ts เพื่อให้ response format ตรงกับ production
    app.setGlobalPrefix('api');
    app.useGlobalInterceptors(new TransformInterceptor());
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/restaurants', () => {
    // ล้าง cache ก่อนรัน test ทุก case เพื่อให้ผลลัพธ์ไม่ขึ้นกับ state ก่อนหน้า
    beforeEach(async () => {
      await prisma.searchCache.deleteMany({});
    });

    it('should return 400 when keyword is missing', () => {
      return request(app.getHttpServer()).get('/api/restaurants').expect(400);
    });

    it('should return 400 when keyword is empty', () => {
      return request(app.getHttpServer())
        .get('/api/restaurants?keyword=')
        .expect(400);
    });

    it('should return 200 with DATABASE source on first search', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/restaurants?keyword=bang sue')
        .expect(200);

      expect(res.body).toHaveProperty('success', true);
      expect(res.body).toHaveProperty('data');
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(res.body.data.source).toBe('DATABASE');
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(Array.isArray(res.body.data.data)).toBe(true);
    });

    it('should return 200 with CACHE source on second search with same keyword', async () => {
      // ค้นหาครั้งแรก → ต้องเป็น DATABASE
      await request(app.getHttpServer())
        .get('/api/restaurants?keyword=cache-test-keyword')
        .expect(200);

      // ค้นหาครั้งที่ 2 ด้วย keyword เดิม → ต้องได้จาก CACHE
      const res = await request(app.getHttpServer())
        .get('/api/restaurants?keyword=cache-test-keyword')
        .expect(200);

      expect(res.body).toHaveProperty('success', true);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(res.body.data.source).toBe('CACHE');
    });

    it('should return same result regardless of keyword casing and whitespace', async () => {
      // ค้นหาครั้งแรก
      const res1 = await request(app.getHttpServer())
        .get('/api/restaurants?keyword=normalize-test')
        .expect(200);

      // ค้นหาด้วย keyword ที่มี uppercase และ whitespace
      const res2 = await request(app.getHttpServer())
        .get('/api/restaurants?keyword=  Normalize-Test  ')
        .expect(200);

      // ผลลัพธ์ data ต้องเหมือนกัน (ครั้งที่ 2 ควรได้จาก cache)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(res2.body.data.data).toEqual(res1.body.data.data);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(res2.body.data.source).toBe('CACHE');
    });
  });
});
