"use client";
import { useEffect, useState, useCallback } from "react";
import { User, Calendar, Heart, Settings, Car, Star, Clock, ChevronRight, Trash2, Plus, RefreshCw } from "lucide-react";
import { cars } from "@/data/cars";
import Link from "next/link";

type Booking = {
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
  status: "Ожидает" | "Активно" | "Завершено";
  createdAt: string;
};

const favorites = [cars[2], cars[7], cars[9]];

function statusColor(s: string) {
  if (s === "Активно") return "var(--red-neon)";
  if (s === "Ожидает") return "#f59e0b";
  return "var(--text-muted)";
}
function statusBg(s: string) {
  if (s === "Активно") return "rgba(255,59,48,0.1)";
  if (s === "Ожидает") return "rgba(245,158,11,0.1)";
  return "rgba(255,255,255,0.05)";
}
function fmtDate(d: string) {
  if (!d) return "—";
  const dt = new Date(d.includes("T") ? d : d + "T00:00:00");
  return dt.toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" });
}

export default function ProfilePage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Ошибка загрузки");
      setBookings(data.bookings);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка соединения");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  async function handleDelete(id: string) {
    if (!confirm("Удалить бронирование?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  }

  const totalDays = bookings.reduce((s, b) => s + b.days, 0);

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh" }}>
      {/* ── Header ──────────────────────────────── */}
      <div style={{ background: "var(--black-2)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "56px 24px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap" }}>
          {/* Avatar */}
          <div style={{ width: 88, height: 88, borderRadius: "50%", background: "linear-gradient(135deg,var(--red),#8b0000)", display: "flex", alignItems: "center", justifyContent: "center", border: "3px solid rgba(255,59,48,0.3)", flexShrink: 0 }}>
            <User size={36} color="#fff" />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6, flexWrap: "wrap" }}>
              <h1 className="font-display" style={{ fontSize: 36, color: "var(--white)", letterSpacing: "0.04em" }}>
                АЛЕКСАНДР ПЕТРОВ
              </h1>
              <span className="tag tag-red"><Star size={10} />Premium клиент</span>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
              alexander.petrov@email.com · +7 (916) 123-45-67
            </p>
          </div>

          <button className="btn-outline" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Settings size={14} /> Редактировать профиль
          </button>
        </div>

        {/* Stats */}
        <div style={{ maxWidth: 1280, margin: "32px auto 0", display: "flex", gap: 32, flexWrap: "wrap", paddingTop: 32, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          {[
            { icon: Car, num: String(bookings.length), label: "Аренд всего" },
            { icon: Calendar, num: String(totalDays), label: "Дней аренды" },
            { icon: Heart, num: String(favorites.length), label: "В избранном" },
            { icon: Star, num: "4.9", label: "Ваш рейтинг" },
          ].map(({ icon: Icon, num, label }) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 42, height: 42, background: "rgba(255,59,48,0.08)", border: "1px solid rgba(255,59,48,0.15)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={16} style={{ color: "var(--red-neon)" }} />
              </div>
              <div>
                <p className="font-display" style={{ fontSize: 26, color: "var(--white)", letterSpacing: "0.02em" }}>{num}</p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Content ─────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "48px 24px", display: "grid", gridTemplateColumns: "1fr 340px", gap: 32, alignItems: "flex-start" }}>

        {/* Bookings list */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
            <div>
              <h2 className="font-display" style={{ fontSize: 28, color: "var(--white)", letterSpacing: "0.04em" }}>
                ИСТОРИЯ БРОНИРОВАНИЙ
              </h2>
              {/* SQLite badge */}
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Загружено из облачной БД</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={fetchBookings}
                className="btn-outline"
                style={{ padding: "9px 16px", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}
              >
                <RefreshCw size={13} /> Обновить
              </button>
              <Link href="/booking" className="btn-primary" style={{ textDecoration: "none", fontSize: 12, padding: "10px 20px", display: "flex", alignItems: "center", gap: 6 }}>
                <Plus size={14} /> Новое бронирование
              </Link>
            </div>
          </div>

          {/* States */}
          {loading ? (
            <div style={{ textAlign: "center", padding: 60 }}>
              <div style={{ width: 36, height: 36, border: "2px solid var(--red-neon)", borderTopColor: "transparent", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 0.8s linear infinite" }} />
              <p style={{ color: "var(--text-muted)", fontSize: 13 }}>Загружаем из базы данных...</p>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : error ? (
            <div style={{ padding: 32, background: "rgba(255,59,48,0.06)", border: "1px solid rgba(255,59,48,0.2)", borderRadius: 12, textAlign: "center" }}>
              <p style={{ color: "var(--red-neon)", marginBottom: 12, fontSize: 14 }}>{error}</p>
              <button onClick={fetchBookings} className="btn-outline" style={{ fontSize: 12 }}>
                Попробовать снова
              </button>
            </div>
          ) : bookings.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 24px", background: "var(--black-2)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12 }}>
              <Car size={40} style={{ color: "rgba(255,255,255,0.1)", margin: "0 auto 16px" }} />
              <p className="font-display" style={{ fontSize: 24, color: "rgba(255,255,255,0.2)", marginBottom: 10 }}>НЕТ БРОНИРОВАНИЙ</p>
              <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 24 }}>
                В базе данных пока нет бронирований
              </p>
              <Link href="/catalog" className="btn-primary" style={{ textDecoration: "none", fontSize: 13 }}>
                Выбрать автомобиль
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="card-hover"
                  style={{
                    background: "var(--black-2)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 12, padding: 24,
                    display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap",
                    opacity: deletingId === b.id ? 0.4 : 1,
                    transition: "opacity 0.2s",
                  }}
                >
                  {/* Car image */}
                  <div style={{ width: 120, height: 80, borderRadius: 8, overflow: "hidden", flexShrink: 0, background: "var(--black-3)" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.carImage} alt={b.carModel} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
                      <p style={{ color: "var(--text-muted)", fontSize: 11, letterSpacing: "0.06em", fontFamily: "monospace" }}>
                        {b.id}
                      </p>
                      <span
                        style={{
                          padding: "2px 10px", borderRadius: 100,
                          fontSize: 10, letterSpacing: "0.06em", textTransform: "uppercase",
                          background: statusBg(b.status), color: statusColor(b.status),
                          border: `1px solid ${statusColor(b.status)}30`,
                        }}
                      >
                        {b.status}
                      </span>
                    </div>

                    <h3 className="font-heading" style={{ fontSize: 16, color: "var(--white)", marginBottom: 8 }}>
                      {b.carBrand} {b.carModel}
                    </h3>

                    <div style={{ display: "flex", gap: 16, color: "var(--text-muted)", fontSize: 12, flexWrap: "wrap" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Calendar size={11} /> {fmtDate(b.startDate)} — {fmtDate(b.endDate)}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Clock size={11} /> {b.days} {b.days === 1 ? "день" : b.days < 5 ? "дня" : "дней"}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <User size={11} /> {b.fullName}
                      </span>
                    </div>

                    {b.comment && (
                      <p style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 6, fontStyle: "italic" }}>
                        «{b.comment}»
                      </p>
                    )}
                  </div>

                  {/* Price + actions */}
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <p className="font-display" style={{ fontSize: 22, color: "var(--white)", marginBottom: 8 }}>
                      {b.total.toLocaleString("ru-RU")} ₽
                    </p>
                    <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                      <Link
                        href={`/booking?carId=${b.carId}`}
                        style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--red-neon)", textDecoration: "none", fontSize: 12 }}
                      >
                        Повторить <ChevronRight size={12} />
                      </Link>
                      <button
                        onClick={() => handleDelete(b.id)}
                        disabled={deletingId === b.id}
                        style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.2)", cursor: "pointer", padding: 4, transition: "color 0.2s" }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--red-neon)"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.2)"; }}
                        title="Удалить"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: favorites + premium */}
        <div>
          <h2 className="font-display" style={{ fontSize: 28, color: "var(--white)", letterSpacing: "0.04em", marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            ИЗБРАННОЕ <Heart size={18} style={{ color: "var(--red-neon)" }} />
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 24 }}>
            {favorites.map((car) => (
              <div key={car.id} className="card-hover" style={{ background: "var(--black-2)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: 14, display: "flex", gap: 14, alignItems: "center" }}>
                <div style={{ width: 80, height: 56, borderRadius: 6, overflow: "hidden", flexShrink: 0, background: "var(--black-3)" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={car.image} alt={car.model} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: "var(--red-neon)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 3 }}>{car.brand}</p>
                  <p className="font-heading" style={{ fontSize: 13, color: "var(--white)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{car.model}</p>
                  <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 3 }}>{car.pricePerDay.toLocaleString("ru-RU")} ₽/сут</p>
                </div>
                <Link href={`/booking?carId=${car.id}`} className="btn-primary" style={{ padding: "7px 14px", fontSize: 11, textDecoration: "none", flexShrink: 0 }}>
                  Арендовать
                </Link>
              </div>
            ))}
          </div>

          {/* Premium */}
          <div style={{ padding: 24, background: "linear-gradient(135deg,rgba(192,57,43,0.2),rgba(139,0,0,0.15))", border: "1px solid rgba(255,59,48,0.2)", borderRadius: 12 }}>
            <Star size={20} style={{ color: "var(--red-neon)", marginBottom: 10 }} />
            <h3 className="font-heading" style={{ fontSize: 15, color: "var(--white)", marginBottom: 8 }}>Premium статус активен</h3>
            <p style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 16 }}>
              Скидка 10% на каждую аренду и приоритетное обслуживание 24/7.
            </p>
            <button className="btn-outline" style={{ width: "100%", justifyContent: "center", padding: "10px", fontSize: 12 }}>
              Условия программы
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
