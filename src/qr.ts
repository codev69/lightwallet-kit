const EC_LENGTH = [
  10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
]
const EC_BLOCKS = [
  1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35,
  37, 38, 40, 43, 45, 47, 49,
]
const MAX_VERSION = 40

const MASKS: Array<(x: number, y: number) => number> = [
  (x, y) => (x + y) % 2,
  (_, y) => y % 2,
  (x) => x % 3,
  (x, y) => (x + y) % 3,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
  (x, y) => ((x * y) % 2) + ((x * y) % 3),
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
]

function codewordCount(version: number): number {
  let modules = (16 * version + 128) * version + 64
  if (version > 1) {
    const count = Math.floor(version / 7) + 2
    modules -= (25 * count - 10) * count - 55
    if (version > 6) modules -= 36
  }
  return modules >> 3
}

const dataLength = (version: number) =>
  codewordCount(version) - EC_LENGTH[version - 1] * EC_BLOCKS[version - 1]

const headerBits = (version: number) => (version < 10 ? 12 : 20)

function createField() {
  const exp: number[] = []
  const log: number[] = []
  let value = 1
  for (let power = 0; power < 255; power += 1) {
    exp[power] = value
    log[value] = power
    value = value > 127 ? (value * 2) ^ 285 : value * 2
  }
  const multiply = (a: number, b: number) => (a && b ? exp[(log[a] + log[b]) % 255] : 0)
  return { exp, multiply }
}

function errorCorrection(blocks: number[][], length: number): number[][] {
  const { exp, multiply } = createField()
  let generator = [1]
  for (let power = 0; power < length; power += 1) {
    const next = [...generator, 0]
    generator.forEach((coefficient, index) => {
      next[index + 1] ^= multiply(coefficient, exp[power])
    })
    generator = next
  }
  return blocks.map((block) => {
    const rest = [...block, ...new Array<number>(length).fill(0)]
    block.forEach((_, start) => {
      const factor = rest[start]
      generator.forEach((coefficient, index) => {
        rest[start + index] ^= multiply(coefficient, factor)
      })
    })
    return rest.slice(block.length)
  })
}

function encode(bytes: Uint8Array, version: number): number[] {
  const capacity = dataLength(version)
  const bits: number[] = []
  const push = (value: number, length: number) => {
    for (let bit = length - 1; bit >= 0; bit -= 1) bits.push((value >>> bit) & 1)
  }
  push(4, 4)
  push(bytes.length, headerBits(version) - 4)
  bytes.forEach((byte) => push(byte, 8))
  push(0, Math.min(4, capacity * 8 - bits.length))
  while (bits.length % 8) bits.push(0)

  const codewords: number[] = []
  for (let start = 0; start < bits.length; start += 8) {
    codewords.push(parseInt(bits.slice(start, start + 8).join(''), 2))
  }
  for (let pad = 236; codewords.length < capacity; pad ^= 253) codewords.push(pad)

  const blockCount = EC_BLOCKS[version - 1]
  const shortLength = Math.floor(capacity / blockCount)
  const shortBlocks = blockCount - (capacity % blockCount)
  const blocks: number[][] = []
  for (let index = 0, start = 0; index < blockCount; index += 1) {
    const length = index < shortBlocks ? shortLength : shortLength + 1
    blocks.push(codewords.slice(start, start + length))
    start += length
  }

  const interleave = (lists: number[][]) =>
    lists[lists.length - 1].flatMap((_, column) => lists.flatMap((list) => list.slice(column, column + 1)))
  return [...interleave(blocks), ...interleave(errorCorrection(blocks, EC_LENGTH[version - 1]))]
}

function alignmentCenters(version: number): number[] {
  if (version === 1) return []
  const count = Math.floor(version / 7) + 2
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2
  const last = version * 4 + 10
  return [6, ...Array.from({ length: count - 1 }, (_, index) => last - step * (count - 2 - index))]
}

function withRemainder(value: number, length: number, polynomial: number): number {
  let rest = value << length
  for (let bit = 31 - Math.clz32(rest); bit >= length; bit = 31 - Math.clz32(rest)) {
    rest ^= polynomial << (bit - length)
    if (!rest) break
  }
  return (value << length) | rest
}

function penalty(rows: boolean[][]): number {
  const size = rows.length
  const columns = rows.map((_, x) => rows.map((row) => row[x]))
  let score = 0
  let dark = 0
  for (const line of [...rows, ...columns]) {
    const text = line.map(Number).join('')
    for (const run of text.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2
    score += 40 * (text.match(/(?=00001011101|10111010000)/g) ?? []).length
  }
  rows.forEach((row, y) =>
    row.forEach((module, x) => {
      if (module) dark += 1
      const square = [row[x + 1], rows[y + 1]?.[x], rows[y + 1]?.[x + 1]]
      if (square.every((other) => other === module)) score += 3
    }),
  )
  return score + Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10
}

function draw(codewords: number[], version: number): boolean[][] {
  const size = version * 4 + 17
  const rows = Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
  const fixed = Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
  const set = (x: number, y: number, module: boolean) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return
    rows[y][x] = module
    fixed[y][x] = true
  }
  const drawRings = (centerX: number, centerY: number, radius: number, light: number[]) => {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        set(centerX + dx, centerY + dy, !light.includes(Math.max(Math.abs(dx), Math.abs(dy))))
      }
    }
  }
  const drawFormat = (mask: number) => {
    const bits = withRemainder(mask, 10, 0x537) ^ 0x5412
    for (let index = 0; index < 15; index += 1) {
      const module = ((bits >>> index) & 1) === 1
      if (index < 8) {
        set(8, index < 6 ? index : index + 1, module)
        set(size - 1 - index, 8, module)
      } else {
        set(index === 8 ? 7 : 14 - index, 8, module)
        set(8, size - 15 + index, module)
      }
    }
    set(8, size - 8, true)
  }

  for (let index = 0; index < size; index += 1) {
    set(6, index, index % 2 === 0)
    set(index, 6, index % 2 === 0)
  }
  drawRings(3, 3, 4, [2, 4])
  drawRings(size - 4, 3, 4, [2, 4])
  drawRings(3, size - 4, 4, [2, 4])
  const centers = alignmentCenters(version)
  const last = centers.length - 1
  centers.forEach((y, row) =>
    centers.forEach((x, column) => {
      const onFinder = (row === 0 && (column === 0 || column === last)) || (row === last && column === 0)
      if (!onFinder) drawRings(x, y, 2, [1])
    }),
  )
  if (version > 6) {
    const bits = withRemainder(version, 12, 0x1f25)
    for (let index = 0; index < 18; index += 1) {
      const module = ((bits >>> index) & 1) === 1
      const near = Math.floor(index / 3)
      const far = size - 11 + (index % 3)
      set(near, far, module)
      set(far, near, module)
    }
  }
  drawFormat(0)

  let position = 0
  let upward = true
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5
    for (let step = 0; step < size; step += 1) {
      const y = upward ? size - 1 - step : step
      for (const x of [right, right - 1]) {
        if (fixed[y][x]) continue
        rows[y][x] = (((codewords[position >> 3] ?? 0) >>> (7 - (position & 7))) & 1) === 1
        position += 1
      }
    }
    upward = !upward
  }

  let best = rows
  let bestScore = Infinity
  MASKS.forEach((isKept, mask) => {
    drawFormat(mask)
    const masked = rows.map((row, y) => row.map((module, x) => (fixed[y][x] || isKept(x, y) ? module : !module)))
    const score = penalty(masked)
    if (score < bestScore) {
      best = masked
      bestScore = score
    }
  })
  return best
}

export function createQrMatrix(text: string): boolean[][] | null {
  const bytes = new TextEncoder().encode(text)
  for (let version = 1; version <= MAX_VERSION; version += 1) {
    if (headerBits(version) + bytes.length * 8 <= dataLength(version) * 8) {
      return draw(encode(bytes, version), version)
    }
  }
  return null
}
