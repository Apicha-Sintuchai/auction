import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const OrderPlain = t.Object(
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
);

export const OrderRelations = t.Object(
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
    buyer: t.Object(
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
    shippingAddress: t.Object(
      {
        id: t.String(),
        houseNumber: t.String(),
        village: __nullable__(t.String()),
        alley: __nullable__(t.String()),
        road: __nullable__(t.String()),
        subDistrict: t.String(),
        district: t.String(),
        province: t.String(),
        postalCode: t.String(),
        country: t.String(),
        latitude: __nullable__(t.Number()),
        longitude: __nullable__(t.Number()),
        userId: t.String(),
        createdAt: t.Date(),
        updatedAt: t.Date(),
      },
      { additionalProperties: false },
    ),
    carrier: __nullable__(
      t.Object(
        { id: t.String(), name: t.String(), logoUrl: __nullable__(t.String()) },
        { additionalProperties: false },
      ),
    ),
    tickets: t.Array(
      t.Object(
        {
          id: t.String(),
          subject: t.String(),
          message: t.String(),
          status: t.Union(
            [t.Literal("OPEN"), t.Literal("IN_PROGRESS"), t.Literal("CLOSED")],
            { additionalProperties: false },
          ),
          orderId: __nullable__(t.String()),
          userId: t.String(),
          createdAt: t.Date(),
          updatedAt: t.Date(),
        },
        { additionalProperties: false },
      ),
      { additionalProperties: false },
    ),
    claims: t.Array(
      t.Object(
        {
          id: t.String(),
          description: t.String(),
          evidenceUrl: __nullable__(t.String()),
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
      { additionalProperties: false },
    ),
  },
  { additionalProperties: false },
);

export const OrderPlainInputCreate = t.Object(
  {
    productPrice: t.Integer(),
    commissionFee: t.Integer(),
    shippingFee: t.Integer(),
    totalAmount: t.Integer(),
    status: t.Optional(
      t.Union(
        [
          t.Literal("PENDING"),
          t.Literal("CONFIRMED"),
          t.Literal("SHIPPED"),
          t.Literal("DELIVERED"),
          t.Literal("CANCELLED"),
        ],
        { additionalProperties: false },
      ),
    ),
    trackingNumber: t.Optional(__nullable__(t.String())),
    trackingUrl: t.Optional(__nullable__(t.String())),
  },
  { additionalProperties: false },
);

export const OrderPlainInputUpdate = t.Object(
  {
    productPrice: t.Optional(t.Integer()),
    commissionFee: t.Optional(t.Integer()),
    shippingFee: t.Optional(t.Integer()),
    totalAmount: t.Optional(t.Integer()),
    status: t.Optional(
      t.Union(
        [
          t.Literal("PENDING"),
          t.Literal("CONFIRMED"),
          t.Literal("SHIPPED"),
          t.Literal("DELIVERED"),
          t.Literal("CANCELLED"),
        ],
        { additionalProperties: false },
      ),
    ),
    trackingNumber: t.Optional(__nullable__(t.String())),
    trackingUrl: t.Optional(__nullable__(t.String())),
  },
  { additionalProperties: false },
);

export const OrderRelationsInputCreate = t.Object(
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
    buyer: t.Object(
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
    shippingAddress: t.Object(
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
    carrier: t.Optional(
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
    tickets: t.Optional(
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
    claims: t.Optional(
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

export const OrderRelationsInputUpdate = t.Partial(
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
      buyer: t.Object(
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
      shippingAddress: t.Object(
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
      carrier: t.Partial(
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
      tickets: t.Partial(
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
      claims: t.Partial(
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

export const OrderWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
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
          trackingNumber: t.String(),
          trackingUrl: t.String(),
          auctionId: t.String(),
          buyerId: t.String(),
          shippingAddressId: t.String(),
          carrierId: t.String(),
          createdAt: t.Date(),
          updatedAt: t.Date(),
        },
        { additionalProperties: false },
      ),
    { $id: "Order" },
  ),
);

export const OrderWhereUnique = t.Recursive(
  (Self) =>
    t.Intersect(
      [
        t.Partial(
          t.Object(
            { id: t.String(), auctionId: t.String() },
            { additionalProperties: false },
          ),
          { additionalProperties: false },
        ),
        t.Union(
          [t.Object({ id: t.String() }), t.Object({ auctionId: t.String() })],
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
              trackingNumber: t.String(),
              trackingUrl: t.String(),
              auctionId: t.String(),
              buyerId: t.String(),
              shippingAddressId: t.String(),
              carrierId: t.String(),
              createdAt: t.Date(),
              updatedAt: t.Date(),
            },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "Order" },
);

export const OrderSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      productPrice: t.Boolean(),
      commissionFee: t.Boolean(),
      shippingFee: t.Boolean(),
      totalAmount: t.Boolean(),
      status: t.Boolean(),
      trackingNumber: t.Boolean(),
      trackingUrl: t.Boolean(),
      auctionId: t.Boolean(),
      auction: t.Boolean(),
      buyerId: t.Boolean(),
      buyer: t.Boolean(),
      shippingAddressId: t.Boolean(),
      shippingAddress: t.Boolean(),
      carrierId: t.Boolean(),
      carrier: t.Boolean(),
      tickets: t.Boolean(),
      claims: t.Boolean(),
      createdAt: t.Boolean(),
      updatedAt: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const OrderInclude = t.Partial(
  t.Object(
    {
      status: t.Boolean(),
      auction: t.Boolean(),
      buyer: t.Boolean(),
      shippingAddress: t.Boolean(),
      carrier: t.Boolean(),
      tickets: t.Boolean(),
      claims: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const OrderOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      productPrice: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      commissionFee: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      shippingFee: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      totalAmount: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      trackingNumber: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      trackingUrl: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      auctionId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      buyerId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      shippingAddressId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      carrierId: t.Union([t.Literal("asc"), t.Literal("desc")], {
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

export const Order = t.Composite([OrderPlain, OrderRelations], {
  additionalProperties: false,
});

export const OrderInputCreate = t.Composite(
  [OrderPlainInputCreate, OrderRelationsInputCreate],
  { additionalProperties: false },
);

export const OrderInputUpdate = t.Composite(
  [OrderPlainInputUpdate, OrderRelationsInputUpdate],
  { additionalProperties: false },
);
