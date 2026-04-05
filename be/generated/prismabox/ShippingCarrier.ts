import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const ShippingCarrierPlain = t.Object(
  { id: t.String(), name: t.String(), logoUrl: __nullable__(t.String()) },
  { additionalProperties: false },
);

export const ShippingCarrierRelations = t.Object(
  {
    rates: t.Array(
      t.Object(
        {
          id: t.String(),
          minWeightKg: t.Number(),
          maxWeightKg: t.Number(),
          price: t.Integer(),
          carrierId: t.String(),
        },
        { additionalProperties: false },
      ),
      { additionalProperties: false },
    ),
    orders: t.Array(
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
      { additionalProperties: false },
    ),
  },
  { additionalProperties: false },
);

export const ShippingCarrierPlainInputCreate = t.Object(
  { name: t.String(), logoUrl: t.Optional(__nullable__(t.String())) },
  { additionalProperties: false },
);

export const ShippingCarrierPlainInputUpdate = t.Object(
  {
    name: t.Optional(t.String()),
    logoUrl: t.Optional(__nullable__(t.String())),
  },
  { additionalProperties: false },
);

export const ShippingCarrierRelationsInputCreate = t.Object(
  {
    rates: t.Optional(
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
    orders: t.Optional(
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

export const ShippingCarrierRelationsInputUpdate = t.Partial(
  t.Object(
    {
      rates: t.Partial(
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
      orders: t.Partial(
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

export const ShippingCarrierWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          name: t.String(),
          logoUrl: t.String(),
        },
        { additionalProperties: false },
      ),
    { $id: "ShippingCarrier" },
  ),
);

export const ShippingCarrierWhereUnique = t.Recursive(
  (Self) =>
    t.Intersect(
      [
        t.Partial(
          t.Object(
            { id: t.String(), name: t.String() },
            { additionalProperties: false },
          ),
          { additionalProperties: false },
        ),
        t.Union(
          [t.Object({ id: t.String() }), t.Object({ name: t.String() })],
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
            { id: t.String(), name: t.String(), logoUrl: t.String() },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "ShippingCarrier" },
);

export const ShippingCarrierSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      name: t.Boolean(),
      logoUrl: t.Boolean(),
      rates: t.Boolean(),
      orders: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const ShippingCarrierInclude = t.Partial(
  t.Object(
    { rates: t.Boolean(), orders: t.Boolean(), _count: t.Boolean() },
    { additionalProperties: false },
  ),
);

export const ShippingCarrierOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      name: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      logoUrl: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
    },
    { additionalProperties: false },
  ),
);

export const ShippingCarrier = t.Composite(
  [ShippingCarrierPlain, ShippingCarrierRelations],
  { additionalProperties: false },
);

export const ShippingCarrierInputCreate = t.Composite(
  [ShippingCarrierPlainInputCreate, ShippingCarrierRelationsInputCreate],
  { additionalProperties: false },
);

export const ShippingCarrierInputUpdate = t.Composite(
  [ShippingCarrierPlainInputUpdate, ShippingCarrierRelationsInputUpdate],
  { additionalProperties: false },
);
