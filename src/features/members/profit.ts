export interface MemberProfit {
  /** Sats bought here and not sold here; 0 when they sold more */
  heldSats: number
  /** `heldSats` at today's price */
  heldValueLkr: number
  /** What they hold, plus LKR from their sales, minus what they paid */
  allTimeLkr: number
  /**
   * What they hold now against what it cost at their average buy price;
   * null when they hold nothing bought here
   */
  onBalanceLkr: number | null
  /** Sold more sats than they bought here (the rest came from elsewhere) */
  soldMoreThanBought: boolean
}

/**
 * Profit at `btcLkrRate` (LKR per BTC), from what the member bought and sold
 * here only: settled payments (`totalPaidLkr` includes fees) and completed
 * sales (`receivedLkr` is what was paid out). Sats that came from elsewhere
 * have no cost here. Display only: rounded when shown.
 */
export function memberProfit(
  member: {
    totalPaidLkr: number
    satoshis: number
    soldSatoshis: number
    receivedLkr: number
  },
  btcLkrRate: number
): MemberProfit {
  const heldSats = Math.max(0, member.satoshis - member.soldSatoshis)
  const heldValueLkr = (heldSats / 1e8) * btcLkrRate
  const costPerSat =
    member.satoshis > 0 ? member.totalPaidLkr / member.satoshis : 0
  return {
    heldSats,
    heldValueLkr,
    allTimeLkr: heldValueLkr + member.receivedLkr - member.totalPaidLkr,
    onBalanceLkr: heldSats > 0 ? heldValueLkr - heldSats * costPerSat : null,
    soldMoreThanBought: member.soldSatoshis > member.satoshis,
  }
}
