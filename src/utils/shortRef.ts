// Kitchen parcel labels: the kitchen writes this on the bag and the driver app shows the same text in large type.
// It must match shortRef in Frontend-Delivery services/delivery/stopView.ts exactly; shortRef.test.ts repeats its test cases.
// No O/0 or I/1/L confusion on a label or a screen.
const LOOK_ALIKE: Record<string, string> = { "0": "D", O: "D", "1": "T", I: "T", L: "T" };

/** Last four letters or digits of the order id, upper-case, look-alikes mapped, with a leading #. */
export function shortRef(orderId: string): string {
  const tail = String(orderId || "").replace(/[^a-z0-9]/gi, "").slice(-4).toUpperCase();
  return `#${tail.replace(/[01OIL]/g, (c) => LOOK_ALIKE[c])}`;
}
