import { NextResponse } from "next/server";
import { dbConnect, isUsingFallback, LocalModels } from "../../../lib/db";
import { Design as MongoDesign } from "../../../lib/models";

function getDesignModel() {
  return isUsingFallback() ? LocalModels.Design : MongoDesign;
}

export async function GET() {
  try {
    await dbConnect();
    const Design = getDesignModel();
    const designs = await Design.find({});
    return NextResponse.json(designs);
  } catch (error) {
    console.error("Designs GET error:", error);
    return NextResponse.json({ error: "Database query error" }, { status: 500 });
  }
}
