import { readFile, writeFile, realpath } from "node:fs/promises";
import path from "node:path";
import validator from "gltf-validator";
import { fileURLToPath } from "node:url";

export async function validateModel(input) {
  const source = await realpath(input);
  const root = path.dirname(source);
  return validator.validateBytes(new Uint8Array(await readFile(source)), {
    uri: path.basename(source),
    maxIssues: 1000,
    externalResourceFunction: async (uri) => {
      const decoded = decodeURIComponent(uri);
      if (/^[a-z][a-z0-9+.-]*:/i.test(decoded) || path.isAbsolute(decoded) ||
          decoded.includes("\\") || decoded.includes("\0"))
        throw Error("Only local relative asset resources are allowed.");
      const candidate = await realpath(path.resolve(root, decoded));
      if (!candidate.startsWith(root + path.sep)) throw Error("Resource outside model directory.");
      return new Uint8Array(await readFile(candidate));
    }
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [input, output] = process.argv.slice(2);
    if (!input) throw Error("Usage: npm run model:validate -- model.glb [report.json]");
    if (output && path.resolve(output) === path.resolve(input)) throw Error("Output must not overwrite input.");
    const result = await validateModel(input);
    const summary = { errors: result.issues.numErrors, warnings: result.issues.numWarnings,
      infos: result.issues.numInfos, hints: result.issues.numHints, info: result.info };
    if (output) await writeFile(output, JSON.stringify(result, null, 2) + "\n", {flag:"wx"});
    console.log(JSON.stringify(summary, null, 2));
    if (summary.errors) process.exitCode = 1;
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
