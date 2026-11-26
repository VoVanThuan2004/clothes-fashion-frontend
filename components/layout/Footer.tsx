const groups = [
  { title: "Danh mục", links: ["Sản phẩm mới", "Áo thun", "Hoodie", "Quần & phụ kiện"] },
  { title: "Hỗ trợ", links: ["Tra cứu đơn hàng", "Chính sách giao nhận", "Đổi trả", "Liên hệ"] },
];

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-10">
        <div><div className="mb-4 font-display text-2xl font-extrabold">VT <span className="rounded-md bg-primary px-1.5 py-0.5 text-ink">Shop</span></div><p className="max-w-sm text-sm leading-6 text-white/65">Thời trang streetwear năng động, tối giản và tự tin cho phong cách riêng của bạn.</p></div>
        {groups.map((group) => <div key={group.title}><h2 className="mb-4 font-display text-sm font-bold uppercase tracking-[0.08em]">{group.title}</h2><ul className="space-y-2.5 text-sm text-white/65">{group.links.map((link) => <li key={link}><a href="#" className="transition hover:text-primary">{link}</a></li>)}</ul></div>)}
        <div><h2 className="mb-4 font-display text-sm font-bold uppercase tracking-[0.08em]">Thanh toán</h2><p className="text-sm leading-6 text-white/65">Thanh toán an toàn qua VNPay, MoMo, Visa/Mastercard và COD.</p></div>
      </div>
      <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/45 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10"><span>© 2026 VT Shop. All rights reserved.</span><span>Made for everyday street style.</span></div></div>
    </footer>
  );
}
