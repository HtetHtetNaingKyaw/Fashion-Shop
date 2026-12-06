#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/26259e715acd728f0f5645257daa705b295a2227450754b431d6544c861067f5/contract';
import startContract from '../../snapshots/26259e715acd728f0f5645257daa705b295a2227450754b431d6544c861067f5/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/8d1ca7826db4a2c186b6da2321014cba95c9d8b5e4a9c9b7afcd1a9f24fe3130/contract';
import endContract from '../../snapshots/8d1ca7826db4a2c186b6da2321014cba95c9d8b5e4a9c9b7afcd1a9f24fe3130/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, rawSql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      rawSql({
        id: 'renameNativeEnumValue.Category.ACCESSORIES.CHILD',
        label: 'Rename value "ACCESSORIES" to "CHILD" on enum type "Category"',
        operationClass: 'widening',
        target: {
          id: 'postgres',
          details: {
            schema: 'public',
            objectType: 'type',
            name: 'Category',
          },
        },
        precheck: [
          {
            description: 'ensure enum value "ACCESSORIES" exists on "Category"',
            sql: 'SELECT EXISTS (SELECT 1 FROM pg_enum e JOIN pg_type t ON e.enumtypid = t.oid JOIN pg_namespace n ON t.typnamespace = n.oid WHERE n.nspname = $1 AND t.typname = $2 AND e.enumlabel = $3) AS "result"',
            params: ['public', 'Category', 'ACCESSORIES'],
            expectation: {
              expects: 'present',
              object: 'value "ACCESSORIES" in enum type "Category"',
            },
          },
          {
            description: 'ensure enum value "CHILD" is absent from "Category"',
            sql: 'SELECT NOT EXISTS (SELECT 1 FROM pg_enum e JOIN pg_type t ON e.enumtypid = t.oid JOIN pg_namespace n ON t.typnamespace = n.oid WHERE n.nspname = $1 AND t.typname = $2 AND e.enumlabel = $3) AS "result"',
            params: ['public', 'Category', 'CHILD'],
            expectation: {
              expects: 'absent',
              object: 'value "CHILD" in enum type "Category"',
            },
          },
        ],
        execute: [
          {
            description: 'rename value "ACCESSORIES" to "CHILD" on enum type "Category"',
            sql: 'ALTER TYPE "public"."Category" RENAME VALUE \'ACCESSORIES\' TO \'CHILD\'',
          },
        ],
        postcheck: [
          {
            description: 'verify enum value "CHILD" exists on "Category"',
            sql: 'SELECT EXISTS (SELECT 1 FROM pg_enum e JOIN pg_type t ON e.enumtypid = t.oid JOIN pg_namespace n ON t.typnamespace = n.oid WHERE n.nspname = $1 AND t.typname = $2 AND e.enumlabel = $3) AS "result"',
            params: ['public', 'Category', 'CHILD'],
            expectation: {
              expects: 'present',
              object: 'value "CHILD" in enum type "Category"',
            },
          },
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'product',
        column: col('imageUrl', 'text', {
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.dropIndex({
        schema: 'public',
        table: 'product',
        index: 'product_sku_key',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
