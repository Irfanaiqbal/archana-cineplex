import { spawn } from "node:child_process";
spawn(
  "next",
  [
    "dev",
    "--webpack",
    ...process.argv
      .slice(2)
      .filter((x) => x !== "--strictPort")
      .map((x) => (x === "--host" ? "--hostname" : x)),
  ],
  { stdio: "inherit" },
);
