import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, sql } from "@/lib/db";

export const runtime = "nodejs";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await ensureSchema();
    const rows = await sql`DELETE FROM bookings WHERE id = ${id} RETURNING id`;
    if (rows.length === 0) return NextResponse.json({ error: "Бронирование не найдено" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/bookings/:id]", err);
    return NextResponse.json({ error: "Ошибка удаления" }, { status: 500 });
  }
}
