import {
  parseAsInteger,
  parseAsNumberLiteral,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs"

import { PAGE_SIZES } from "@/components/data-table"

import { CEYPASS_STATUSES, SUBSCRIPTION_FILTERS } from "../types"

const filterParsers = {
  page: parseAsInteger.withDefault(1),
  pageSize: parseAsNumberLiteral(PAGE_SIZES).withDefault(20),
  ceypass: parseAsStringLiteral(CEYPASS_STATUSES),
  subscription: parseAsStringLiteral(SUBSCRIPTION_FILTERS),
  q: parseAsString,
  /** Member open in the details sheet */
  member: parseAsString,
}

/**
 * Members page filters, kept in the URL with a history entry per change
 * (searches replace the entry instead).
 */
export function useMemberFilters() {
  return useQueryStates(filterParsers, {
    clearOnDefault: true,
    history: "push",
  })
}
