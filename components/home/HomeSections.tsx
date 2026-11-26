"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import Image from "next/image";

const products = [
  { name: "Boxy Tee Sunshine", category: "Áo thun", price: "289.000₫", tag: "BEST SELLER", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85" },
  { name: "Essential Hoodie", category: "Hoodie", price: "549.000₫", tag: "NEW", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85" },
  { name: "Daily Cargo Pants", category: "Quần", price: "499.000₫", tag: "TRENDING", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=85" },
  { name: "Vintage Street Cap", category: "Phụ kiện", price: "220.000₫", tag: "", image: "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=800&q=85" },
  { name: "Varsity Jacket VT", category: "Áo khoác", price: "699.000₫", tag: "LIMITED", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=85" },
  { name: "Relaxed Denim", category: "Quần", price: "459.000₫", tag: "", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85" },
];

const categories = ["Áo thun", "Hoodie", "Áo khoác", "Quần", "Phụ kiện", "Unisex", "Sale"];
const filters = ["Tất cả", "Áo thun", "Hoodie", "Quần", "Phụ kiện"];

function ProductCard({ product }: { product: (typeof products)[number] }) {
  const [liked, setLiked] = useState(false);

  return (
    <article className="group rounded-card border border-black/[.06] bg-surface p-3 shadow-card transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface-muted">
        <Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px" className="object-cover transition duration-500 group-hover:scale-105" />
        {product.tag && <span className="absolute left-2.5 top-2.5 rounded-md bg-primary px-2 py-1 font-display text-[10px] font-extrabold tracking-wider shadow-sticker">{product.tag}</span>}
        <button aria-label={liked ? `Bỏ thích ${product.name}` : `Thích ${product.name}`} onClick={() => setLiked((value) => !value)} className={`absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-lg transition hover:scale-110 ${liked ? "text-red-600" : "text-ink"}`}>{liked ? "♥" : "♡"}</button>
      </div>
      <div className="pt-3"><span className="font-display text-[11px] font-bold uppercase tracking-wider text-primary-dark">{product.category}</span><h3 className="mt-1 truncate font-display font-semibold">{product.name}</h3><div className="mt-3 flex items-center justify-between"><strong className="font-display text-lg">{product.price}</strong><button aria-label={`Thêm ${product.name} vào giỏ`} className="grid h-9 w-9 place-items-center rounded-control bg-primary text-lg font-bold transition hover:scale-105 hover:shadow-sticker">+</button></div></div>
    </article>
  );
}

export function HomeSections() {
  const [filter, setFilter] = useState("Tất cả");
  const [submitted, setSubmitted] = useState(false);
  const trendingRef = useRef<HTMLDivElement>(null);
  const visibleProducts = useMemo(() => filter === "Tất cả" ? products : products.filter((product) => product.category === filter), [filter]);

  const submitNewsletter = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setSubmitted(true); };
  const moveTrending = (distance: number) => trendingRef.current?.scrollBy({ left: distance, behavior: "smooth" });

  return <main id="top">
    <div className="overflow-hidden bg-ink py-2 text-primary"><div className="animate-marquee flex w-max gap-8 whitespace-nowrap font-display text-xs font-bold uppercase tracking-[0.16em]">{Array.from({ length: 6 }, (_, index) => <span key={index}>✦ VT SHOP — FREE SHIP ĐƠN TỪ 500K</span>)}</div></div>

    <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-8 pt-4 sm:px-6 lg:grid-cols-12 lg:px-10 lg:pt-6">
      <div className="relative min-h-[480px] overflow-hidden rounded-[1.5rem] bg-[#d9b279] lg:col-span-8"><Image src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=85" alt="Bộ sưu tập streetwear mới của VT Shop" fill priority sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" /><div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/45 to-transparent" /><div className="relative z-10 flex h-full max-w-xl flex-col justify-end p-6 text-white sm:p-10"><span className="mb-4 w-fit rounded-full bg-primary px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider text-ink shadow-sticker">New drop · 01</span><h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-6xl">Wear your <span className="text-primary">attitude.</span></h1><p className="mt-4 max-w-md text-sm leading-6 text-white/80 sm:text-base">Những thiết kế streetwear tối giản, dễ phối và luôn nổi bật theo cách riêng của bạn.</p><div className="mt-6 flex flex-wrap gap-3"><a href="#products" className="rounded-control bg-primary px-5 py-3 font-display text-sm font-bold text-ink shadow-sticker transition hover:-translate-y-0.5">Khám phá ngay →</a><a href="#collections" className="rounded-control border border-white/40 bg-white/10 px-5 py-3 font-display text-sm font-bold backdrop-blur transition hover:bg-white/20">Xem bộ sưu tập</a></div></div></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1"><div className="flex min-h-[230px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-primary p-6"><div><span className="rounded-md bg-ink px-2 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-white">Flash sale hôm nay</span><h2 className="mt-5 font-display text-3xl font-extrabold leading-tight">Voucher 100K<br /><span className="text-lg">Cho đơn từ 499K</span></h2></div><a href="#products" className="font-display text-sm font-bold">Săn deal ngay →</a></div><div className="flex min-h-[230px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-ink p-6 text-white"><div><span className="rounded-md bg-primary px-2 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-ink">Limited edition</span><h2 className="mt-5 font-display text-3xl font-extrabold leading-tight">VT Essential<br /><span className="text-lg text-primary">Graphic series</span></h2><p className="mt-2 text-sm text-white/60">Số lượng giới hạn cho mùa này.</p></div><a href="#products" className="font-display text-sm font-bold text-primary">Xem chi tiết →</a></div></div>
    </section>

    <section id="collections" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10"><div className="mb-5 flex items-end justify-between"><div><span className="font-display text-xs font-bold uppercase tracking-[0.16em] text-primary-dark">Shop by style</span><h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Chọn đúng vibe</h2></div><a href="#products" className="hidden font-display text-sm font-bold sm:block">Xem tất cả →</a></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">{categories.map((category, index) => <a key={category} href="#products" className={`group flex min-h-32 items-end rounded-card p-4 transition hover:-translate-y-1 ${index % 3 === 0 ? "bg-primary" : index % 3 === 1 ? "bg-ink text-white" : "bg-surface-muted"}`}><span className="font-display text-lg font-extrabold leading-tight group-hover:underline">{category}</span></a>)}</div></section>

    <section id="products" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10"><div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><span className="font-display text-xs font-bold uppercase tracking-[0.16em] text-primary-dark">Fresh from the studio</span><h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Sản phẩm mới về</h2></div><div className="flex gap-2 overflow-x-auto pb-1">{filters.map((item) => <button key={item} onClick={() => setFilter(item)} className={`whitespace-nowrap rounded-full px-3.5 py-2 font-display text-xs font-bold transition ${filter === item ? "bg-ink text-white" : "bg-surface text-ink hover:bg-primary"}`}>{item}</button>)}</div></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">{visibleProducts.map((product) => <ProductCard key={product.name} product={product} />)}</div></section>

    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10"><div className="mb-6 flex items-end justify-between"><div><span className="font-display text-xs font-bold uppercase tracking-[0.16em] text-primary-dark">Trending now</span><h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Đang được yêu thích</h2></div><div className="flex gap-2"><button aria-label="Sản phẩm trước" onClick={() => moveTrending(-320)} className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 transition hover:bg-primary">←</button><button aria-label="Sản phẩm tiếp theo" onClick={() => moveTrending(320)} className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 transition hover:bg-primary">→</button></div></div><div ref={trendingRef} className="flex snap-x gap-4 overflow-x-auto pb-4 [scrollbar-width:none]">{products.map((product) => <div key={`trend-${product.name}`} className="w-[230px] shrink-0 snap-start sm:w-[270px]"><ProductCard product={product} /></div>)}</div></section>

    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10"><div className="grid gap-4 rounded-[1.5rem] bg-surface-muted p-5 sm:grid-cols-2 lg:grid-cols-4 lg:p-7">{[["🚚", "Giao hàng nhanh", "Miễn phí ship đơn từ 500K."], ["↻", "Đổi trả 30 ngày", "Hỗ trợ đổi size dễ dàng."], ["✦", "Chất lượng chọn lọc", "Chất liệu thoải mái mỗi ngày."], ["♧", "Hỗ trợ tận tâm", "Luôn sẵn sàng hỗ trợ bạn."]].map(([icon, title, text]) => <div key={title} className="flex gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-control bg-primary text-xl shadow-sticker">{icon}</span><div><h3 className="font-display font-bold">{title}</h3><p className="mt-1 text-sm leading-5 text-text-muted">{text}</p></div></div>)}</div></section>

    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10"><div className="rounded-[1.5rem] bg-primary p-6 text-center sm:p-10"><span className="rounded-full bg-ink px-3 py-1 font-display text-xs font-bold uppercase tracking-wider text-white">The VT club</span><h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Nhận voucher 10% cho lần mua đầu tiên</h2><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-text-muted">Đăng ký để nhận thông tin về những drop mới và ưu đãi dành riêng cho thành viên.</p>{submitted ? <p className="mt-6 font-display font-bold">Đã đăng ký thành công. Hẹn gặp bạn ở drop tiếp theo!</p> : <form onSubmit={submitNewsletter} className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row"><input required type="email" placeholder="Email của bạn" aria-label="Email nhận ưu đãi" className="min-w-0 flex-1 rounded-control border-0 px-4 py-3 text-sm outline-none ring-primary focus:ring-4" /><button className="rounded-control bg-ink px-5 py-3 font-display text-sm font-bold text-white shadow-sticker transition hover:-translate-y-0.5">Đăng ký →</button></form>}</div></section>
  </main>;
}
