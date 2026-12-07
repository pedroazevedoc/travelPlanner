import 'dotenv/config';
import mongo from '@prisma/orm-mongo/runtime';
import { contractFromJson } from '@prisma/orm-mongo/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };
import catalogSeedItems from './catalog-seed-data.json' with { type: 'json' };

type SeedCatalogItem = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  location: {
    name: string;
    address: string | null;
    city: string | null;
    country: string | null;
    latitude: number | null;
    longitude: number | null;
  };
  continent: string;
  itemType: 'destination' | 'accommodation' | 'activity' | 'package';
  durationLabel: string;
  recommendedSeason: string;
  rating: number;
  reviewCount: number;
  maxGuests: number;
  highlights: string[];
  priceInCents: number;
  originalPriceInCents: number | null;
  currency: string;
  priceUnitLabel: string;
  isFeatured: boolean;
  isActive: boolean;
};

async function runSeed() {
  const url = process.env['DATABASE_URL'];
  if (!url) {
    throw new Error('DATABASE_URL não está definida nas variáveis de ambiente.');
  }

  const contract = contractFromJson<Contract>(contractJson);
  const db = mongo({ contract, url });

  try {
    const items = catalogSeedItems as SeedCatalogItem[];

    for (const item of items) {
      await db.orm.catalog_items.where({ slug: item.slug }).upsert({
        create: item,
        update: {
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          imageUrl: item.imageUrl,
          location: item.location,
          continent: item.continent,
          itemType: item.itemType,
          durationLabel: item.durationLabel,
          recommendedSeason: item.recommendedSeason,
          rating: item.rating,
          reviewCount: item.reviewCount,
          maxGuests: item.maxGuests,
          highlights: item.highlights,
          priceInCents: item.priceInCents,
          originalPriceInCents: item.originalPriceInCents,
          currency: item.currency,
          priceUnitLabel: item.priceUnitLabel,
          isFeatured: item.isFeatured,
          isActive: item.isActive,
        },
      });
    }

    console.log(`Seed concluída com sucesso: ${items.length} itens sincronizados em catalog_items.`);
  } finally {
    await db.close();
  }
}

await runSeed();
