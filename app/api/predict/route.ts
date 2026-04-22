import { NextRequest, NextResponse } from "next/server";
import * as ort from "onnxruntime-node";
import path from "path";

let session: ort.InferenceSession | null = null;

async function getSession() {
  if (!session) {
    const modelPath = path.join(process.cwd(), "model", "xgb_asteroid_model.onnx");
    session = await ort.InferenceSession.create(modelPath);
  }
  return session;
}

export async function POST(req: NextRequest) {
  try {
    const { features } = await req.json();
    if (!Array.isArray(features)) {
      return NextResponse.json({ error: "Features must be an array" }, { status: 400 });
    }
    const inputTensor = new ort.Tensor("float32", Float32Array.from(features), [1, features.length]);
    const sess = await getSession();
    const feeds = { float_input: inputTensor }; // Adjust input name if needed
    const results = await sess.run(feeds);
    // Adjust output key as per your ONNX model
    const output = results.label?.data?.[0] ?? results.output?.data?.[0];
    return NextResponse.json({ is_potentially_hazardous_asteroid: Boolean(output) });
  } catch (err) {
    return NextResponse.json({ error: "Prediction failed", details: String(err) }, { status: 500 });
  }
}
