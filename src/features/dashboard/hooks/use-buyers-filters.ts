import { parseAsBoolean, parseAsStringLiteral, useQueryState } from "nuqs"

import { BUYERS_PERIODS } from "../api/buyers"

/** Period and DCA switch of the Buyers vs price card, kept in the URL */
export function useBuyersFilters() {
  const [period, setPeriod] = useQueryState(
    "buyers",
    parseAsStringLiteral(BUYERS_PERIODS).withDefault("dip")
  )
  const [oneTimeOnly, setOneTimeOnly] = useQueryState(
    "onetime",
    parseAsBoolean.withDefault(false)
  )
  return { period, setPeriod, oneTimeOnly, setOneTimeOnly }
}
