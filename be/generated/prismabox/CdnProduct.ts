import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const CdnProductPlain = t.Object(
  { id: t.String(), imageUrl: t.String(), productId: t.String() },
  { additionalProperties: false },
);

export const CdnProductRelations = t.Object(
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
  },
  { additionalProperties: false },
);

export const CdnProductPlainInputCreate = t.Object(
  { imageUrl: t.String() },
  { additionalProperties: false },
);

export const CdnProductPlainInputUpdate = t.Object(
  { imageUrl: t.Optional(t.String()) },
  { additionalProperties: false },
);

export const CdnProductRelationsInputCreate = t.Object(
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
  },
  { additionalProperties: false },
);

export const CdnProductRelationsInputUpdate = t.Partial(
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
    },
    { additionalProperties: false },
  ),
);

export const CdnProductWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          imageUrl: t.String(),
          productId: t.String(),
        },
        { additionalProperties: false },
      ),
    { $id: "CdnProduct" },
  ),
);

export const CdnProductWhereUnique = t.Recursive(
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
            { id: t.String(), imageUrl: t.String(), productId: t.String() },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "CdnProduct" },
);

export const CdnProductSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      imageUrl: t.Boolean(),
      productId: t.Boolean(),
      product: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const CdnProductInclude = t.Partial(
  t.Object(
    { product: t.Boolean(), _count: t.Boolean() },
    { additionalProperties: false },
  ),
);

export const CdnProductOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      imageUrl: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      productId: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
    },
    { additionalProperties: false },
  ),
);

export const CdnProduct = t.Composite([CdnProductPlain, CdnProductRelations], {
  additionalProperties: false,
});

export const CdnProductInputCreate = t.Composite(
  [CdnProductPlainInputCreate, CdnProductRelationsInputCreate],
  { additionalProperties: false },
);

export const CdnProductInputUpdate = t.Composite(
  [CdnProductPlainInputUpdate, CdnProductRelationsInputUpdate],
  { additionalProperties: false },
);
