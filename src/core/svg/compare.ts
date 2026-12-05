/**
 * Did two renders of a picture come out the same?
 *
 * Compared premultiplied, so a fully transparent pixel matches any other
 * fully transparent pixel whatever colour it nominally holds. The tolerance
 * absorbs antialiasing: rounding a coordinate by a thousandth of a pixel can
 * move an edge pixel's coverage by a few levels without anything visible
 * changing.
 */
export function pixelDifference(a: Uint8ClampedArray, b: Uint8ClampedArray, tolerance = 32): { differing: number; total: number } {
  const total = Math.min(a.length, b.length) / 4;
  let differing = 0;
  for (let i = 0; i < total * 4; i += 4) {
    const aa = a[i + 3]!;
    const ba = b[i + 3]!;
    let worst = Math.abs(aa - ba);
    for (let c = 0; c < 3; c++) worst = Math.max(worst, Math.abs((a[i + c]! * aa - b[i + c]! * ba) / 255));
    if (worst > tolerance) differing++;
  }
  return { differing, total };
}
