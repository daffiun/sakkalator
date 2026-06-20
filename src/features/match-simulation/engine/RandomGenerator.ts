export class RandomGenerator {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed >>> 0;
  }

  next(): number {
    this.seed =
      (this.seed * 1664525 + 1013904223) >>>
      0;

    return this.seed / 4294967296;
  }

  between(
    minimum: number,
    maximum: number,
  ): number {
    return (
      minimum +
      this.next() * (maximum - minimum)
    );
  }

  chance(probability: number): boolean {
    return this.next() < probability;
  }

  pick<T>(items: T[]): T {
    if (items.length === 0) {
      throw new Error(
        "Cannot pick from an empty array",
      );
    }

    const index = Math.floor(
      this.next() * items.length,
    );

    return items[index];
  }
}
