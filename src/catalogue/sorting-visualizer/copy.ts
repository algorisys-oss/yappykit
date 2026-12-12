import type { ToolCopy } from '../types';

/** Sorting Algorithm Visualizer: the copy for its own page. See ../types for why it lives here. */
const copy: ToolCopy = {
  "seoTitle": "Sorting Visualizer: Bubble, Quick, Merge, Heap Sort | YappyKit",
  "seoDescription": "Watch bubble, insertion, selection, merge, quick and heap sort move bars into order, step by step, with live counts of comparisons and moves for each one.",
  "heroTitle": "Sorting algorithm visualizer",
  "heroNote": "Pick an algorithm and watch it sort a row of bars, with each comparison and move highlighted. The counts show how much work each algorithm does on the same data.",
  "content": {
    "howItWorks": [
      "Each bar is a number, and its height is its value. Choose an algorithm and press Play to watch it put the bars in order from shortest to tallest. Bars being compared are highlighted in one colour and bars being moved in another, and the whole row turns green when it is sorted.",
      "The page runs the algorithm first and records every comparison and move, then plays the recording. That is why it can show the totals before the animation finishes, and why One step moves exactly one comparison or move at a time.",
      "Switching algorithm keeps the same bars, so you can compare them fairly. Quick sort on 100 bars needs around 700 comparisons; bubble sort needs several thousand. New random bars gives a fresh row.",
      "Six algorithms are included: bubble, insertion and selection sort, which take time proportional to n squared, and merge, quick and heap sort, which take time proportional to n log n."
    ],
    "steps": [
      "Choose an algorithm.",
      "Press Play, or One step to go a move at a time.",
      "Watch the counts of comparisons and moves.",
      "Switch algorithm to sort the same bars a different way, or make new random bars."
    ],
    "tips": [
      "Use 16 bars and Slow to follow each step of an algorithm.",
      "Use 100 bars to see the difference between n squared and n log n clearly.",
      "Try insertion sort right after another algorithm has sorted the bars: on sorted input it barely has to work.",
      "Merge sort writes into a copy, so it shows moves as bars taking new values rather than swaps."
    ],
    "faqs": [
      {
        "q": "Which sorting algorithm is fastest?",
        "a": "On random data, quick sort is usually fastest in practice, with merge sort and heap sort close behind. Bubble, insertion and selection sort are much slower on large inputs, though insertion sort is quick on data that is almost sorted."
      },
      {
        "q": "What do O(n²) and O(n log n) mean?",
        "a": "They describe how the work grows with the number of items. Doubling the items roughly quadruples the work for O(n²) algorithms, but only slightly more than doubles it for O(n log n) ones. That gap is what the counts show."
      },
      {
        "q": "Why does merge sort show no swaps?",
        "a": "Merge sort combines sorted halves by copying values into place, so each move is a write of a new value rather than a swap of two bars."
      },
      {
        "q": "Can I step through one move at a time?",
        "a": "Yes. Pause, then press One step. Each press shows one comparison or one move."
      }
    ]
  },
  "article": {
    "heading": "Six sorting algorithms, and why some do so much more work",
    "paragraphs": [
      "Sorting is one of the first problems taught in computer science because it is easy to state and has many solutions with very different costs. The usual way to measure an algorithm is to count its comparisons and moves as the input grows, which is exactly what the counters on this page do.",
      "Bubble sort repeatedly walks along the row and swaps neighbours that are out of order, so large values bubble to the end. Selection sort finds the smallest remaining value and puts it next. Insertion sort takes each value in turn and slides it back into place among those already sorted. All three take time proportional to the square of the number of items, written O(n²), so 100 items need thousands of comparisons.",
      "Merge sort splits the row into halves, sorts each half and merges them, doing about n log n comparisons. Quick sort picks a pivot, moves smaller values to its left and larger ones to its right, then sorts each side. It averages n log n too, and its simple inner loop makes it very fast in practice. Heap sort arranges the values into a heap, a tree where every parent is larger than its children, then repeatedly takes the largest off the top.",
      "The difference becomes obvious at 100 bars. Quick sort finishes in a few hundred comparisons while bubble sort needs several thousand, and the gap widens quickly with more data: at a million items it is the difference between a fraction of a second and hours. Insertion sort is the interesting exception, since on data that is already almost in order it does very little work.",
      "Real libraries combine these ideas. JavaScript engines and Python use Timsort, a mix of merge sort and insertion sort that takes advantage of runs already in order. C++ libraries often use introsort, which starts with quick sort and switches to heap sort if the pivots are going badly. Watching the simple versions makes it easier to see why those combinations work."
    ]
  }
};

export default copy;
