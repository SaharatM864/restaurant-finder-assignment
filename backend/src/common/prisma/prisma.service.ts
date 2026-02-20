import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5433/restaurant_db?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
// Explicitly cast the options object outside the super call to avoid AST generic resolution problems

const prismaOptions: any = { adapter };

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    super(prismaOptions);
  }

  async onModuleInit() {
    await this.$connect();
  }
}
