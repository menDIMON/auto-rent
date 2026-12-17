import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, sql } from "@/lib/db";
import { cars } from "@/data/cars";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSchema();
    const bookings = await sql`
      SELECT id, full_name AS "fullName", phone, email, car,
        car_id AS "carId", car_brand AS "carBrand", car_model AS "carModel",
        car_image AS "carImage", price_per_day AS "pricePerDay",
        TO_CHAR(start_date, 'YYYY-MM-DD') AS "startDate",
        TO_CHAR(end_date, 'YYYY-MM-DD') AS "endDate",
        days, total, comment, status, created_at AS "createdAt"
      FROM bookings ORDER BY created_at DESC
    `;
    return NextResponse.json({ bookings });
  } catch (err) {
    console.error("[GET /api/bookings]", err);
    return NextResponse.json({ error: "Не удалось загрузить бронирования" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fullName, phone, email, carId, carBrand, carModel, startDate, endDate, comment = "" } = body ?? {};
    const selectedCar = cars.find((item) => item.id === Number(carId));

    if (![fullName, phone, email, carBrand, carModel, startDate, endDate].every(
      (v) => typeof v === "string" && v.trim()
    ) || !Number.isInteger(Number(carId)) || !selectedCar) {
      return NextResponse.json({ error: "Заполните обязательные поля корректно" }, { status: 400 });
    }
    const start = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return NextResponse.json({ error: "Некорректные даты аренды" }, { status: 400 });
    }
    const days = Math.round((end.getTime() - start.getTime()) / 86400000);
    const total = selectedCar.pricePerDay * days;
    const id = `AR-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const car = `${selectedCar.brand} ${selectedCar.model}`;

    await ensureSchema();
    const rows = await sql`
      INSERT INTO bookings (id, full_name, phone, email, car, car_id, car_brand, car_model,
        car_image, price_per_day, start_date, end_date, days, total, comment, status)
      VALUES (${id}, ${fullName.trim()}, ${phone.trim()}, ${email.trim()}, ${car},
        ${selectedCar.id}, ${selectedCar.brand}, ${selectedCar.model},
        ${selectedCar.image}, ${selectedCar.pricePerDay},
        ${startDate}, ${endDate}, ${days}, ${total},
        ${typeof comment === "string" ? comment : ""}, 'Ожидает')
      RETURNING id, full_name AS "fullName", phone, email, car,
        car_id AS "carId", car_brand AS "carBrand", car_model AS "carModel",
        car_image AS "carImage", price_per_day AS "pricePerDay",
        TO_CHAR(start_date, 'YYYY-MM-DD') AS "startDate",
        TO_CHAR(end_date, 'YYYY-MM-DD') AS "endDate",
        days, total, comment, status, created_at AS "createdAt"
    `;
    return NextResponse.json({ booking: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/bookings]", err);
    return NextResponse.json({ error: "Не удалось создать бронирование" }, { status: 500 });
  }
}
