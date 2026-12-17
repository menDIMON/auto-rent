"use client";
import { useState, use, useMemo } from "react";
import Link from "next/link";
import { cars } from "@/data/cars";
import {
  Calendar, User, Phone, Mail, MessageSquare,
  ChevronLeft, CheckCircle, Car, Settings, Fuel, Users, Clock,
} from "lucide-react";

type Params = { slug: string };

function dayWord(n: number) {
  if (n % 10 === 1 && n % 100 !== 11) return "день";
  if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return "дня";
  return "дней";
}

export default function BookingSlugPage({ params }: { params: Promise<Params> }) {
  const { slug } = use(params);

  const car = cars.find((c) => c.slug === slug);

  const [form, setForm] = useState({ name: "", phone: "", email: "", startDate: "", endDate: "", comment: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const today = new Date().toISOString().split("T")[0];

  const days = useMemo(() => {
    if (!form.startDate || !form.endDate) return 0;
    const diff = (new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / 86400000;
    return diff > 0 ? Math.ceil(diff) : 0;
  }, [form.startDate, form.endDate]);

  const total = car ? days * car.pricePerDay : 0;

  function set(field: string, value: string) {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: "" }));
    setServerError(null);
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Введите имя";
    if (!form.phone.trim()) e.phone = "Введите телефон";
    else if (!/^\+?[\d\s\-()]{7,}$/.test(form.phone)) e.phone = "Неверный формат";
    if (!form.email.trim()) e.email = "Введите email";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Неверный email";
    if (!form.startDate) e.startDate = "Выберите дату";
    if (!form.endDate) e.endDate = "Выберите дату";
    if (form.startDate && form.endDate && days <= 0) e.endDate = "Дата окончания должна быть позже начала";
    return e;
  }

  async function handleSubmit() {
    if (!car) return;
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    setSubmitting(true);
    setServerError(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.name,
          phone: form.phone,
          email: form.email,
          carId: car.id,
          carBrand: car.brand,
          carModel: car.model,
          carImage: car.image,
          pricePerDay: car.pricePerDay,
          startDate: form.startDate,
          endDate: form.endDate,
          days,
          comment: form.comment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error ?? "Ошибка сервера. Попробуйте снова.");
        return;
      }
      setSuccessId(data.booking.id);
    } catch {
      setServerError("Нет соединения с сервером.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!car) {
    return (
      <div style={{ paddingTop: 68, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <p className="font-display" style={{ fontSize: 48, color: "var(--text-muted)", marginBottom: 16 }}>АВТО НЕ НАЙДЕНО</p>
          <Link href="/catalog" className="btn-primary" style={{ textDecoration: "none" }}>Вернуться в каталог</Link>
        </div>
      </div>
    );
  }

  /* ── Success screen ─────────────────────── */
  if (successId) {
    return (
      <div style={{ paddingTop: 68, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "88px 24px 48px" }}>
        <div className="animate-fade-up" style={{ maxWidth: 520, width: "100%", textAlign: "center" }}>
          <div style={{ width: 96, height: 96, borderRadius: "50%", background: "rgba(255,59,48,0.1)", border: "2px solid rgba(255,59,48,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 32px" }}>
            <CheckCircle size={44} style={{ color: "var(--red-neon)" }} />
          </div>
          <h1 className="font-display" style={{ fontSize: 48, color: "var(--white)", marginBottom: 12, letterSpacing: "0.04em" }}>ЗАБРОНИРОВАНО!</h1>
          <p style={{ color: "var(--text-muted)", fontSize: 15, marginBottom: 8 }}>Заявка сохранена в базе данных</p>
          <div style={{ display: "inline-block", padding: "6px 20px", background: "rgba(255,59,48,0.1)", border: "1px solid rgba(255,59,48,0.2)", borderRadius: 100, marginBottom: 32 }}>
            <span style={{ color: "var(--red-neon)", fontSize: 13, letterSpacing: "0.08em", fontFamily: "monospace" }}>{successId}</span>
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/profile" className="btn-primary" style={{ textDecoration: "none" }}>Мои бронирования</Link>
            <Link href="/catalog" className="btn-outline" style={{ textDecoration: "none" }}>Вернуться в каталог</Link>
          </div>
        </div>
      </div>
    );
  }

  /* ── Form ───────────────────────────────── */
  const inputStyle = (err?: string): React.CSSProperties => ({
    width: "100%", padding: "13px 16px",
    background: "var(--black-2)",
    border: `1px solid ${err ? "rgba(255,59,48,0.5)" : "rgba(255,255,255,0.08)"}`,
    borderRadius: 8, color: "var(--white)", fontSize: 14, outline: "none",
    transition: "border-color 0.2s", colorScheme: "dark" as const,
  });

  const labelStyle: React.CSSProperties = {
    display: "flex", alignItems: "center", gap: 8,
    fontSize: 12, color: "var(--text-muted)", letterSpacing: "0.06em",
    textTransform: "uppercase", marginBottom: 8,
  };

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh" }}>
      <div style={{ background: "var(--black-2)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "16px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Link href="/catalog" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--text-muted)", textDecoration: "none", fontSize: 13 }}>
            <ChevronLeft size={14} /> Назад в каталог
          </Link>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 80px", display: "grid", gridTemplateColumns: "1fr 360px", gap: 40, alignItems: "flex-start" }}>
        {/* Form */}
        <div>
          <p style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--red-neon)", marginBottom: 10 }}>Оформление</p>
          <h1 className="font-display" style={{ fontSize: 40, color: "var(--white)", marginBottom: 36, letterSpacing: "0.04em" }}>БРОНИРОВАНИЕ</h1>

          {serverError && (
            <div style={{ padding: "12px 16px", marginBottom: 24, background: "rgba(255,59,48,0.08)", border: "1px solid rgba(255,59,48,0.3)", borderRadius: 8 }}>
              <p style={{ color: "var(--red-neon)", fontSize: 13 }}>{serverError}</p>
            </div>
          )}

          {/* Personal */}
          <p style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--red-neon)", marginBottom: 16 }}>Личные данные</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}><User size={12} />Имя и фамилия *</label>
              <input placeholder="Александр Петров" value={form.name} onChange={(e) => set("name", e.target.value)} style={inputStyle(errors.name)} />
              {errors.name && <p style={{ fontSize: 11, color: "var(--red-neon)", marginTop: 5 }}>{errors.name}</p>}
            </div>
            <div>
              <label style={labelStyle}><Phone size={12} />Телефон *</label>
              <input placeholder="+7 (999) 123-45-67" value={form.phone} onChange={(e) => set("phone", e.target.value)} style={inputStyle(errors.phone)} />
              {errors.phone && <p style={{ fontSize: 11, color: "var(--red-neon)", marginTop: 5 }}>{errors.phone}</p>}
            </div>
          </div>
          <div style={{ marginBottom: 32 }}>
            <label style={labelStyle}><Mail size={12} />Email *</label>
            <input type="email" placeholder="email@example.com" value={form.email} onChange={(e) => set("email", e.target.value)} style={inputStyle(errors.email)} />
            {errors.email && <p style={{ fontSize: 11, color: "var(--red-neon)", marginTop: 5 }}>{errors.email}</p>}
          </div>

          {/* Dates */}
          <p style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--red-neon)", marginBottom: 16 }}>Даты аренды</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}><Calendar size={12} />Дата начала *</label>
              <input type="date" min={today} value={form.startDate} onChange={(e) => { set("startDate", e.target.value); if (form.endDate && e.target.value >= form.endDate) set("endDate", ""); }} style={inputStyle(errors.startDate)} />
              {errors.startDate && <p style={{ fontSize: 11, color: "var(--red-neon)", marginTop: 5 }}>{errors.startDate}</p>}
            </div>
            <div>
              <label style={labelStyle}><Calendar size={12} />Дата окончания *</label>
              <input type="date" min={form.startDate || today} value={form.endDate} onChange={(e) => set("endDate", e.target.value)} style={inputStyle(errors.endDate)} />
              {errors.endDate && <p style={{ fontSize: 11, color: "var(--red-neon)", marginTop: 5 }}>{errors.endDate}</p>}
            </div>
          </div>

          {days > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", background: "rgba(255,59,48,0.06)", border: "1px solid rgba(255,59,48,0.15)", borderRadius: 8, marginBottom: 16 }}>
              <Clock size={14} style={{ color: "var(--red-neon)" }} />
              <span style={{ color: "var(--white)", fontSize: 13 }}>
                Аренда: <strong style={{ color: "var(--red-neon)" }}>{days} {dayWord(days)}</strong>
                {" · "}итого <strong style={{ color: "var(--red-neon)" }}>{total.toLocaleString("ru-RU")} ₽</strong>
              </span>
            </div>
          )}

          {/* Comment */}
          <div style={{ marginBottom: 36, marginTop: 20 }}>
            <label style={labelStyle}><MessageSquare size={12} />Комментарий</label>
            <textarea rows={3} placeholder="Особые пожелания, адрес доставки..." value={form.comment} onChange={(e) => set("comment", e.target.value)} style={{ ...inputStyle(), resize: "vertical", fontFamily: "inherit" }} />
          </div>

          <button className="btn-primary" onClick={handleSubmit} disabled={submitting} style={{ width: "100%", justifyContent: "center", fontSize: 14, padding: "16px", opacity: submitting ? 0.7 : 1, cursor: submitting ? "wait" : "pointer" }}>
            {submitting ? "Сохраняем в базу данных..." : "Подтвердить бронирование"}
          </button>
        </div>

        {/* Car summary */}
        <div style={{ position: "sticky", top: 88 }}>
          <div style={{ background: "var(--black-2)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, overflow: "hidden" }}>
            <div style={{ height: 200, overflow: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={car.image} alt={car.model} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div style={{ padding: "20px 24px 24px" }}>
              <p style={{ color: "var(--red-neon)", fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>{car.brand}</p>
              <h2 className="font-heading" style={{ fontSize: 18, color: "var(--white)", marginBottom: 16 }}>{car.model}</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
                {(
                  [
                    [Car, `${car.year} год`],
                    [Users, `${car.seats} мест`],
                    [Settings, car.transmission],
                    [Fuel, car.engine.split(",")[0]],
                  ] as [React.ElementType, string][]
                ).map(([Icon, label], i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", background: "var(--black-3)", borderRadius: 6 }}>
                    <Icon size={12} style={{ color: "var(--text-muted)" }} />
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{label}</span>
                  </div>
                ))}
              </div>
              <div style={{ height: 1, background: "rgba(255,255,255,0.06)", marginBottom: 16 }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <span style={{ color: "var(--text-muted)", fontSize: 13 }}>Цена в сутки</span>
                <span className="font-display" style={{ fontSize: 24, color: "var(--white)" }}>{car.pricePerDay.toLocaleString("ru-RU")} ₽</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
