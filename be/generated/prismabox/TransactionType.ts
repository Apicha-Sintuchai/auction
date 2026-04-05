import { t } from "elysia";

import { __transformDate__ } from "./__transformDate__";

import { __nullable__ } from "./__nullable__";

export const TransactionType = t.Union(
  [
    t.Literal("DEPOSIT"),
    t.Literal("WITHDRAWAL"),
    t.Literal("BID_HOLD"),
    t.Literal("BID_REFUND"),
    t.Literal("PAYMENT"),
    t.Literal("COMMISSION"),
  ],
  { additionalProperties: false },
);
