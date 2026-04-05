import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const AddressPlain = t.Object(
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
);

export const AddressRelations = t.Object(
  {
    user: t.Object(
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

export const AddressPlainInputCreate = t.Object(
  {
    houseNumber: t.String(),
    village: t.Optional(__nullable__(t.String())),
    alley: t.Optional(__nullable__(t.String())),
    road: t.Optional(__nullable__(t.String())),
    subDistrict: t.String(),
    district: t.String(),
    province: t.String(),
    postalCode: t.String(),
    country: t.Optional(t.String()),
    latitude: t.Optional(__nullable__(t.Number())),
    longitude: t.Optional(__nullable__(t.Number())),
  },
  { additionalProperties: false },
);

export const AddressPlainInputUpdate = t.Object(
  {
    houseNumber: t.Optional(t.String()),
    village: t.Optional(__nullable__(t.String())),
    alley: t.Optional(__nullable__(t.String())),
    road: t.Optional(__nullable__(t.String())),
    subDistrict: t.Optional(t.String()),
    district: t.Optional(t.String()),
    province: t.Optional(t.String()),
    postalCode: t.Optional(t.String()),
    country: t.Optional(t.String()),
    latitude: t.Optional(__nullable__(t.Number())),
    longitude: t.Optional(__nullable__(t.Number())),
  },
  { additionalProperties: false },
);

export const AddressRelationsInputCreate = t.Object(
  {
    user: t.Object(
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

export const AddressRelationsInputUpdate = t.Partial(
  t.Object(
    {
      user: t.Object(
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

export const AddressWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          houseNumber: t.String(),
          village: t.String(),
          alley: t.String(),
          road: t.String(),
          subDistrict: t.String(),
          district: t.String(),
          province: t.String(),
          postalCode: t.String(),
          country: t.String(),
          latitude: t.Number(),
          longitude: t.Number(),
          userId: t.String(),
          createdAt: t.Date(),
          updatedAt: t.Date(),
        },
        { additionalProperties: false },
      ),
    { $id: "Address" },
  ),
);

export const AddressWhereUnique = t.Recursive(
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
              houseNumber: t.String(),
              village: t.String(),
              alley: t.String(),
              road: t.String(),
              subDistrict: t.String(),
              district: t.String(),
              province: t.String(),
              postalCode: t.String(),
              country: t.String(),
              latitude: t.Number(),
              longitude: t.Number(),
              userId: t.String(),
              createdAt: t.Date(),
              updatedAt: t.Date(),
            },
            { additionalProperties: false },
          ),
        ),
      ],
      { additionalProperties: false },
    ),
  { $id: "Address" },
);

export const AddressSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      houseNumber: t.Boolean(),
      village: t.Boolean(),
      alley: t.Boolean(),
      road: t.Boolean(),
      subDistrict: t.Boolean(),
      district: t.Boolean(),
      province: t.Boolean(),
      postalCode: t.Boolean(),
      country: t.Boolean(),
      latitude: t.Boolean(),
      longitude: t.Boolean(),
      userId: t.Boolean(),
      user: t.Boolean(),
      orders: t.Boolean(),
      createdAt: t.Boolean(),
      updatedAt: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const AddressInclude = t.Partial(
  t.Object(
    { user: t.Boolean(), orders: t.Boolean(), _count: t.Boolean() },
    { additionalProperties: false },
  ),
);

export const AddressOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      houseNumber: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      village: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      alley: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      road: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      subDistrict: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      district: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      province: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      postalCode: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      country: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      latitude: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      longitude: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      userId: t.Union([t.Literal("asc"), t.Literal("desc")], {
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

export const Address = t.Composite([AddressPlain, AddressRelations], {
  additionalProperties: false,
});

export const AddressInputCreate = t.Composite(
  [AddressPlainInputCreate, AddressRelationsInputCreate],
  { additionalProperties: false },
);

export const AddressInputUpdate = t.Composite(
  [AddressPlainInputUpdate, AddressRelationsInputUpdate],
  { additionalProperties: false },
);
