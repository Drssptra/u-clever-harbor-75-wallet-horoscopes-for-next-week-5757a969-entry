import { mkdirSync, writeFileSync, chmodSync } from "node:fs";

const entry =
  "Next week, Saturn enters your portfolio: your bags pump long enough for you to brag, then dump before you sell.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry + "\n", "utf8");
chmodSync("/output/entry.txt", 0o644);
