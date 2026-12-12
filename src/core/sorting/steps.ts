/**
 * Sorting algorithms written as a list of steps, so a page can play them
 * back: each comparison, swap and write, in order. Recording first and
 * playing afterwards keeps the algorithms plain loops, and lets the page
 * show the totals before the animation has finished.
 */

export type Step = { kind: 'compare'; i: number; j: number } | { kind: 'swap'; i: number; j: number } | { kind: 'set'; i: number; value: number };

export const ALGORITHMS = {
  bubble: { name: 'Bubble sort', complexity: 'O(n²)' },
  insertion: { name: 'Insertion sort', complexity: 'O(n²)' },
  selection: { name: 'Selection sort', complexity: 'O(n²)' },
  merge: { name: 'Merge sort', complexity: 'O(n log n)' },
  quick: { name: 'Quick sort', complexity: 'O(n log n) average' },
  heap: { name: 'Heap sort', complexity: 'O(n log n)' },
} as const;
export type Algorithm = keyof typeof ALGORITHMS;

export interface Recording {
  steps: Step[];
  comparisons: number;
  writes: number;
}

export function applyStep(a: number[], s: Step): void {
  if (s.kind === 'swap') [a[s.i], a[s.j]] = [a[s.j]!, a[s.i]!];
  else if (s.kind === 'set') a[s.i] = s.value;
}

export function sortSteps(algo: Algorithm, input: readonly number[]): Recording {
  const a = [...input];
  const steps: Step[] = [];
  const less = (i: number, j: number) => {
    steps.push({ kind: 'compare', i, j });
    return a[i]! < a[j]!;
  };
  const swap = (i: number, j: number) => {
    steps.push({ kind: 'swap', i, j });
    [a[i], a[j]] = [a[j]!, a[i]!];
  };
  const set = (i: number, value: number) => {
    steps.push({ kind: 'set', i, value });
    a[i] = value;
  };
  const n = a.length;

  switch (algo) {
    case 'bubble':
      for (let end = n - 1; end > 0; end--) {
        let swapped = false;
        for (let i = 0; i < end; i++) {
          if (less(i + 1, i)) {
            swap(i, i + 1);
            swapped = true;
          }
        }
        if (!swapped) break;
      }
      break;
    case 'insertion':
      for (let i = 1; i < n; i++) for (let j = i; j > 0 && less(j, j - 1); j--) swap(j, j - 1);
      break;
    case 'selection':
      for (let i = 0; i < n - 1; i++) {
        let min = i;
        for (let j = i + 1; j < n; j++) if (less(j, min)) min = j;
        if (min !== i) swap(i, min);
      }
      break;
    case 'merge': {
      const merge = (lo: number, mid: number, hi: number) => {
        const left = a.slice(lo, mid);
        const right = a.slice(mid, hi);
        let i = 0;
        let j = 0;
        let k = lo;
        while (i < left.length && j < right.length) {
          // Compare the two heads where they sit in the array now, so the highlight is on real bars.
          steps.push({ kind: 'compare', i: lo + i + j, j: mid + j });
          if (right[j]! < left[i]!) set(k++, right[j++]!);
          else set(k++, left[i++]!);
        }
        while (i < left.length) set(k++, left[i++]!);
        while (j < right.length) set(k++, right[j++]!);
      };
      for (let width = 1; width < n; width *= 2) for (let lo = 0; lo < n - width; lo += 2 * width) merge(lo, lo + width, Math.min(lo + 2 * width, n));
      break;
    }
    case 'quick': {
      // Lomuto partition with the middle element moved to the end as pivot, so sorted input is not the worst case.
      const sort = (lo: number, hi: number) => {
        if (lo >= hi) return;
        const mid = (lo + hi) >> 1;
        if (mid !== hi) swap(mid, hi);
        let p = lo;
        for (let i = lo; i < hi; i++) {
          if (less(i, hi)) {
            if (i !== p) swap(i, p);
            p++;
          }
        }
        if (p !== hi) swap(p, hi);
        sort(lo, p - 1);
        sort(p + 1, hi);
      };
      sort(0, n - 1);
      break;
    }
    case 'heap': {
      const down = (i: number, size: number) => {
        for (;;) {
          const l = 2 * i + 1;
          const r = l + 1;
          let big = i;
          if (l < size && less(big, l)) big = l;
          if (r < size && less(big, r)) big = r;
          if (big === i) return;
          swap(i, big);
          i = big;
        }
      };
      for (let i = (n >> 1) - 1; i >= 0; i--) down(i, n);
      for (let end = n - 1; end > 0; end--) {
        swap(0, end);
        down(0, end);
      }
      break;
    }
  }
  const comparisons = steps.filter((s) => s.kind === 'compare').length;
  return { steps, comparisons, writes: steps.length - comparisons };
}

export function randomArray(n: number, random: () => number = Math.random): number[] {
  return Array.from({ length: n }, () => 5 + Math.floor(random() * 96));
}
