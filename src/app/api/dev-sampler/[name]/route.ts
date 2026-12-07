import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const ALLOWED_SAMPLER_FILES: Record<string, string> = {
  "chai_stall.glb": "chai_stall.glb",
  "plastic_stools.glb": "plastic_stools.glb",
  "matka_water_pot.glb": "matka_water_pot.glb",
  "lpg_cylinder.glb": "lpg_cylinder.glb",
};

/**
 * Serves IndianStreet_FreeSampler_v1.0 GLBs strictly in local development mode.
 * Production builds return 404 because the pack license prohibits publishing raw
 * source asset files in publicly downloadable repositories or static asset directories.
 */
export async function GET(
  _req: Request,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;

  if (name === "status") {
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.json({ available: false }, { status: 200 });
    }
    const dir = path.join(process.cwd(), "reference", "dev-sampler");
    const available = Object.values(ALLOWED_SAMPLER_FILES).every((file) =>
      fs.existsSync(path.join(dir, file))
    );
    return NextResponse.json(
      { available },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filename = ALLOWED_SAMPLER_FILES[name];
  if (!filename) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = path.join(process.cwd(), "reference", "dev-sampler", filename);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Asset missing" }, { status: 404 });
  }

  const buffer = fs.readFileSync(filePath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "model/gltf-binary",
      "Cache-Control": "no-store",
    },
  });
}
