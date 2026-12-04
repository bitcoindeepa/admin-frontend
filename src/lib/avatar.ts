import { Avatar, Style, type StyleDefinition } from "@dicebear/core"
import sprouts from "@dicebear/styles/sprouts.json"

/*
  The member app's profile pictures (DiceBear "Sprouts", CC0): the same seed
  draws the same sprout here as in the app. Palette is the app's: orange pot,
  teal plant, saffron / orange / maroon / flame blooms, no background.
*/
const PALETTE = {
  backgroundColor: [] as string[],
  bloomColor: ["ffbe2b", "ea7400", "8d183a", "e74126"],
  plantColor: ["00544f"],
  potColor: ["f8931a"],
}

const cache = new Map<string, string | null>()
let style: Style | undefined

/** SVG data URI for a seed (still, not animated), or null if it can't be drawn */
export function avatarUri(seed: string): string | null {
  if (cache.has(seed)) return cache.get(seed) ?? null
  let uri: string | null = null
  try {
    style ??= new Style(sprouts as StyleDefinition)
    uri = new Avatar(style, {
      seed,
      size: 128,
      borderRadius: 50,
      ...PALETTE,
      animationVariant: "none",
    }).toDataUri()
  } catch (e) {
    console.warn("avatar: could not render", e)
  }
  cache.set(seed, uri)
  return uri
}
