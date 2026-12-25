import validator from "gltf-validator";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { inspect, dedup } from "@gltf-transform/functions";
import draco from "draco3dgltf";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import { validateModel } from "./validate-model.mjs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const [command, input, output] = process.argv.slice(2);
if (!["inspect","optimize"].includes(command) || !input || (command==="optimize" && !output))
  throw Error("Usage: model-sdk.mjs inspect model.glb | optimize model.glb output.glb");
if (command==="optimize" && (path.extname(input).toLowerCase()!==".glb" || path.extname(output).toLowerCase()!==".glb"))
  throw Error("Optimization is limited to GLB input/output, preserving original.");
const validation = await validateModel(input);
if (validation.issues.numErrors) throw Error("Model has glTF errors; validate and fix first.");
// Only allow self-contained files so the SDK cannot follow external filesystem references.
const bytes = await readFile(input);
if (path.extname(input).toLowerCase()!==".glb") {
  if (command!=="inspect") throw Error("GLB only");
  console.log(JSON.stringify({validator:validation.info,issues:validation.issues},null,2));
} else {
  await MeshoptDecoder.ready; await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "draco3d.decoder":await draco.createDecoderModule(),
    "draco3d.encoder":await draco.createEncoderModule(),
    "meshopt.decoder":MeshoptDecoder, "meshopt.encoder":MeshoptEncoder
  });
  const doc = await io.readBinary(new Uint8Array(bytes));
  if (command==="inspect") console.log(JSON.stringify(inspect(doc),null,2));
  else {
    if (path.resolve(input)===path.resolve(output)) throw Error("Output must differ from input.");
    const before=bytes.length;
    // Conservative dedup only: aggressive simplify, compression and resampling require separate rig/loader tests.
    await doc.transform(dedup());
    const optimized=await io.writeBinary(doc);
    const afterValidation=await validator.validateBytes(optimized, {maxIssues:1000});
    if (afterValidation.issues.numErrors) throw Error("Optimized model failed validation; output was not written.");
    await writeFile(output,optimized,{flag:"wx"});
    console.log(JSON.stringify({beforeBytes:before,afterBytes:optimized.length,operation:"dedup",output},null,2));
  }
}
