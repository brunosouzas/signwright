// Vitest configuration: unit and integration tests under test/, run in Node.
// No test loads fonts or Remotion's renderer (React components render only
// through react-dom/server), so the suite needs no browser and no network
// (design §5 and §6).
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    environment: "node",
  },
});
