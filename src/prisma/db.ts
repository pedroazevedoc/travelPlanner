import 'dotenv/config';
import mongo from '@prisma/orm-mongo/runtime';
import { contractFromJson } from '@prisma/orm-mongo/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

const createDbClient = () => {
  const url = process.env['DATABASE_URL'];
  if (!url) {
    throw new Error('DATABASE_URL não está definida nas variáveis de ambiente.');
  }

  return mongo({
    contract,
    url,
  });
};

type DbClient = ReturnType<typeof createDbClient>;

const globalForPrisma = globalThis as unknown as {
  prismaDb: DbClient | undefined;
};

export const db = globalForPrisma.prismaDb ?? createDbClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prismaDb = db;
}
