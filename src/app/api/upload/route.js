import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Convert buffer to Base64 Data URI
    const fileBase64 = buffer.toString("base64");
    const dataURI = `data:${file.type};base64,${fileBase64}`;

    // Upload to Cloudinary
    const uploadResponse = await cloudinary.uploader.upload(dataURI, {
      folder: "printing_clothes",
    });

    return NextResponse.json({ 
      success: true, 
      url: uploadResponse.secure_url 
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to upload file to Cloudinary" 
    }, { status: 500 });
  }
}
