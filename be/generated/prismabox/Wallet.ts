import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const WalletPlain = t.Object(
  { id: t.String(), balance: t.Integer(), userId: t.String() },
  { additionalProperties: false },
);

export const WalletRelations = t.Object(
  {
    user: t.Object(
      {
        id: t.String(),
        username: t.String(),
        password: t.String(),
        email: t.String(),
        phonenumber: t.String(),
        role: t.Union(
          [t.Literal("BUYER"), t.Literal("SELLER"), t.Literal("ADMIN")],
          { additionalProperties: false },
        ),
        kycStatus: t.Union(
          [t.Literal("PENDING"), t.Literal("APPROVED"), t.Literal("REJECTED")],
          { additionalProperties: false },
        ),
        nationalId: __nullable__(t.String()),
        kycImageUrl: __nullable__(t.String()),
        createdAt: t.Date(),
        updatedAt: t.Date(),
      },
      { additionalProperties: false },
    ),
    transactions: t.Array(
      t.Object(
        {
          id: t.String(),
          type: t.Union(
            [
              t.Literal("DEPOSIT"),
              t.Literal("WITHDRAWAL"),
              t.Literal("BID_HOLD"),
              t.Literal("BID_REFUND"),
              t.Literal("PAYMENT"),
              t.Literal("COMMISSION"),
            ],
            { additionalProperties: false },
          ),
          amount: t.Integer(),
          balanceAfter: t.Integer(),
          status: t.Union(
            [
              t.Literal("PENDING"),
              t.Literal("APPROVED"),
              t.Literal("REJECTED"),
            ],
            { additionalProperties: false },
          ),
          note: __nullable__(t.String()),
          slipUrl: __nullable__(t.String()),
          approvedBy: __nullable__(t.String()),
          approvedAt: __nullable__(t.Date()),
          walletId: t.String(),
          createdAt: t.Date(),
        },
        { additionalProperties: false },
      ),
      { additionalProperties: false },
    ),
  },
  { additionalProperties: false },
);

export const WalletPlainInputCreate = t.Object(
  { balance: t.Optional(t.Integer()) },
  { additionalProperties: false },
);

export const WalletPlainInputUpdate = t.Object(
  { balance: t.Optional(t.Integer()) },
  { additionalProperties: false },
);

export const WalletRelationsInputCreate = t.Object(
  {
    user: t.Object(
      {
        connect: t.Object(
          {
            id: t.String({ additionalProperties: false }),
          },
          { additionalProperties: false },
        ),
      },
      { additionalProperties: false },
    ),
    transactions: t.Optional(
      t.Object(
        {
          connect: t.Array(
            t.Object(
              {
                id: t.String({ additionalProperties: false }),
              },
              { additionalProperties: false },
            ),
            { additionalProperties: false },
          ),
        },
        { additionalProperties: false },
      ),
    ),
  },
  { additionalProperties: false },
);

export const WalletRelationsInputUpdate = t.Partial(
  t.Object(
    {
      user: t.Object(
        {
          connect: t.Object(
            {
              id: t.String({ additionalProperties: false }),
            },
            { additionalProperties: false },
          ),
        },
        { additionalProperties: false },
      ),
      transactions: t.Partial(
        t.Object(
          {
            connect: t.Array(
              t.Object(
                {
                  id: t.String({ additionalProperties: false }),
                },
                { additionalProperties: false },
              ),
              { additionalProperties: false },
            ),
            disconnect: t.Array(
              t.Object(
                {
                  id: t.String({ additionalProperties: false }),
                },
                { additionalProperties: false },
              ),
              { additionalProperties: false },
            ),
          },
          { additionalProperties: false },
        ),
      ),
    },
    { additionalProperties: false },
  ),
);

export const WalletWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          balance: t.Integer(),
          userId: t.String(),
        },
        { additionalProperties: false },
      ),
    { $id: "Wallet" },
  ),
);

export const WalletWhereUnique = t.Recursive(
  (Self) =>
    t.Intersect(
      [
        t.Partial(
          t.Object(
            { id: t.String(), userId: t.String() },
            { additionalProperties: false },
          ),
          { additionalProperties: false },
        ),
        t.Union(
          [t.Object({ id: t.String() }), t.Object({ userId: t.String() })],
          { additionalProperties: false },
        ),
        t.Partial(
          t.Object({
            AND: t.Union([
              Self,
              t.Array(Self, { additionalProperties: false }),
            ]),
            NOT: t.Union([
              Self,
              t.Array(Self, { additionalProperties: false }),
            ]),
            OR: t.Array(Self, { additionalProperties: false }),
          }),
          { additionalProperties: false },
        ),
        t.Partial(
          t.Object(
            { id: t.String(), balance: t.Integer(), userId: t.String() },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "Wallet" },
);

export const WalletSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      balance: t.Boolean(),
      userId: t.Boolean(),
      user: t.Boolean(),
      transactions: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const WalletInclude = t.Partial(
  t.Object(
    { user: t.Boolean(), transactions: t.Boolean(), _count: t.Boolean() },
    { additionalProperties: false },
  ),
);

export const WalletOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      balance: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      userId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
    },
    { additionalProperties: false },
  ),
);

export const Wallet = t.Composite([WalletPlain, WalletRelations], {
  additionalProperties: false,
});

export const WalletInputCreate = t.Composite(
  [WalletPlainInputCreate, WalletRelationsInputCreate],
  { additionalProperties: false },
);

export const WalletInputUpdate = t.Composite(
  [WalletPlainInputUpdate, WalletRelationsInputUpdate],
  { additionalProperties: false },
);
