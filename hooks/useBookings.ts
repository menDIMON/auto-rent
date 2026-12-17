"use client";
import { useState, useEffect, useCallback } from "react";

export type Booking = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  car: string;
  carId: number;
  carBrand: string;
  carModel: string;
  carImage: string;
  pricePerDay: number;
  startDate: string;
  endDate: string;
  days: number;
  total: number;
  comment: string;
  status: "Активно" | "Завершено" | "Ожидает";
  createdAt: string;
};

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      const res = await fetch("/api/bookings");
      if (!res.ok) throw new Error("Ошибка загрузки");
      const data = await res.json();
      setBookings(data.bookings ?? []);
    } catch (e) {
      setError("Не удалось загрузить бронирования");
      console.error(e);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const addBooking = useCallback(
    async (payload: Omit<Booking, "id" | "createdAt" | "status" | "car">) => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Ошибка бронирования");
      }
      const data = await res.json();
      setBookings((prev) => [data.booking, ...prev]);
      return data.booking as Booking;
    },
    []
  );

  const removeBooking = useCallback(async (id: string) => {
    const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Ошибка удаления");
    setBookings((prev) => prev.filter((b) => b.id !== id));
  }, []);

  return { bookings, addBooking, removeBooking, loaded, error, refetch: fetchBookings };
}
