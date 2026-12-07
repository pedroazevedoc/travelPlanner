#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/9fc39cac9f11fc6c746b820cb2fe068b75925d6deb741d257db4d2404556682f/contract';
import startContract from '../../snapshots/9fc39cac9f11fc6c746b820cb2fe068b75925d6deb741d257db4d2404556682f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a9c66e40b6528629fb96a0774441e330c92ccfbe45f9f858209f2bfcd1c3cf3e/contract';
import endContract from '../../snapshots/a9c66e40b6528629fb96a0774441e330c92ccfbe45f9f858209f2bfcd1c3cf3e/contract.json' with { type: 'json' };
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
      createCollection('cart_items', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              createdAt: { bsonType: 'date' },
              currency: { bsonType: 'string' },
              imageUrl: { bsonType: ['null', 'string'] },
              itemType: {
                bsonType: 'string',
                enum: ['destination', 'accommodation', 'activity', 'package'],
              },
              priceInCents: { bsonType: 'int' },
              quantity: { bsonType: 'int' },
              slug: { bsonType: 'string' },
              subtitle: { bsonType: ['null', 'string'] },
              title: { bsonType: 'string' },
              updatedAt: { bsonType: 'date' },
              userId: { bsonType: 'objectId' },
            },
            required: [
              '_id',
              'createdAt',
              'currency',
              'itemType',
              'priceInCents',
              'quantity',
              'slug',
              'title',
              'updatedAt',
              'userId',
            ],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createCollection('favorites', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              createdAt: { bsonType: 'date' },
              currency: { bsonType: 'string' },
              imageUrl: { bsonType: ['null', 'string'] },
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
              priceInCents: { bsonType: 'int' },
              slug: { bsonType: 'string' },
              subtitle: { bsonType: ['null', 'string'] },
              title: { bsonType: 'string' },
              updatedAt: { bsonType: 'date' },
              userId: { bsonType: 'objectId' },
            },
            required: [
              '_id',
              'createdAt',
              'currency',
              'itemType',
              'location',
              'priceInCents',
              'slug',
              'title',
              'updatedAt',
              'userId',
            ],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createIndex('cart_items', [{ direction: 1, field: 'userId' }], { name: 'userId_1' }),
      createIndex(
        'cart_items',
        [
          { direction: 1, field: 'userId' },
          { direction: 1, field: 'slug' },
        ],
        { name: 'userId_1_slug_1', unique: true },
      ),
      createIndex('favorites', [{ direction: 1, field: 'userId' }], { name: 'userId_1' }),
      createIndex(
        'favorites',
        [
          { direction: 1, field: 'userId' },
          { direction: 1, field: 'slug' },
        ],
        { name: 'userId_1_slug_1', unique: true },
      ),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
