#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/59a02aaa1b17af18da9827b9abd6e84e2f1ca0bae0056c8a9b1115d90d367ca9/contract';
import endContract from '../../snapshots/59a02aaa1b17af18da9827b9abd6e84e2f1ca0bae0056c8a9b1115d90d367ca9/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  createCollection,
  createIndex,
} from '@prisma/orm-mongo/migration';

class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      createCollection('posts', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              authorId: { bsonType: 'objectId' },
              content: { bsonType: ['null', 'string'] },
              title: { bsonType: 'string' },
            },
            required: ['_id', 'authorId', 'title'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createCollection('users', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              email: { bsonType: 'string' },
              name: { bsonType: ['null', 'string'] },
              username: { bsonType: ['null', 'string'] },
            },
            required: ['_id', 'email'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createIndex('users', [{ direction: 1, field: 'email' }], { name: 'email_1', unique: true }),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
