# TASK: Tạo `AdminLayout` cho trang Admin

## 1. Mục tiêu

Tạo **duy nhất** component layout `AdminLayout` (sidebar + header + vùng nội dung) cho khu vực Admin.
**Chưa** làm nội dung chi tiết của từng trang (Dashboard, Danh mục, Thương hiệu, Sản phẩm). Mỗi route chỉ cần một trang placeholder hiển thị tiêu đề để kiểm tra layout.

Phong cách: **hiện đại, sạch, nhiều khoảng trắng, bo góc lớn, màu xanh tím (periwinkle) làm màu nhấn**, giống ảnh tham khảo đính kèm (dashboard "Oxish").

## 2. Tech stack (mặc định, điều chỉnh theo project hiện có)

- React + TypeScript
- Tailwind CSS
- React Router v6 (`<Outlet />`)
- Icon: `lucide-react`
- Font: `Inter` (fallback `system-ui, sans-serif`)

> Nếu project đã dùng stack khác, giữ nguyên stack đó và chỉ áp dụng đúng design tokens + cấu trúc bên dưới.

## 3. Design tokens

Khai báo qua CSS variables hoặc `tailwind.config`:

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--bg-page` | `#EEF2F3` | Nền vùng nội dung chính (xám xanh rất nhạt) |
| `--bg-outer` | `#9AAAC0` | Nền ngoài cùng (tùy chọn, chỉ khi muốn khung bo tròn nổi như ảnh) |
| `--bg-sidebar` | `#FFFFFF` | Nền sidebar |
| `--bg-card` | `#FFFFFF` | Card, header pill |
| `--primary` | `#8499FF` | Menu item active, nút chính, điểm nhấn |
| `--primary-soft` | `#EEF1FF` | Nền hover / badge nhạt |
| `--text-main` | `#111827` | Tiêu đề, text chính |
| `--text-muted` | `#6B7280` | Text phụ, ngày tháng, placeholder |
| `--border` | `#E5E7EB` | Đường kẻ, divider |
| `--danger` | `#EF4444` | Đăng xuất hover, cảnh báo |

Bo góc và đổ bóng:
- Card / pill: `rounded-2xl` (16px)
- Menu item: `rounded-xl` (12px)
- Khung ứng dụng ngoài cùng (nếu dùng): `rounded-[40px]`
- Shadow rất nhẹ: `0 1px 2px rgba(16,24,40,.04)`; không dùng viền đậm.

## 4. Cấu trúc layout

```
┌──────────────┬──────────────────────────────────────────────┐
│              │  Header (tiêu đề trang + search + actions)   │
│   Sidebar    ├──────────────────────────────────────────────┤
│   (232px)    │                                              │
│              │   <Outlet />  (nền --bg-page, padding 32px)  │
│              │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

- Toàn bộ layout: `flex h-screen overflow-hidden`.
- Sidebar: cố định, `w-[232px]`, `bg-white`, `flex flex-col`, `px-5 py-6`.
- Phần phải: `flex-1 flex flex-col bg-[--bg-page]`.
- Header: không cố định nền riêng (trong suốt, cùng nền page), `px-8 pt-8 pb-4`.
- Vùng nội dung: `flex-1 overflow-y-auto px-8 pb-8`.

## 5. Sidebar

### 5.1 Khối trên cùng (Profile)
- Avatar tròn 52px + bên phải: **tên** (font-semibold, 16px) và **vai trò** bên dưới (`Admin`, 13px, `--text-muted`).
- Cách menu bên dưới khoảng 32px.

### 5.2 Menu chính (4 mục)

| Label | Route | Icon (lucide) |
|---|---|---|
| Dashboard | `/admin` | `LayoutDashboard` |
| Danh mục | `/admin/categories` | `FolderTree` |
| Thương hiệu | `/admin/brands` | `Award` |
| Sản phẩm | `/admin/products` | `Package` |

Style từng item:
- Chiều cao ~44px, `flex items-center gap-3 px-4 rounded-xl`, font 15px, font-medium.
- Icon 20px, stroke 1.75.
- **Mặc định**: text `--text-main`, nền trong suốt.
- **Hover**: nền `--primary-soft`.
- **Active** (dùng `NavLink`, `end` cho Dashboard): nền `--primary` (`#8499FF`), text + icon **trắng**.
- Khoảng cách giữa các item: `gap-2`.
- Transition màu 150ms.

### 5.3 Phần dưới cùng
- Đẩy xuống đáy bằng `mt-auto`.
- Nút **Đăng xuất** (icon `LogOut` + text), style giống menu item thường, hover chuyển màu `--danger`.
- (Tuỳ chọn) đường kẻ ngang `--border` phía trên nút này.

### 5.4 Responsive
- `>= lg`: sidebar hiển thị cố định.
- `< lg`: sidebar ẩn, mở dạng drawer trượt từ trái khi bấm nút hamburger ở header; có overlay mờ phía sau.

## 6. Header

Bố cục ngang, `flex items-center justify-between`.

**Bên trái**
- Tiêu đề trang (`h1`): 28px, font-semibold, `--text-main`. Lấy theo route hiện tại (Dashboard / Danh mục / Thương hiệu / Sản phẩm).
- Dòng phụ bên dưới: ngày hiện tại định dạng tiếng Việt (ví dụ `Thứ Sáu, 27/11/2026`), 14px, `--text-muted`.

**Bên phải** (khoảng cách `gap-3`)
1. **Ô tìm kiếm**: pill bo tròn full, nền trắng, rộng ~240px, icon `Search` bên trái, placeholder `Tìm kiếm...`.
2. **Nút chuyển theme** (Sáng / Tối): pill trắng chứa 2 icon `Sun` và `Moon`; icon đang chọn có nền tròn nhỏ. (Chỉ cần UI + state, dark mode có thể làm sau.)
3. **Nút thông báo**: nút tròn 44px nền trắng, icon `Bell`.
4. **User**: avatar tròn 40px + tên (font-medium).

## 7. Cấu trúc file đề xuất

```
src/
├─ layouts/
│  └─ AdminLayout.tsx          # layout chính (Sidebar + Header + Outlet)
├─ components/admin/
│  ├─ Sidebar.tsx
│  ├─ SidebarItem.tsx
│  └─ Header.tsx
├─ pages/admin/
│  ├─ DashboardPage.tsx        # placeholder
│  ├─ CategoriesPage.tsx       # placeholder
│  ├─ BrandsPage.tsx           # placeholder
│  └─ ProductsPage.tsx         # placeholder
└─ routes/
   └─ adminRoutes.tsx
```

## 8. Routing

```tsx
// adminRoutes.tsx
{
  path: "/admin",
  element: <AdminLayout />,
  children: [
    { index: true, element: <DashboardPage /> },
    { path: "categories", element: <CategoriesPage /> },
    { path: "brands", element: <BrandsPage /> },
    { path: "products", element: <ProductsPage /> },
  ],
}
```

Mỗi trang placeholder chỉ cần một card trắng `rounded-2xl p-6` với text tên trang.

## 9. Yêu cầu chất lượng

- Code TypeScript chặt chẽ, component nhỏ, tái sử dụng được (menu items khai báo bằng mảng config, không hard-code lặp lại).
- Dùng `NavLink` để tự xử lý trạng thái active.
- Có `aria-label` cho các nút icon, hỗ trợ điều hướng bàn phím và focus ring (`focus-visible:ring-2 ring-[--primary]`).
- Không dùng `localStorage` cho trạng thái UI bắt buộc; state sidebar mobile dùng `useState`.
- Không thêm thư viện ngoài danh sách ở mục 2 nếu không thật sự cần.

## 10. Tiêu chí hoàn thành (Definition of Done)

- [ ] Vào `/admin` thấy sidebar trắng bên trái, nền vùng nội dung xám xanh nhạt `#EEF2F3`.
- [ ] 4 mục menu hiển thị đúng, mục đang chọn có nền `#8499FF` và chữ trắng.
- [ ] Chuyển route không reload, tiêu đề header đổi theo trang.
- [ ] Nút Đăng xuất nằm ở đáy sidebar.
- [ ] Giao diện co giãn tốt, trên màn hình nhỏ sidebar chuyển thành drawer.
- [ ] Chỉ tạo layout + placeholder, **không** làm logic nghiệp vụ hay gọi API.
