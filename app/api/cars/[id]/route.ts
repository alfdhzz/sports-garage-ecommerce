import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

interface Params {
  params: {
    id: string;
  };
}

// PUT update car
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = params;
    const body = await request.json();
    const { name, brand, category, price, image, hp, acceleration, badge } =
      body;

    const { data, error } = await supabase
      .from("cars")
      .update({
        name,
        brand,
        category,
        price,
        image,
        hp,
        acceleration,
        badge,
      })
      .eq("id", id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return NextResponse.json({ error: "Car not found" }, { status: 404 });
    }

    return NextResponse.json(data[0]);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update car" },
      { status: 500 },
    );
  }
}

// DELETE car
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = params;

    const { error } = await supabase.from("cars").delete().eq("id", id);

    if (error) throw error;

    return NextResponse.json({ message: "Car deleted successfully" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete car" },
      { status: 500 },
    );
  }
}
