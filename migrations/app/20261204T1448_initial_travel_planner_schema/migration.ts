#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/59a02aaa1b17af18da9827b9abd6e84e2f1ca0bae0056c8a9b1115d90d367ca9/contract';
import startContract from '../../snapshots/59a02aaa1b17af18da9827b9abd6e84e2f1ca0bae0056c8a9b1115d90d367ca9/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/9fc39cac9f11fc6c746b820cb2fe068b75925d6deb741d257db4d2404556682f/contract';
import endContract from '../../snapshots/9fc39cac9f11fc6c746b820cb2fe068b75925d6deb741d257db4d2404556682f/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  collMod,
  createCollection,
  createIndex,
  dropCollection,
  fillField,
  unsetField,
} from '@prisma/orm-mongo/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      createCollection('accounts', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              access_token: { bsonType: ['null', 'string'] },
              expires_at: { bsonType: ['null', 'int'] },
              id_token: { bsonType: ['null', 'string'] },
              provider: { bsonType: 'string' },
              providerAccountId: { bsonType: 'string' },
              refresh_token: { bsonType: ['null', 'string'] },
              scope: { bsonType: ['null', 'string'] },
              session_state: { bsonType: ['null', 'string'] },
              token_type: { bsonType: ['null', 'string'] },
              type: { bsonType: 'string' },
              userId: { bsonType: 'objectId' },
            },
            required: ['_id', 'provider', 'providerAccountId', 'type', 'userId'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createCollection('checklist_items', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              assignedToId: { bsonType: ['null', 'objectId'] },
              createdAt: { bsonType: 'date' },
              group: { bsonType: ['null', 'string'] },
              isCompleted: { bsonType: 'bool' },
              order: { bsonType: 'int' },
              title: { bsonType: 'string' },
              tripId: { bsonType: 'objectId' },
              updatedAt: { bsonType: 'date' },
            },
            required: ['_id', 'createdAt', 'isCompleted', 'order', 'title', 'tripId', 'updatedAt'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createCollection('expenses', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              amountCents: { bsonType: 'int' },
              category: {
                bsonType: 'string',
                enum: [
                  'flight',
                  'accommodation',
                  'food',
                  'transport',
                  'activity',
                  'shopping',
                  'other',
                ],
              },
              createdAt: { bsonType: 'date' },
              currency: { bsonType: 'string' },
              itineraryItemId: { bsonType: ['null', 'objectId'] },
              notes: { bsonType: ['null', 'string'] },
              paidById: { bsonType: 'objectId' },
              spentAt: { bsonType: 'date' },
              title: { bsonType: 'string' },
              tripId: { bsonType: 'objectId' },
              updatedAt: { bsonType: 'date' },
            },
            required: [
              '_id',
              'amountCents',
              'category',
              'createdAt',
              'currency',
              'paidById',
              'spentAt',
              'title',
              'tripId',
              'updatedAt',
            ],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createCollection('itinerary_items', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              bookingCode: { bsonType: ['null', 'string'] },
              bookingUrl: { bsonType: ['null', 'string'] },
              category: {
                bsonType: 'string',
                enum: ['flight', 'accommodation', 'activity', 'food', 'transport', 'other'],
              },
              createdAt: { bsonType: 'date' },
              createdById: { bsonType: 'objectId' },
              currency: { bsonType: ['null', 'string'] },
              dayDate: { bsonType: 'date' },
              endTime: { bsonType: ['null', 'string'] },
              estimatedCostCents: { bsonType: ['null', 'int'] },
              isConfirmed: { bsonType: 'bool' },
              location: {
                oneOf: [
                  { bsonType: 'null' },
                  {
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
                ],
              },
              notes: { bsonType: ['null', 'string'] },
              order: { bsonType: 'int' },
              startTime: { bsonType: ['null', 'string'] },
              title: { bsonType: 'string' },
              tripId: { bsonType: 'objectId' },
              updatedAt: { bsonType: 'date' },
            },
            required: [
              '_id',
              'category',
              'createdAt',
              'createdById',
              'dayDate',
              'isConfirmed',
              'order',
              'title',
              'tripId',
              'updatedAt',
            ],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createCollection('sessions', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              expires: { bsonType: 'date' },
              sessionToken: { bsonType: 'string' },
              userId: { bsonType: 'objectId' },
            },
            required: ['_id', 'expires', 'sessionToken', 'userId'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createCollection('trip_members', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              createdAt: { bsonType: 'date' },
              invitedEmail: { bsonType: 'string' },
              role: { bsonType: 'string', enum: ['owner', 'editor', 'viewer'] },
              status: { bsonType: 'string', enum: ['pending', 'accepted', 'declined'] },
              tripId: { bsonType: 'objectId' },
              updatedAt: { bsonType: 'date' },
              userId: { bsonType: ['null', 'objectId'] },
            },
            required: ['_id', 'createdAt', 'invitedEmail', 'role', 'status', 'tripId', 'updatedAt'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createCollection('trips', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              budgetCents: { bsonType: ['null', 'int'] },
              coverImageUrl: { bsonType: ['null', 'string'] },
              createdAt: { bsonType: 'date' },
              currency: { bsonType: 'string' },
              description: { bsonType: ['null', 'string'] },
              destination: {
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
              endDate: { bsonType: 'date' },
              ownerId: { bsonType: 'objectId' },
              startDate: { bsonType: 'date' },
              status: {
                bsonType: 'string',
                enum: ['planning', 'confirmed', 'ongoing', 'completed', 'archived'],
              },
              title: { bsonType: 'string' },
              updatedAt: { bsonType: 'date' },
            },
            required: [
              '_id',
              'createdAt',
              'currency',
              'destination',
              'endDate',
              'ownerId',
              'startDate',
              'status',
              'title',
              'updatedAt',
            ],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createCollection('verification_tokens', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              expires: { bsonType: 'date' },
              identifier: { bsonType: 'string' },
              token: { bsonType: 'string' },
            },
            required: ['_id', 'expires', 'identifier', 'token'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      fillField({ collection: 'users', field: 'defaultCurrency', value: { $literal: '' } }),
      unsetField('users', 'username'),
      createIndex(
        'accounts',
        [
          { direction: 1, field: 'provider' },
          { direction: 1, field: 'providerAccountId' },
        ],
        { name: 'provider_1_providerAccountId_1', unique: true },
      ),
      createIndex('accounts', [{ direction: 1, field: 'userId' }], { name: 'userId_1' }),
      createIndex('checklist_items', [{ direction: 1, field: 'assignedToId' }], {
        name: 'assignedToId_1',
      }),
      createIndex(
        'checklist_items',
        [
          { direction: 1, field: 'tripId' },
          { direction: 1, field: 'order' },
        ],
        { name: 'tripId_1_order_1' },
      ),
      createIndex('expenses', [{ direction: 1, field: 'paidById' }], { name: 'paidById_1' }),
      createIndex(
        'expenses',
        [
          { direction: 1, field: 'tripId' },
          { direction: 1, field: 'category' },
        ],
        { name: 'tripId_1_category_1' },
      ),
      createIndex(
        'expenses',
        [
          { direction: 1, field: 'tripId' },
          { direction: 1, field: 'spentAt' },
        ],
        { name: 'tripId_1_spentAt_1' },
      ),
      createIndex('itinerary_items', [{ direction: 1, field: 'createdById' }], {
        name: 'createdById_1',
      }),
      createIndex(
        'itinerary_items',
        [
          { direction: 1, field: 'tripId' },
          { direction: 1, field: 'dayDate' },
          { direction: 1, field: 'order' },
        ],
        { name: 'tripId_1_dayDate_1_order_1' },
      ),
      createIndex('sessions', [{ direction: 1, field: 'sessionToken' }], {
        name: 'sessionToken_1',
        unique: true,
      }),
      createIndex('sessions', [{ direction: 1, field: 'userId' }], { name: 'userId_1' }),
      createIndex('trip_members', [{ direction: 1, field: 'tripId' }], { name: 'tripId_1' }),
      createIndex(
        'trip_members',
        [
          { direction: 1, field: 'tripId' },
          { direction: 1, field: 'invitedEmail' },
        ],
        { name: 'tripId_1_invitedEmail_1', unique: true },
      ),
      createIndex('trip_members', [{ direction: 1, field: 'userId' }], { name: 'userId_1' }),
      createIndex(
        'trips',
        [
          { direction: 1, field: 'ownerId' },
          { direction: 1, field: 'startDate' },
        ],
        { name: 'ownerId_1_startDate_1' },
      ),
      createIndex(
        'verification_tokens',
        [
          { direction: 1, field: 'identifier' },
          { direction: 1, field: 'token' },
        ],
        { name: 'identifier_1_token_1', unique: true },
      ),
      createIndex('verification_tokens', [{ direction: 1, field: 'token' }], {
        name: 'token_1',
        unique: true,
      }),
      collMod(
        'users',
        {
          validator: {
            $jsonSchema: {
              additionalProperties: false,
              bsonType: 'object',
              properties: {
                _id: { bsonType: 'objectId' },
                createdAt: { bsonType: 'date' },
                defaultCurrency: { bsonType: 'string' },
                email: { bsonType: 'string' },
                emailVerified: { bsonType: ['null', 'date'] },
                image: { bsonType: ['null', 'string'] },
                name: { bsonType: ['null', 'string'] },
                updatedAt: { bsonType: 'date' },
              },
              required: ['_id', 'createdAt', 'defaultCurrency', 'email', 'updatedAt'],
            },
          },
          validationLevel: 'strict',
          validationAction: 'error',
        },
        {
          id: 'validator.users.update',
          label:
            'Update validator on users (added: createdAt, defaultCurrency, emailVerified, image, updatedAt; removed: username)',
          operationClass: 'widening',
          checkDocuments: true,
        },
      ),
      dropCollection('posts'),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
