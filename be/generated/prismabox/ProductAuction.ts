import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const ProductAuctionPlain = t.Object(
  {
    id: t.String(),
    productName: t.String(),
    description: __nullable__(t.String()),
    condition: __nullable__(t.String()),
    weightKg: t.Number(),
    categoryId: t.String(),
  },
  { additionalProperties: false },
);

export const ProductAuctionRelations = t.Object(
  {
    category: t.Object(
      { id: t.String(), name: t.String() },
      { additionalProperties: false },
    ),
    images: t.Array(
      t.Object(
        { id: t.String(), imageUrl: t.String(), productId: t.String() },
        { additionalProperties: false },
      ),
      { additionalProperties: false },
    ),
    auctions: t.Array(
      t.Object(
        {
          id: t.String(),
          startPrice: t.Integer(),
          currentPrice: t.Integer(),
          minBidStep: t.Integer(),
          startTime: t.Date(),
          endTime: t.Date(),
          status: t.Union(
            [
              t.Literal("PENDING"),
              t.Literal("ACTIVE"),
              t.Literal("ENDED"),
              t.Literal("CANCELLED"),
            ],
            { additionalProperties: false },
          ),
          productId: t.String(),
          sellerId: t.String(),
          createdAt: t.Date(),
          updatedAt: t.Date(),
        },
        { additionalProperties: false },
      ),
      { additionalProperties: false },
    ),
  },
  { additionalProperties: false },
);

export const ProductAuctionPlainInputCreate = t.Object(
  {
    productName: t.String(),
    description: t.Optional(__nullable__(t.String())),
    condition: t.Optional(__nullable__(t.String())),
    weightKg: t.Number(),
  },
  { additionalProperties: false },
);

export const ProductAuctionPlainInputUpdate = t.Object(
  {
    productName: t.Optional(t.String()),
    description: t.Optional(__nullable__(t.String())),
    condition: t.Optional(__nullable__(t.String())),
    weightKg: t.Optional(t.Number()),
  },
  { additionalProperties: false },
);

export const ProductAuctionRelationsInputCreate = t.Object(
  {
    category: t.Object(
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
    images: t.Optional(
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
    auctions: t.Optional(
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

export const ProductAuctionRelationsInputUpdate = t.Partial(
  t.Object(
    {
      category: t.Object(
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
      images: t.Partial(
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
      auctions: t.Partial(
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

export const ProductAuctionWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          productName: t.String(),
          description: t.String(),
          condition: t.String(),
          weightKg: t.Number(),
          categoryId: t.String(),
        },
        { additionalProperties: false },
      ),
    { $id: "ProductAuction" },
  ),
);

export const ProductAuctionWhereUnique = t.Recursive(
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
              productName: t.String(),
              description: t.String(),
              condition: t.String(),
              weightKg: t.Number(),
              categoryId: t.String(),
            },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "ProductAuction" },
);

export const ProductAuctionSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      productName: t.Boolean(),
      description: t.Boolean(),
      condition: t.Boolean(),
      weightKg: t.Boolean(),
      categoryId: t.Boolean(),
      category: t.Boolean(),
      images: t.Boolean(),
      auctions: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const ProductAuctionInclude = t.Partial(
  t.Object(
    {
      category: t.Boolean(),
      images: t.Boolean(),
      auctions: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const ProductAuctionOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      productName: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      description: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      condition: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      weightKg: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      categoryId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
    },
    { additionalProperties: false },
  ),
);

export const ProductAuction = t.Composite(
  [ProductAuctionPlain, ProductAuctionRelations],
  { additionalProperties: false },
);

export const ProductAuctionInputCreate = t.Composite(
  [ProductAuctionPlainInputCreate, ProductAuctionRelationsInputCreate],
  { additionalProperties: false },
);

export const ProductAuctionInputUpdate = t.Composite(
  [ProductAuctionPlainInputUpdate, ProductAuctionRelationsInputUpdate],
  { additionalProperties: false },
);
