// Can a phone read the code at the print size and the scan distance?
export default {
  id: "shrink",

  // A printer with 300 dots per inch needs 4 dots for a clean square.
  passes: async ({ view, reads, squareMm }) => squareMm >= (4 * 25.4) / 300 && reads(view),
};
