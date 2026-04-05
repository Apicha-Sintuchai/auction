import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const AuctionPlain = t.Object(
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
);

export const AuctionRelations = t.Object(
  {
    product: t.Object(
      {
        id: t.String(),
        productName: t.String(),
        description: __nullable__(t.String()),
        condition: __nullable__(t.String()),
        weightKg: t.Number(),
        categoryId: t.String(),
      },
      { additionalProperties: false },
    ),
    seller: t.Object(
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
    bids: t.Array(
      t.Object(
        {
          id: t.String(),
          amount: t.Integer(),
          isAutoBid: t.Boolean(),
          maxAmount: __nullable__(t.Integer()),
          auctionId: t.String(),
          bidderId: t.String(),
          createdAt: t.Date(),
        },
        { additionalProperties: false },
      ),
      { additionalProperties: false },
    ),
    order: __nullable__(
      t.Object(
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
    ),
  },
  { additionalProperties: false },
);

export const AuctionPlainInputCreate = t.Object(
  {
    startPrice: t.Integer(),
    currentPrice: t.Integer(),
    minBidStep: t.Optional(t.Integer()),
    startTime: t.Date(),
    endTime: t.Date(),
    status: t.Optional(
      t.Union(
        [
          t.Literal("PENDING"),
          t.Literal("ACTIVE"),
          t.Literal("ENDED"),
          t.Literal("CANCELLED"),
        ],
        { additionalProperties: false },
      ),
    ),
  },
  { additionalProperties: false },
);

export const AuctionPlainInputUpdate = t.Object(
  {
    startPrice: t.Optional(t.Integer()),
    currentPrice: t.Optional(t.Integer()),
    minBidStep: t.Optional(t.Integer()),
    startTime: t.Optional(t.Date()),
    endTime: t.Optional(t.Date()),
    status: t.Optional(
      t.Union(
        [
          t.Literal("PENDING"),
          t.Literal("ACTIVE"),
          t.Literal("ENDED"),
          t.Literal("CANCELLED"),
        ],
        { additionalProperties: false },
      ),
    ),
  },
  { additionalProperties: false },
);

export const AuctionRelationsInputCreate = t.Object(
  {
    product: t.Object(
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
    seller: t.Object(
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
    bids: t.Optional(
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
    order: t.Optional(
      t.Object(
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
    ),
  },
  { additionalProperties: false },
);

export const AuctionRelationsInputUpdate = t.Partial(
  t.Object(
    {
      product: t.Object(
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
      seller: t.Object(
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
      bids: t.Partial(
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
      order: t.Partial(
        t.Object(
          {
            connect: t.Object(
              {
                id: t.String({ additionalProperties: false }),
              },
              { additionalProperties: false },
            ),
            disconnect: t.Boolean(),
          },
          { additionalProperties: false },
        ),
      ),
    },
    { additionalProperties: false },
  ),
);

export const AuctionWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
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
    { $id: "Auction" },
  ),
);

export const AuctionWhereUnique = t.Recursive(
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
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "Auction" },
);

export const AuctionSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      startPrice: t.Boolean(),
      currentPrice: t.Boolean(),
      minBidStep: t.Boolean(),
      startTime: t.Boolean(),
      endTime: t.Boolean(),
      status: t.Boolean(),
      productId: t.Boolean(),
      product: t.Boolean(),
      sellerId: t.Boolean(),
      seller: t.Boolean(),
      bids: t.Boolean(),
      order: t.Boolean(),
      createdAt: t.Boolean(),
      updatedAt: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const AuctionInclude = t.Partial(
  t.Object(
    {
      status: t.Boolean(),
      product: t.Boolean(),
      seller: t.Boolean(),
      bids: t.Boolean(),
      order: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const AuctionOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      startPrice: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      currentPrice: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      minBidStep: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      startTime: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      endTime: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      productId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      sellerId: t.Union([t.Literal("asc"), t.Literal("desc")], {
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

export const Auction = t.Composite([AuctionPlain, AuctionRelations], {
  additionalProperties: false,
});

export const AuctionInputCreate = t.Composite(
  [AuctionPlainInputCreate, AuctionRelationsInputCreate],
  { additionalProperties: false },
);

export const AuctionInputUpdate = t.Composite(
  [AuctionPlainInputUpdate, AuctionRelationsInputUpdate],
  { additionalProperties: false },
);
