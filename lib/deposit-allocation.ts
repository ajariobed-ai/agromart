export function allocateKobo(total: bigint, lines: { id: string; amountKobo: bigint }[]): Map<string, bigint> {
  const result = new Map<string, bigint>()
  const sum = lines.reduce((value, line) => value + line.amountKobo, BigInt(0))
  if (total < BigInt(0) || sum <= BigInt(0)) throw new Error('Cannot allocate an invalid payment total.')
  let assigned = BigInt(0)
  for (const line of lines) {
    const share = total * line.amountKobo / sum
    result.set(line.id, share)
    assigned += share
  }
  let remainder = total - assigned
  for (const line of [...lines].sort((a, b) => a.id.localeCompare(b.id))) {
    if (remainder <= BigInt(0)) break
    result.set(line.id, (result.get(line.id) ?? BigInt(0)) + BigInt(1))
    remainder -= BigInt(1)
  }
  return result
}
