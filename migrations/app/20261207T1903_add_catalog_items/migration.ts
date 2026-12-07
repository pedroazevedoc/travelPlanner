#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/a9c66e40b6528629fb96a0774441e330c92ccfbe45f9f858209f2bfcd1c3cf3e/contract';
import startContract from '../../snapshots/a9c66e40b6528629fb96a0774441e330c92ccfbe45f9f858209f2bfcd1c3cf3e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b7beb6ea7a0a0e1cec8dbdf6306490b84677d831c9a9f0d6fc3af1f0f66c8912/contract';
import endContract from '../../snapshots/b7beb6ea7a0a0e1cec8dbdf6306490b84677d831c9a9f0d6fc3af1f0f66c8912/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  createCollection,
  createIndex,
} from '@prisma/orm-mongo/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      createCollection('catalog_items', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              continent: { bsonType: 'string' },
              createdAt: { bsonType: 'date' },
              currency: { bsonType: 'string' },
              description: { bsonType: 'string' },
              durationLabel: { bsonType: 'string' },
              highlights: { bsonType: 'array', items: { bsonType: 'string' } },
              imageUrl: { bsonType: 'string' },
              isActive: { bsonType: 'bool' },
              isFeatured: { bsonType: 'bool' },
              itemType: {
                bsonType: 'string',
                enum: ['destination', 'accommodation', 'activity', 'package'],
              },
              location: {
                additionalProperties: false,
                bsonType: 'object',
                properties: {
                  address: { bsonType: ['null', 'string'] },
                  city: { bsonType: ['null', 'string'] },
                  country: { bsonType: ['null', 'string'] },
                  latitude: { bsonType: ['null', 'double'] },
                  longitude: { bsonType: ['null', 'double'] },
                  name: { bsonType: 'string' },
                },
                required: ['name'],
              },
              maxGuests: { bsonType: 'int' },
              originalPriceInCents: { bsonType: ['null', 'int'] },
              priceInCents: { bsonType: 'int' },
              priceUnitLabel: { bsonType: 'string' },
              rating: { bsonType: 'double' },
              recommendedSeason: { bsonType: 'string' },
              reviewCount: { bsonType: 'int' },
              slug: { bsonType: 'string' },
              subtitle: { bsonType: 'string' },
              title: { bsonType: 'string' },
              updatedAt: { bsonType: 'date' },
            },
            required: [
              '_id',
              'continent',
              'createdAt',
              'currency',
              'description',
              'durationLabel',
              'highlights',
              'imageUrl',
              'isActive',
              'isFeatured',
              'itemType',
              'location',
              'maxGuests',
              'priceInCents',
              'priceUnitLabel',
              'rating',
              'recommendedSeason',
              'reviewCount',
              'slug',
              'subtitle',
              'title',
              'updatedAt',
            ],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createIndex(
        'catalog_items',
        [
          { direction: 1, field: 'isFeatured' },
          { direction: 1, field: 'isActive' },
        ],
        { name: 'isFeatured_1_isActive_1' },
      ),
      createIndex(
        'catalog_items',
        [
          { direction: 1, field: 'itemType' },
          { direction: 1, field: 'isActive' },
        ],
        { name: 'itemType_1_isActive_1' },
      ),
      createIndex('catalog_items', [{ direction: 1, field: 'slug' }], {
        name: 'slug_1',
        unique: true,
      }),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
