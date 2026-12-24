/* Lets `node --test` load the app's TypeScript as it is written: "@/…" paths and imports without an extension. */
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = fileURLToPath(new URL("../src/", import.meta.url));

function sourceFile(specifier, parentUrl) {
  const isAlias = specifier.startsWith("@/");
  if (!isAlias && !(specifier.startsWith(".") && parentUrl?.endsWith(".ts"))) return null;
  const base = isAlias ? resolvePath(SRC, specifier.slice(2)) : resolvePath(dirname(fileURLToPath(parentUrl)), specifier);
  return [`${base}.ts`, resolvePath(base, "index.ts")].find((file) => existsSync(file)) ?? null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    const file = sourceFile(specifier, context.parentURL);
    return file ? { url: pathToFileURL(file).href, format: "module-typescript", shortCircuit: true } : nextResolve(specifier, context);
  },
});
