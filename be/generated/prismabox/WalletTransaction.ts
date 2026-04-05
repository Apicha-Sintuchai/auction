import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const WalletTransactionPlain = t.Object(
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
      [t.Literal("PENDING"), t.Literal("APPROVED"), t.Literal("REJECTED")],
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
);

export const WalletTransactionRelations = t.Object(
  {
    wallet: t.Object(
      { id: t.String(), balance: t.Integer(), userId: t.String() },
      { additionalProperties: false },
    ),
  },
  { additionalProperties: false },
);

export const WalletTransactionPlainInputCreate = t.Object(
  {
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
    status: t.Optional(
      t.Union(
        [t.Literal("PENDING"), t.Literal("APPROVED"), t.Literal("REJECTED")],
        { additionalProperties: false },
      ),
    ),
    note: t.Optional(__nullable__(t.String())),
    slipUrl: t.Optional(__nullable__(t.String())),
    approvedBy: t.Optional(__nullable__(t.String())),
    approvedAt: t.Optional(__nullable__(t.Date())),
  },
  { additionalProperties: false },
);

export const WalletTransactionPlainInputUpdate = t.Object(
  {
    type: t.Optional(
      t.Union(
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
    ),
    amount: t.Optional(t.Integer()),
    balanceAfter: t.Optional(t.Integer()),
    status: t.Optional(
      t.Union(
        [t.Literal("PENDING"), t.Literal("APPROVED"), t.Literal("REJECTED")],
        { additionalProperties: false },
      ),
    ),
    note: t.Optional(__nullable__(t.String())),
    slipUrl: t.Optional(__nullable__(t.String())),
    approvedBy: t.Optional(__nullable__(t.String())),
    approvedAt: t.Optional(__nullable__(t.Date())),
  },
  { additionalProperties: false },
);

export const WalletTransactionRelationsInputCreate = t.Object(
  {
    wallet: t.Object(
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
  },
  { additionalProperties: false },
);

export const WalletTransactionRelationsInputUpdate = t.Partial(
  t.Object(
    {
      wallet: t.Object(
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
    },
    { additionalProperties: false },
  ),
);

export const WalletTransactionWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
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
          note: t.String(),
          slipUrl: t.String(),
          approvedBy: t.String(),
          approvedAt: t.Date(),
          walletId: t.String(),
          createdAt: t.Date(),
        },
        { additionalProperties: false },
      ),
    { $id: "WalletTransaction" },
  ),
);

export const WalletTransactionWhereUnique = t.Recursive(
  (Self) =>
    t.Intersect(
      [
        t.Partial(
          t.Object({ id: t.String() }, { additionalProperties: false }),
          { additionalProperties: false },
        ),
        t.Union([t.Object({ id: t.String() })], {
          additionalProperties: false,
        }),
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
              note: t.String(),
              slipUrl: t.String(),
              approvedBy: t.String(),
              approvedAt: t.Date(),
              walletId: t.String(),
              createdAt: t.Date(),
            },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "WalletTransaction" },
);

export const WalletTransactionSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      type: t.Boolean(),
      amount: t.Boolean(),
      balanceAfter: t.Boolean(),
      status: t.Boolean(),
      note: t.Boolean(),
      slipUrl: t.Boolean(),
      approvedBy: t.Boolean(),
      approvedAt: t.Boolean(),
      walletId: t.Boolean(),
      wallet: t.Boolean(),
      createdAt: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const WalletTransactionInclude = t.Partial(
  t.Object(
    {
      type: t.Boolean(),
      status: t.Boolean(),
      wallet: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const WalletTransactionOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      amount: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      balanceAfter: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      note: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      slipUrl: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      approvedBy: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      approvedAt: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      walletId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      createdAt: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
    },
    { additionalProperties: false },
  ),
);

export const WalletTransaction = t.Composite(
  [WalletTransactionPlain, WalletTransactionRelations],
  { additionalProperties: false },
);

export const WalletTransactionInputCreate = t.Composite(
  [WalletTransactionPlainInputCreate, WalletTransactionRelationsInputCreate],
  { additionalProperties: false },
);

export const WalletTransactionInputUpdate = t.Composite(
  [WalletTransactionPlainInputUpdate, WalletTransactionRelationsInputUpdate],
  { additionalProperties: false },
);
