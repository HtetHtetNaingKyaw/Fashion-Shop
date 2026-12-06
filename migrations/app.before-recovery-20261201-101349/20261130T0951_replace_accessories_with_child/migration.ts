#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b35a3ac274949af3d11409510c73304380430ec6eaa311464b216665fb6c596d/contract';
import startContract from '../../snapshots/b35a3ac274949af3d11409510c73304380430ec6eaa311464b216665fb6c596d/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d1ea381de7708217898b88de57908ac0d29cb3baed1223a194ebefe18c7b0c64/contract';
import endContract from '../../snapshots/d1ea381de7708217898b88de57908ac0d29cb3baed1223a194ebefe18c7b0c64/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
