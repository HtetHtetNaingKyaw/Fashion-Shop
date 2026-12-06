
import { Temporal } from "temporal-polyfill";
import { hashPassword } from "better-auth/crypto";
import { db } from "../prisma";

export const upsertPendingRegisteration = async (
  email: string,
  name: string,
  password: string,
) => {
  const passwordHash = await hashPassword(password);

  // Expire after 24 hours (UTC)
  const expiresAt = Temporal.Now.instant()
    .add({ hours: 24 })
    .toString();

  await db.orm.public.PendingRegisteration.upsert({
    create: {
      email,
      name,
      passwordHash,
      expiresAt,
    },
    update: {
      name,
      passwordHash,
      expiresAt,
    },
    conflictOn: { email },
  });
};

export const applyPendingRegisteration = async (
  email: string,
): Promise<boolean> => {
  const pendingRegisteration =
    await db.orm.public.PendingRegisteration
      .where({ email })
      .first();

  if (!pendingRegisteration) {
    return false;
  }

  // Handle timestamps stored without timezone information.
  const expiresAtString = pendingRegisteration.expiresAt;

  const normalizedExpiresAt =
    /(?:Z|[+-]\d{2}:\d{2})$/.test(expiresAtString)
      ? expiresAtString
      : `${expiresAtString}Z`;

  const expiresAt = Temporal.Instant.from(normalizedExpiresAt);

  // Check expiration
  if (
    Temporal.Instant.compare(
      expiresAt,
      Temporal.Now.instant(),
    ) <= 0
  ) {
    await db.orm.public.PendingRegisteration
      .where({ email })
      .delete();

    return false;
  }

  const user = await db.orm.public.User
    .select("id")
    .where({ email })
    .first();

  if (!user) {
    await db.orm.public.PendingRegisteration
      .where({ email })
      .delete();

    return false;
  }

  await db.transaction(async (trx) => {
    await trx.orm.public.User
      .where({ id: user.id })
      .update({
        name: pendingRegisteration.name,
      });

    await trx.orm.public.Account
      .where({ userId: user.id })
      .update({
        password: pendingRegisteration.passwordHash,
      });

    await trx.orm.public.PendingRegisteration
      .where({ email })
      .delete();
  });

  return true;
};