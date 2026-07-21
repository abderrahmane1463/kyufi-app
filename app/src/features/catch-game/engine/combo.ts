import { COMBO_CATCHES_PER_TIER, MAX_COMBO_MULTIPLIER } from "@/features/catch-game/engine/constants";

/**
 * Tracks consecutive good catches. A miss or a bad-item hit resets it to
 * zero — the multiplier rewards sustained accuracy, not raw volume.
 */
export class ComboTracker {
  private count = 0;
  private max = 0;

  registerCatch(): { combo: number; multiplier: number; tierJustIncreased: boolean } {
    const previousMultiplier = this.multiplier;
    this.count += 1;
    this.max = Math.max(this.max, this.count);
    const multiplier = this.multiplier;
    return { combo: this.count, multiplier, tierJustIncreased: multiplier > previousMultiplier };
  }

  reset(): void {
    this.count = 0;
  }

  get combo(): number {
    return this.count;
  }

  get maxCombo(): number {
    return this.max;
  }

  get multiplier(): number {
    return Math.min(MAX_COMBO_MULTIPLIER, 1 + Math.floor(this.count / COMBO_CATCHES_PER_TIER));
  }
}
