import { createParser, useQueryState } from "nuqs"

import { ANALYTICS_RANGES, type AnalyticsRange } from "../types"

const parseAsRange = createParser<AnalyticsRange>({
  parse: (value) =>
    ANALYTICS_RANGES.find((range) => String(range) === value) ?? null,
  serialize: String,
})

/** Chart range, kept in the URL (?range=7|30|90|all). */
export function useAnalyticsRange() {
  return useQueryState("range", parseAsRange.withDefault(30))
}
