// Each number stands for one signal. A second press cancels the first.
const routes = [[5], [1, 9], [2, 4, 8], [1, 3, 5, 7, 9]]
export const stages = ['First light', 'Outer reefs', 'Cross current', 'Safe passage']

export function signals(number) {
  const cells = [number]
  if (number > 3) cells.push(number - 3)
  if (number < 7) cells.push(number + 3)
  if (number % 3 !== 1) cells.push(number - 1)
  if (number % 3 !== 0) cells.push(number + 1)
  return cells
}

export function board(stage, moves) {
  const needed = new Set(routes[stage])
  for (const number of moves) {
    if (needed.has(number)) needed.delete(number)
    else needed.add(number)
  }
  const dark = new Set()
  for (const number of needed) for (const cell of signals(number)) {
    if (dark.has(cell)) dark.delete(cell)
    else dark.add(cell)
  }
  return {dark, hint: needed.values().next().value, par: routes[stage].length}
}
