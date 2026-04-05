import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const ClaimPlain = t.Object(
  {
    id: t.String(),
    description: t.String(),
    evidenceUrl: __nullable__(t.String()),
    status: t.Union(
      [t.Literal("PENDING"), t.Literal("APPROVED"), t.Literal("REJECTED")],
      { additionalProperties: false },
    ),
    orderId: t.String(),
    createdAt: t.Date(),
    updatedAt: t.Date(),
  },
  { additionalProperties: false },
);

export const ClaimRelations = t.Object(
  {
    order: t.Object(
      {
        id: t.String(),
        productPrice: t.Integer(),
        commissionFee: t.Integer(),
        shippingFee: t.Integer(),
        totalAmount: t.Integer(),
        status: t.Union(
          [
            t.Literal("PENDING"),
            t.Literal("CONFIRMED"),
            t.Literal("SHIPPED"),
            t.Literal("DELIVERED"),
            t.Literal("CANCELLED"),
          ],
          { additionalProperties: false },
        ),
        trackingNumber: __nullable__(t.String()),
        trackingUrl: __nullable__(t.String()),
        auctionId: t.String(),
        buyerId: t.String(),
        shippingAddressId: t.String(),
        carrierId: __nullable__(t.String()),
        createdAt: t.Date(),
        updatedAt: t.Date(),
      },
      { additionalProperties: false },
    ),
  },
  { additionalProperties: false },
);

export const ClaimPlainInputCreate = t.Object(
  {
    description: t.String(),
    evidenceUrl: t.Optional(__nullable__(t.String())),
    status: t.Optional(
      t.Union(
        [t.Literal("PENDING"), t.Literal("APPROVED"), t.Literal("REJECTED")],
        { additionalProperties: false },
      ),
    ),
  },
  { additionalProperties: false },
);

export const ClaimPlainInputUpdate = t.Object(
  {
    description: t.Optional(t.String()),
    evidenceUrl: t.Optional(__nullable__(t.String())),
    status: t.Optional(
      t.Union(
        [t.Literal("PENDING"), t.Literal("APPROVED"), t.Literal("REJECTED")],
        { additionalProperties: false },
      ),
    ),
  },
  { additionalProperties: false },
);

export const ClaimRelationsInputCreate = t.Object(
  {
    order: t.Object(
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

export const ClaimRelationsInputUpdate = t.Partial(
  t.Object(
    {
      order: t.Object(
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

export const ClaimWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          description: t.String(),
          evidenceUrl: t.String(),
          status: t.Union(
            [
              t.Literal("PENDING"),
              t.Literal("APPROVED"),
              t.Literal("REJECTED"),
            ],
            { additionalProperties: false },
          ),
          orderId: t.String(),
          createdAt: t.Date(),
          updatedAt: t.Date(),
        },
        { additionalProperties: false },
      ),
    { $id: "Claim" },
  ),
);

export const ClaimWhereUnique = t.Recursive(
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
              description: t.String(),
              evidenceUrl: t.String(),
              status: t.Union(
                [
                  t.Literal("PENDING"),
                  t.Literal("APPROVED"),
                  t.Literal("REJECTED"),
                ],
                { additionalProperties: false },
              ),
              orderId: t.String(),
              createdAt: t.Date(),
              updatedAt: t.Date(),
            },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "Claim" },
);

export const ClaimSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      description: t.Boolean(),
      evidenceUrl: t.Boolean(),
      status: t.Boolean(),
      orderId: t.Boolean(),
      order: t.Boolean(),
      createdAt: t.Boolean(),
      updatedAt: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const ClaimInclude = t.Partial(
  t.Object(
    { status: t.Boolean(), order: t.Boolean(), _count: t.Boolean() },
    { additionalProperties: false },
  ),
);

export const ClaimOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      description: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      evidenceUrl: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      orderId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      createdAt: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      updatedAt: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
    },
    { additionalProperties: false },
  ),
);

export const Claim = t.Composite([ClaimPlain, ClaimRelations], {
  additionalProperties: false,
});

export const ClaimInputCreate = t.Composite(
  [ClaimPlainInputCreate, ClaimRelationsInputCreate],
  { additionalProperties: false },
);

export const ClaimInputUpdate = t.Composite(
  [ClaimPlainInputUpdate, ClaimRelationsInputUpdate],
  { additionalProperties: false },
);
