import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const CommissionRatePlain = t.Object(
  {
    id: t.String(),
    percentage: t.Number(),
    effectiveFrom: t.Date(),
    isActive: t.Boolean(),
  },
  { additionalProperties: false },
);

export const CommissionRateRelations = t.Object(
  {},
  { additionalProperties: false },
);

export const CommissionRatePlainInputCreate = t.Object(
  {
    percentage: t.Number(),
    effectiveFrom: t.Optional(t.Date()),
    isActive: t.Optional(t.Boolean()),
  },
  { additionalProperties: false },
);

export const CommissionRatePlainInputUpdate = t.Object(
  {
    percentage: t.Optional(t.Number()),
    effectiveFrom: t.Optional(t.Date()),
    isActive: t.Optional(t.Boolean()),
  },
  { additionalProperties: false },
);

export const CommissionRateRelationsInputCreate = t.Object(
  {},
  { additionalProperties: false },
);

export const CommissionRateRelationsInputUpdate = t.Partial(
  t.Object({}, { additionalProperties: false }),
);

export const CommissionRateWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          percentage: t.Number(),
          effectiveFrom: t.Date(),
          isActive: t.Boolean(),
        },
        { additionalProperties: false },
      ),
    { $id: "CommissionRate" },
  ),
);

export const CommissionRateWhereUnique = t.Recursive(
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
              percentage: t.Number(),
              effectiveFrom: t.Date(),
              isActive: t.Boolean(),
            },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "CommissionRate" },
);

export const CommissionRateSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      percentage: t.Boolean(),
      effectiveFrom: t.Boolean(),
      isActive: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const CommissionRateInclude = t.Partial(
  t.Object({ _count: t.Boolean() }, { additionalProperties: false }),
);

export const CommissionRateOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      percentage: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      effectiveFrom: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      isActive: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
    },
    { additionalProperties: false },
  ),
);

export const CommissionRate = t.Composite(
  [CommissionRatePlain, CommissionRateRelations],
  { additionalProperties: false },
);

export const CommissionRateInputCreate = t.Composite(
  [CommissionRatePlainInputCreate, CommissionRateRelationsInputCreate],
  { additionalProperties: false },
);

export const CommissionRateInputUpdate = t.Composite(
  [CommissionRatePlainInputUpdate, CommissionRateRelationsInputUpdate],
  { additionalProperties: false },
);
