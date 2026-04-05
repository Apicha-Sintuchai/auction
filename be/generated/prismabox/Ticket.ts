import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const TicketPlain = t.Object(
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
);

export const TicketRelations = t.Object(
  {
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
  },
  { additionalProperties: false },
);

export const TicketPlainInputCreate = t.Object(
  {
    subject: t.String(),
    message: t.String(),
    status: t.Optional(
      t.Union(
        [t.Literal("OPEN"), t.Literal("IN_PROGRESS"), t.Literal("CLOSED")],
        { additionalProperties: false },
      ),
    ),
  },
  { additionalProperties: false },
);

export const TicketPlainInputUpdate = t.Object(
  {
    subject: t.Optional(t.String()),
    message: t.Optional(t.String()),
    status: t.Optional(
      t.Union(
        [t.Literal("OPEN"), t.Literal("IN_PROGRESS"), t.Literal("CLOSED")],
        { additionalProperties: false },
      ),
    ),
  },
  { additionalProperties: false },
);

export const TicketRelationsInputCreate = t.Object(
  {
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
  },
  { additionalProperties: false },
);

export const TicketRelationsInputUpdate = t.Partial(
  t.Object(
    {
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
    },
    { additionalProperties: false },
  ),
);

export const TicketWhere = t.Partial(
  t.Recursive(
    (Self) =>
      t.Object(
        {
          AND: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          NOT: t.Union([Self, t.Array(Self, { additionalProperties: false })]),
          OR: t.Array(Self, { additionalProperties: false }),
          id: t.String(),
          subject: t.String(),
          message: t.String(),
          status: t.Union(
            [t.Literal("OPEN"), t.Literal("IN_PROGRESS"), t.Literal("CLOSED")],
            { additionalProperties: false },
          ),
          orderId: t.String(),
          userId: t.String(),
          createdAt: t.Date(),
          updatedAt: t.Date(),
        },
        { additionalProperties: false },
      ),
    { $id: "Ticket" },
  ),
);

export const TicketWhereUnique = t.Recursive(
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
              subject: t.String(),
              message: t.String(),
              status: t.Union(
                [
                  t.Literal("OPEN"),
                  t.Literal("IN_PROGRESS"),
                  t.Literal("CLOSED"),
                ],
                { additionalProperties: false },
              ),
              orderId: t.String(),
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
  { $id: "Ticket" },
);

export const TicketSelect = t.Partial(
  t.Object(
    {
      id: t.Boolean(),
      subject: t.Boolean(),
      message: t.Boolean(),
      status: t.Boolean(),
      orderId: t.Boolean(),
      order: t.Boolean(),
      userId: t.Boolean(),
      user: t.Boolean(),
      createdAt: t.Boolean(),
      updatedAt: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const TicketInclude = t.Partial(
  t.Object(
    {
      status: t.Boolean(),
      order: t.Boolean(),
      user: t.Boolean(),
      _count: t.Boolean(),
    },
    { additionalProperties: false },
  ),
);

export const TicketOrderBy = t.Partial(
  t.Object(
    {
      id: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      subject: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      message: t.Union([t.Literal("asc"), t.Literal("desc")], {
        additionalProperties: false,
      }),
      orderId: t.Union([t.Literal("asc"), t.Literal("desc")], {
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

export const Ticket = t.Composite([TicketPlain, TicketRelations], {
  additionalProperties: false,
});

export const TicketInputCreate = t.Composite(
  [TicketPlainInputCreate, TicketRelationsInputCreate],
  { additionalProperties: false },
);

export const TicketInputUpdate = t.Composite(
  [TicketPlainInputUpdate, TicketRelationsInputUpdate],
  { additionalProperties: false },
);
