import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const ShippingRatePlain = t.Object(
  {
    id: t.String(),
    minWeightKg: t.Number(),
    maxWeightKg: t.Number(),
    price: t.Integer(),
    carrierId: t.String(),
  },
  { additionalProperties: false },
);

export const ShippingRateRelations = t.Object(
  {
    carrier: t.Object(
      { id: t.String(), name: t.String(), logoUrl: __nullable__(t.String()) },
      { additionalProperties: false },
    ),
  },
  { additionalProperties: false },
);

export const ShippingRatePlainInputCreate = t.Object(
  { minWeightKg: t.Number(), maxWeightKg: t.Number(), price: t.Integer() },
  { additionalProperties: false },
);

export const ShippingRatePlainInputUpdate = t.Object(
  {
    minWeightKg: t.Optional(t.Number()),
    maxWeightKg: t.Optional(t.Number()),
    price: t.Optional(t.Integer()),
  },
  { additionalProperties: false },
);

export const ShippingRateRelationsInputCreate = t.Object(
  {
    carrier: t.Object(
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

export const ShippingRateRelationsInputUpdate = t.Partial(
  t.Object(
    {
      carrier: t.Object(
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

export const ShippingRateWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          minWeightKg: t.Number(),
          maxWeightKg: t.Number(),
          price: t.Integer(),
          carrierId: t.String(),
        },
        { additionalProperties: false },
      ),
    { $id: "ShippingRate" },
  ),
);

export const ShippingRateWhereUnique = t.Recursive(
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
              minWeightKg: t.Number(),
              maxWeightKg: t.Number(),
              price: t.Integer(),
              carrierId: t.String(),
            },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "ShippingRate" },
);

export const ShippingRateSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      minWeightKg: t.Boolean(),
      maxWeightKg: t.Boolean(),
      price: t.Boolean(),
      carrierId: t.Boolean(),
      carrier: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const ShippingRateInclude = t.Partial(
  t.Object(
    { carrier: t.Boolean(), _count: t.Boolean() },
    { additionalProperties: false },
  ),
);

export const ShippingRateOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      minWeightKg: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      maxWeightKg: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      price: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      carrierId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
    },
    { additionalProperties: false },
  ),
);

export const ShippingRate = t.Composite(
  [ShippingRatePlain, ShippingRateRelations],
  { additionalProperties: false },
);

export const ShippingRateInputCreate = t.Composite(
  [ShippingRatePlainInputCreate, ShippingRateRelationsInputCreate],
  { additionalProperties: false },
);

export const ShippingRateInputUpdate = t.Composite(
  [ShippingRatePlainInputUpdate, ShippingRateRelationsInputUpdate],
  { additionalProperties: false },
);
