/** Round axis values from 0 to at least max, in at most five steps: 0, 500, 1000, 1500 for 1234. */
export function axisTicks(max: number): number[] {
  if (max <= 0) return [0, 1];
  const rough = max / 5;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((candidate) => candidate >= rough)!;
  const count = Math.ceil(max / step);
  // Multiplying floats leaves tails such as 0.30000000000000004.
  return Array.from({ length: count + 1 }, (_, i) => Number((i * step).toPrecision(12)));
}
