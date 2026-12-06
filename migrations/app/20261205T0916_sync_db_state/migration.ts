#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/26259e715acd728f0f5645257daa705b295a2227450754b431d6544c861067f5/contract';
import endContract from '../../snapshots/26259e715acd728f0f5645257daa705b295a2227450754b431d6544c861067f5/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b35a3ac274949af3d11409510c73304380430ec6eaa311464b216665fb6c596d/contract';
import startContract from '../../snapshots/b35a3ac274949af3d11409510c73304380430ec6eaa311464b216665fb6c596d/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropDefault({ schema: 'public', table: 'account', column: 'createdAt' }),
      this.dropDefault({ schema: 'public', table: 'cart_item', column: 'createdAt' }),
      this.dropDefault({ schema: 'public', table: 'order', column: 'createdAt' }),
      this.dropDefault({ schema: 'public', table: 'order_item', column: 'createdAt' }),
      this.dropDefault({ schema: 'public', table: 'product', column: 'createdAt' }),
      this.dropDefault({ schema: 'public', table: 'product_variant', column: 'createdAt' }),
      this.dropColumn({ schema: 'public', table: 'product_variant', column: 'name' }),
      this.dropDefault({ schema: 'public', table: 'session', column: 'createdAt' }),
      this.dropDefault({ schema: 'public', table: 'user', column: 'createdAt' }),
      this.createTable({
        schema: 'public',
        table: '_Product_to_user',
        columns: [
          col('A', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('B', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['A', 'B'], { name: '_Product_to_user_AB_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'pending_registeration',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('expiresAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-string@1', typeParams: { precision: 3 } },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['email'], { name: 'pending_registeration_pkey' })],
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'account',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'account',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'cart_item',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'cart_item',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'order',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'order',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'order_item',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'order_item',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'product',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'product',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'product_variant',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'product_variant',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'session',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'session',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'user',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'user',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'verification',
        column: 'createdAt',
        type: 'timestamptz(3)',
      }),
      this.setNotNull({ schema: 'public', table: 'verification', column: 'createdAt' }),
      this.alterColumnType({
        schema: 'public',
        table: 'verification',
        column: 'updatedAt',
        type: 'timestamptz(3)',
      }),
      this.setNotNull({ schema: 'public', table: 'verification', column: 'updatedAt' }),
      this.createIndex({
        schema: 'public',
        table: '_Product_to_user',
        index: '_Product_to_user_b_idx',
        columns: ['B'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pending_registeration',
        index: 'pending_registeration_expiresAt_idx',
        columns: ['expiresAt'],
        extras: { unique: true },
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_Product_to_user',
        foreignKey: {
          name: 'product_to_user_a_fkey',
          columns: ['A'],
          references: { schema: 'public', table: 'product', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: '_Product_to_user',
        foreignKey: {
          name: 'product_to_user_b_fkey',
          columns: ['B'],
          references: { schema: 'public', table: 'user', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
