// The worked example መዐቀኒ opens with when there is no draft: the first example of ግእዝ ጉባኤ ቃና
// in bet.json (ረቢ ሰገደ), its words, readings and counts, set into the checker's state.
export const EXAMPLE_METER = "geez";

export function exampleState(bet, empty) {
  const grid = bet.types.find((t) => t.id === "geez-gubae-qana").examples[0].grid;
  return empty.map((line, i) => ({
    ...line,
    // the cells of a ቤት are the checker's segments in order (s0 … s3)
    slots: Object.fromEntries(
      Object.entries(line.slots).map(([key, value], j) => {
        const [text, reading, count] = grid[i][j];
        return [key, { ...value, text, type: reading === "seyaf" ? "siyaf" : reading, count }];
      })
    ),
  }));
}

// The first words typed into the example: every other cell is emptied, so only what the
// learner wrote becomes their draft. empty: a fresh state of the same meter.
export const typedOverExample = (empty, lineIndex, slotKey, text) =>
  empty.map((line, i) => (i === lineIndex ? { ...line, slots: { ...line.slots, [slotKey]: { ...line.slots[slotKey], text } } } : line));
