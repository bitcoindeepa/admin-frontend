import {
  parseAsInteger,
  parseAsNumberLiteral,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { PAGE_SIZES } from "@/components/data-table"

import { SELL_STATUSES } from "../types"

const filterParsers = {
  page: parseAsInteger.withDefault(1),
  pageSize: parseAsNumberLiteral(PAGE_SIZES).withDefault(20),
  status: parseAsStringLiteral(SELL_STATUSES),
  from: parseAsString,
  to: parseAsString,
  q: parseAsString,
  /** Sale open in the details sheet */
  sale: parseAsString,
}

/** Sells page filters, kept in the URL like the Transactions page's. */
export function useSellFilters() {
  return useQueryStates(filterParsers, {
    clearOnDefault: true,
    history: "push",
  })
}
