import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET all cars
export async function GET() {
  try {
    const { data, error } = await supabase
      .from("cars")
      .select("*")
      .order("id", { ascending: true });

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching cars:", error);
    return NextResponse.json(
      { error: "Failed to fetch cars" },
      { status: 500 },
    );
  }
}

// POST new car
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, brand, category, price, image, hp, acceleration, badge } =
      body;

    const { data, error } = await supabase
      .from("cars")
      .insert([
        {
          name,
          brand,
          category,
          price,
          image,
          hp,
          acceleration,
          badge,
        },
      ])
      .select();

    if (error) throw error;

    return NextResponse.json(data[0], { status: 201 });
  } catch (error) {
    console.error("Error creating car:", error);
    return NextResponse.json(
      { error: "Failed to create car" },
      { status: 500 },
    );
  }
}
