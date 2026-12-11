export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function minutes(value: number) {
  return `${value} ${value === 1 ? 'minute' : 'minutes'}`;
}
