import { spawn } from "node:child_process";
const port = process.argv.indexOf("--port");
const child = spawn(
  "node",
  [
    "node_modules/next/dist/bin/next",
    "dev",
    "--webpack",
    "-H",
    "127.0.0.1",
    "-p",
    port < 0 ? "3000" : process.argv[port + 1],
  ],
  { stdio: "inherit" },
);
process.on("SIGTERM", () => child.kill());
