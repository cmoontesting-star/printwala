import { NextResponse } from "next/server";
import { dbConnect, isUsingFallback, LocalModels } from "../../../lib/db";
import { Category as MongoCategory } from "../../../lib/models";

function getCategory() {
  return isUsingFallback() ? LocalModels.Category : MongoCategory;
}

export async function GET() {
  try {
    await dbConnect();
    const Category = getCategory();
    const categories = await Category.find({});
    return NextResponse.json(categories);
  } catch (error) {
    console.error("Categories GET error:", error);
    return NextResponse.json({ error: "Database query error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const Category = getCategory();
    const body = await req.json();
    const { name, colorClass, borderClass, svgIcon } = body;

    if (!name) {
      return NextResponse.json({ error: "Missing required field (name)" }, { status: 400 });
    }

    const exists = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, "i") } });
    if (exists) {
      return NextResponse.json({ error: "Category already exists" }, { status: 400 });
    }

    const defaultColorClass = "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white";
    const defaultBorderClass = "hover:border-indigo-500 hover:shadow-indigo-50/50";

    const newCategory = await Category.create({
      name,
      colorClass: colorClass || defaultColorClass,
      borderClass: borderClass || defaultBorderClass,
      svgIcon: svgIcon || ""
    });

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error) {
    console.error("Categories POST error:", error);
    return NextResponse.json({ error: "Database insert error" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await dbConnect();
    const Category = getCategory();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing category id parameter" }, { status: 400 });
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Category deleted", deleted });
  } catch (error) {
    console.error("Categories DELETE error:", error);
    return NextResponse.json({ error: "Database delete error" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await dbConnect();
    const Category = getCategory();
    const body = await req.json();
    const { id, name, colorClass, borderClass, svgIcon } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing category id parameter" }, { status: 400 });
    }

    const updated = await Category.findByIdAndUpdate(
      id,
      {
        name,
        colorClass: colorClass || "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white",
        borderClass: borderClass || "hover:border-indigo-500 hover:shadow-indigo-50/50",
        svgIcon: svgIcon || ""
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Categories PUT error:", error);
    return NextResponse.json({ error: "Database update error" }, { status: 500 });
  }
}
