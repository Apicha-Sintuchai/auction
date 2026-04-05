import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const BidPlain = t.Object(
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
);

export const BidRelations = t.Object(
  {
    auction: t.Object(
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
    bidder: t.Object(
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
  },
  { additionalProperties: false },
);

export const BidPlainInputCreate = t.Object(
  { amount: t.Integer(), maxAmount: t.Optional(__nullable__(t.Integer())) },
  { additionalProperties: false },
);

export const BidPlainInputUpdate = t.Object(
  {
    amount: t.Optional(t.Integer()),
    maxAmount: t.Optional(__nullable__(t.Integer())),
  },
  { additionalProperties: false },
);

export const BidRelationsInputCreate = t.Object(
  {
    auction: t.Object(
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
    bidder: t.Object(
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

export const BidRelationsInputUpdate = t.Partial(
  t.Object(
    {
      auction: t.Object(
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
      bidder: t.Object(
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

export const BidWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          amount: t.Integer(),
          isAutoBid: t.Boolean(),
          maxAmount: t.Integer(),
          auctionId: t.String(),
          bidderId: t.String(),
          createdAt: t.Date(),
        },
        { additionalProperties: false },
      ),
    { $id: "Bid" },
  ),
);

export const BidWhereUnique = t.Recursive(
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
              amount: t.Integer(),
              isAutoBid: t.Boolean(),
              maxAmount: t.Integer(),
              auctionId: t.String(),
              bidderId: t.String(),
              createdAt: t.Date(),
            },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "Bid" },
);

export const BidSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      amount: t.Boolean(),
      isAutoBid: t.Boolean(),
      maxAmount: t.Boolean(),
      auctionId: t.Boolean(),
      auction: t.Boolean(),
      bidderId: t.Boolean(),
      bidder: t.Boolean(),
      createdAt: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const BidInclude = t.Partial(
  t.Object(
    { auction: t.Boolean(), bidder: t.Boolean(), _count: t.Boolean() },
    { additionalProperties: false },
  ),
);

export const BidOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      amount: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      isAutoBid: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      maxAmount: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      auctionId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      bidderId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      createdAt: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
    },
    { additionalProperties: false },
  ),
);

export const Bid = t.Composite([BidPlain, BidRelations], {
  additionalProperties: false,
});

export const BidInputCreate = t.Composite(
  [BidPlainInputCreate, BidRelationsInputCreate],
  { additionalProperties: false },
);

export const BidInputUpdate = t.Composite(
  [BidPlainInputUpdate, BidRelationsInputUpdate],
  { additionalProperties: false },
);
