# TASK: Trang quản lý Danh mục (Admin) — `/admin/categories`

## 1. Mục tiêu

Xây dựng trang **CategoriesPage** nằm trong `AdminLayout` (đã có, xem `admin-layout.md`) cho phép Admin **xem, tạo, sửa, xóa** danh mục sản phẩm theo cấu trúc **cha – con**.

Giữ nguyên design tokens, stack và phong cách của `AdminLayout`: nền page `#EEF2F3`, card trắng `rounded-2xl`, màu nhấn `#8499FF`, font Inter.

## 2. Quy ước dữ liệu

- Danh mục có `parentId === null` là **danh mục cha** (cấp gốc).
- Danh mục có `parentId !== null` là **danh mục con** của danh mục có `categoryId` tương ứng.
- Backend **không có** endpoint "lấy toàn bộ cây" hay phân trang. Muốn có con phải gọi riêng theo từng cha → UI phải **lazy-load khi mở rộng (expand) từng dòng**.
- Endpoint `GET /{categoryId}/children` nhận bất kỳ `categoryId` nào, nên UI phải xây theo dạng **cây đệ quy, không giới hạn độ sâu**. Không được hard-code 2 cấp.

## 3. API

Base URL: `/api/v1/categories`. Mọi response bọc trong `ApiResponse<T>`.


// types/category.ts
export interface Category {
  categoryId: number;
  categoryName: string;
  parentId: number | null;
  createdAt: string; // ISO-8601 (Instant)
  updatedAt: string; // ISO-8601 (Instant)
}

// ⚠️ Backend chưa cung cấp CategoryRequest / CategoryUpdate.
// Giả định tối thiểu, hãy đối chiếu với DTO thật rồi chỉnh lại:
export interface CategoryRequest {
  categoryName: string;
  parentId?: number | null; // null/undefined = danh mục cha
}
export interface CategoryUpdate {
  categoryName: string;
  parentId?: number | null;
}
```

| Hành động | Method + Path | Quyền | Ghi chú |
|---|---|---|---|
| Lấy danh mục cha | `GET /api/v1/categories` | Public | Trả `Category[]` có `parentId = null` |
| Lấy danh mục con | `GET /api/v1/categories/{categoryId}/children` | Public | Trả `Category[]` con trực tiếp |
| Tạo | `POST /api/v1/categories` | `ADMIN` | Thành công: HTTP 201, `data` = category mới |
| Sửa | `PUT /api/v1/categories/{categoryId}` | `ADMIN` | Thành công: HTTP 200, `data` = category đã sửa |
| Xóa | `DELETE /api/v1/categories/{categoryId}` | `ADMIN` | Thành công: HTTP 200, không có `data` |

Gửi kèm token xác thực theo cơ chế auth hiện có của project (không tự chế cơ chế mới). Nếu nhận `401` → chuyển về trang đăng nhập; `403` → toast "Bạn không có quyền thực hiện thao tác này".

## 4. Bố cục trang

Trong vùng `<Outlet />` của AdminLayout:

```
┌─ Card ────────────────────────────────────────────────────────┐
│ Danh mục sản phẩm                         [ + Thêm danh mục ] │
│ Quản lý cấu trúc danh mục cha – con                           │
│───────────────────────────────────────────────────────────────│
│ Tên danh mục            Ngày tạo     Cập nhật     Thao tác    │
│ ▸ Điện thoại            12/10/2026   ...          ✎  🗑  ＋   │
│ ▾ Laptop                ...                       ✎  🗑  ＋   │
│     ▸ Gaming            ...                       ✎  🗑  ＋   │
│     • Văn phòng         ...                       ✎  🗑  ＋   │
│ ▸ Phụ kiện              ...                       ✎  🗑  ＋   │
└───────────────────────────────────────────────────────────────┘
```

- Một **card trắng** `rounded-2xl p-6` chứa tiêu đề, nút chính và bảng dạng cây.
- Nút **"+ Thêm danh mục"**: nền `#8499FF`, chữ trắng, `rounded-xl`, icon `Plus`.
- Header cột: chữ 13px, `text-muted`, đường kẻ dưới `#E5E7EB`.
- Hàng cao ~52px, hover nền `#F7F9FA`, không viền dọc.

### Cột bảng

| Cột | Nội dung |
|---|---|
| Tên danh mục | Nút mũi tên expand (`ChevronRight` xoay 90° khi mở) + tên. Thụt lề `depth * 24px`. |
| Ngày tạo | `createdAt` định dạng `dd/MM/yyyy HH:mm` |
| Cập nhật | `updatedAt` cùng định dạng |
| Thao tác | 3 icon button: `Pencil` (Sửa), `Plus` (Thêm danh mục con), `Trash2` (Xóa, hover đỏ). Có tooltip và `aria-label`. |

## 5. Hành vi cây (Tree)

1. Khi vào trang: gọi `GET /categories` → hiển thị danh sách cha. Skeleton 5 hàng khi loading.
2. Mỗi hàng đều có nút expand vì **không biết trước** có con hay không. Khi bấm expand lần đầu:
   - Gọi `GET /categories/{id}/children`, hiện spinner nhỏ tại hàng đó.
   - Nếu có con → render các hàng con ngay bên dưới, thụt lề thêm 24px.
   - Nếu rỗng → ẩn mũi tên, hiển thị dấu chấm `•` (nút lá) và ghi nhớ đã tải (không gọi lại).
3. Đã tải rồi thì lần mở/đóng sau chỉ toggle, **không gọi lại API**.
4. Lưu cache theo `parentId`: `Record<number | "root", Category[]>`. Dùng React Query (key `["categories", parentId ?? "root"]`) nếu project đã có, nếu không dùng state + custom hook `useCategoryTree`.
5. Có nút phụ **"Mở rộng tất cả / Thu gọn tất cả"** là tuỳ chọn, chỉ làm nếu đơn giản.
6. Lỗi tải con: hiện dòng lỗi nhỏ màu đỏ ngay dưới hàng cha kèm nút "Thử lại".

## 6. Luồng thao tác

### 6.1 Tạo danh mục (cha)
- Bấm **"+ Thêm danh mục"** → mở Modal "Thêm danh mục".
- Form:
  - **Tên danh mục** (bắt buộc, trim, tối đa 100 ký tự – chỉnh theo validate backend).
  - **Danh mục cha**: select, mặc định "— Không có (danh mục gốc) —".
- Submit: `POST` với `parentId: null`.
- Thành công: toast `message` từ server, đóng modal, **làm mới danh sách gốc**.

### 6.2 Tạo danh mục con
- Bấm icon `Plus` ở một hàng → mở cùng Modal nhưng **khóa sẵn** trường "Danh mục cha" = hàng đó (hiển thị read-only).
- Thành công: làm mới cache children của cha đó, **tự động expand** hàng cha để thấy mục mới.

### 6.3 Sửa danh mục
- Bấm `Pencil` → Modal "Chỉnh sửa danh mục" điền sẵn dữ liệu hàng.
- Cho phép sửa **tên**. Cho phép đổi danh mục cha **chỉ khi** backend `CategoryUpdate` hỗ trợ `parentId`.
- Khi chọn danh mục cha mới phải **loại trừ chính nó và toàn bộ hậu duệ** của nó khỏi danh sách chọn (tránh vòng lặp cha–con).
- Thành công: toast, đóng modal, làm mới cache của cha cũ (và cha mới nếu có đổi).

### 6.4 Xóa danh mục
- Bấm `Trash2` → **Dialog xác nhận**: "Xóa danh mục «{tên}»?" kèm cảnh báo "Hành động này không thể hoàn tác. Các danh mục con và sản phẩm liên quan có thể bị ảnh hưởng."
- Nút "Hủy" (xám) và "Xóa" (đỏ `#EF4444`), nút Xóa hiện spinner khi đang gọi.
- Thành công: toast, xóa hàng khỏi cache, nếu là con cuối cùng của một cha thì cha trở thành nút lá.
- Thất bại (ví dụ danh mục còn con/sản phẩm ràng buộc): **hiển thị đúng `message` từ server** trong toast lỗi, không đóng dialog.

### Select "Danh mục cha" trong form
- Danh sách tuỳ chọn có thể rất lớn khi cây sâu. Cách làm đề xuất: dùng **các danh mục đã tải trong cache**, hiển thị dạng thụt lề (`— Con`), và có ô tìm kiếm trong select. Không gọi API riêng cho select.

## 7. Trạng thái giao diện

| Trạng thái | Hiển thị |
|---|---|
| Loading lần đầu | Skeleton 5 hàng |
| Danh sách rỗng | Icon `FolderOpen`, "Chưa có danh mục nào", nút "Thêm danh mục đầu tiên" |
| Lỗi tải | Khung lỗi đỏ nhạt + nút "Thử lại" |
| Đang submit | Disable nút, spinner, khóa form |
| 401 / 403 | Xử lý như mục 3 |

Toast: góc trên phải, tự ẩn sau 4 giây, xanh cho thành công, đỏ cho lỗi.

## 8. Validate phía client

- Tên: bắt buộc, không toàn khoảng trắng, hiển thị lỗi inline màu đỏ dưới ô nhập.
- Không cho submit khi form invalid hoặc đang gửi.
- Lỗi validate từ server (HTTP 400) hiển thị `message` trong toast và, nếu có thông tin theo field, gắn vào đúng ô.
- Không dùng thẻ HTML `<form>` nếu project đang chạy trong môi trường artifact; dùng `onClick`/`onSubmit` chuẩn của project hiện tại.

## 9. Cấu trúc file đề xuất

```
src/
├─ types/
│  ├─ api.ts
│  └─ category.ts
├─ services/
│  └─ categoryService.ts        # getParents, getChildren, create, update, remove
├─ hooks/
│  └─ useCategoryTree.ts        # cache, expand, refresh theo parentId
├─ pages/admin/
│  └─ CategoriesPage.tsx
└─ components/admin/categories/
   ├─ CategoryTable.tsx
   ├─ CategoryRow.tsx           # đệ quy, nhận prop depth
   ├─ CategoryFormModal.tsx     # dùng cho tạo / tạo con / sửa
   ├─ ConfirmDeleteDialog.tsx
   └─ CategorySkeleton.tsx
```

`categoryService.ts` chỉ chứa gọi API và unwrap `ApiResponse`; ném lỗi mang theo `message` của server để UI hiển thị.

## 10. Yêu cầu chất lượng

- `CategoryRow` là component đệ quy, nhận `depth`, không giới hạn cấp.
- Định dạng ngày theo `vi-VN`.
- Mọi icon button có `aria-label` + `focus-visible` ring; Modal/Dialog bẫy focus, đóng bằng `Esc`.
- Không gọi lại API children cho nhánh đã có trong cache; chỉ làm mới đúng nhánh bị ảnh hưởng sau khi tạo/sửa/xóa.
- Responsive: trên màn hình nhỏ ẩn 2 cột ngày, giữ cột Tên và Thao tác.
- Không hard-code URL; lấy base URL từ biến môi trường hoặc axios instance sẵn có.

## 11. Tiêu chí hoàn thành

- [ ] Vào `/admin/categories` thấy danh sách danh mục cha lấy từ API.
- [ ] Bấm expand tải và hiển thị danh mục con, không tải lại lần hai.
- [ ] Tạo danh mục gốc, tạo danh mục con (khóa sẵn cha), sửa và xóa hoạt động, danh sách cập nhật đúng nhánh mà không reload trang.
- [ ] Khi sửa, không thể chọn chính nó hoặc hậu duệ làm danh mục cha.
- [ ] Message thành công/lỗi hiển thị đúng nội dung server trả về.
- [ ] Đủ các trạng thái loading, rỗng, lỗi; xử lý 401/403.
- [ ] Giao diện đồng bộ với AdminLayout (màu, bo góc, font).

## 12. Cần xác nhận với backend (ghi chú cho người triển khai)

1. Cấu trúc thật của `CategoryRequest` và `CategoryUpdate` (có `parentId` khi sửa không, giới hạn độ dài tên).
2. Quy tắc xóa khi danh mục còn con hoặc còn sản phẩm: chặn, xóa dây chuyền hay đặt null?
3. Có giới hạn độ sâu cây tối đa không? Nếu có, ẩn nút "Thêm danh mục con" ở cấp cuối.
4. Nếu sau này backend bổ sung endpoint trả cả cây hoặc có phân trang/tìm kiếm, nên chuyển sang dùng để giảm số request.
