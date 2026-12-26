# TASK: Trang quản lý Thương hiệu (Admin) — `/admin/brands`

## 1. Mục tiêu

Xây dựng trang **BrandsPage** nằm trong `AdminLayout` (đã có, xem `admin-layout.md`) cho phép Admin **xem, tìm kiếm, tạo, sửa, xóa** thương hiệu.

Giữ nguyên design tokens, stack và phong cách của `AdminLayout` và trang Danh mục (`admin-categories.md`): nền page `#EEF2F3`, card trắng `rounded-2xl`, màu nhấn `#8499FF`, font Inter. Tái sử dụng tối đa các component đã có (Modal, ConfirmDeleteDialog, Toast, Skeleton) thay vì viết lại.

## 2. Quy ước dữ liệu

- Thương hiệu là danh sách **phẳng** (không có cấp cha/con).
- Backend **không phân trang, không tìm kiếm, không sắp xếp**: `GET /brands` trả toàn bộ danh sách. Vì vậy **tìm kiếm, sắp xếp và phân trang (nếu cần) làm phía client**.
- Ràng buộc validate từ backend:
  - `brandName`: **bắt buộc, không để trống, tối đa 50 ký tự**.

## 3. API

Base URL: `/api/v1/brands`. Mọi response bọc trong `ApiResponse<T>`.

```ts
// types/api.ts (dùng lại nếu đã có)
export interface ApiResponse<T> {
  status: "success" | "error" | string;
  code: number;      // HTTP status
  message: string;   // Tiếng Việt, hiển thị trực tiếp cho user (toast)
  data?: T;          // Có thể undefined (ví dụ DELETE)
}

// types/brand.ts
export interface Brand {
  brandId: number;
  brandName: string;
  createdAt: string; // ISO-8601 (Instant)
  updatedAt: string; // ISO-8601 (Instant)
}

export interface BrandRequest {
  brandName: string; // 1..50 ký tự, không để trống
}
```

| Hành động | Method + Path | Quyền | Ghi chú |
|---|---|---|---|
| Lấy tất cả | `GET /api/v1/brands` | Public | Trả `Brand[]` |
| Tạo | `POST /api/v1/brands` | `ADMIN` | Body `BrandRequest`. Thành công: HTTP 201, `data` = brand mới |
| Sửa | `PUT /api/v1/brands/{brandId}` | `ADMIN` | Body `BrandRequest` (cùng DTO với tạo). Thành công: HTTP 200, `data` = brand đã sửa |
| Xóa | `DELETE /api/v1/brands/{brandId}` | `ADMIN` | Thành công: HTTP 200, không có `data` |

Gửi kèm token xác thực theo cơ chế auth hiện có của project. Nếu nhận `401` → chuyển về trang đăng nhập; `403` → toast "Bạn không có quyền thực hiện thao tác này".

## 4. Bố cục trang

Trong vùng `<Outlet />` của AdminLayout:

```
```

- Dùng lại Table từ Category của trang Admin.
- Một **card trắng** `rounded-2xl p-6`.
- Nút **"+ Thêm thương hiệu"**: nền `#8499FF`, chữ trắng, `rounded-xl`, icon `Plus`.
- Ô tìm kiếm: pill bo tròn, nền `#F7F9FA`, icon `Search`, placeholder `Tìm thương hiệu...`, có nút xóa nhanh (`X`) khi có chữ.
- Bên phải ô tìm kiếm: text phụ `Tổng: {n} thương hiệu` (hiển thị số kết quả sau khi lọc).
- Hàng cao ~52px, hover nền `#F7F9FA`, không viền dọc; header cột 13px, `text-muted`, đường kẻ dưới `#E5E7EB`.

### Cột bảng

| Cột | Nội dung |
|---|---|
| `#` | Số thứ tự theo danh sách đang hiển thị |
| Tên thương hiệu | `brandName`, font-medium. Có thể sắp xếp A→Z / Z→A |
| Ngày tạo | `createdAt` định dạng `dd/MM/yyyy HH:mm`. Có thể sắp xếp |
| Cập nhật | `updatedAt` cùng định dạng |
| Thao tác | 2 icon button: `Pencil` (Sửa), `Trash2` (Xóa, hover đỏ). Có tooltip và `aria-label` |

Mặc định sắp xếp theo **Ngày tạo giảm dần** (mới nhất lên đầu).

## 5. Tìm kiếm, sắp xếp, phân trang (client-side)

- **Tìm kiếm**: lọc theo `brandName`, không phân biệt hoa thường và **không phân biệt dấu tiếng Việt** (chuẩn hóa bằng `normalize("NFD")` rồi bỏ dấu, xử lý riêng `đ/Đ`). **Debounce 250ms**.
- **Sắp xếp**: bấm tiêu đề cột để đổi chiều (tăng → giảm → mặc định). Hiển thị icon mũi tên tương ứng.
- **Phân trang**: nếu danh sách > 10 dòng thì phân trang client-side, 10 dòng/trang, thanh phân trang ở cuối card (Trước / số trang / Sau). Khi tìm kiếm hoặc sắp xếp thay đổi → quay về trang 1.
- Khi không có kết quả tìm kiếm: hiển thị "Không tìm thấy thương hiệu phù hợp với «{từ khóa}»" kèm nút "Xóa bộ lọc".

## 6. Luồng thao tác

### 6.1 Tạo thương hiệu
- Bấm **"+ Thêm thương hiệu"** → mở Modal "Thêm thương hiệu".
- Form chỉ có **1 trường**:
  - **Tên thương hiệu** (bắt buộc, trim, tối đa 50 ký tự, `autoFocus`). Hiển thị bộ đếm ký tự `12/50` nhỏ bên phải dưới ô nhập.
- `Enter` để submit, `Esc` để đóng.
- Thành công: toast hiển thị `message` từ server, đóng modal, **làm mới danh sách** (hoặc thêm trực tiếp item mới trả về vào cache), highlight nhẹ dòng mới (nền `#EEF1FF` fade-out 2 giây).

### 6.2 Sửa thương hiệu
- Bấm `Pencil` → Modal "Chỉnh sửa thương hiệu" điền sẵn `brandName`.
- Cùng DTO `BrandRequest` với tạo, nên **tái sử dụng chung một component** `BrandFormModal` (mode: `create` | `edit`).
- Nút "Lưu" bị disable nếu tên không đổi hoặc không hợp lệ.
- Thành công: toast, đóng modal, cập nhật dòng tương ứng trong cache.

### 6.3 Xóa thương hiệu
- Bấm `Trash2` → **Dialog xác nhận**: "Xóa thương hiệu «{tên}»?" kèm cảnh báo "Hành động này không thể hoàn tác. Các sản phẩm thuộc thương hiệu này có thể bị ảnh hưởng."
- Nút "Hủy" (xám) và "Xóa" (đỏ `#EF4444`), nút Xóa hiện spinner khi đang gọi.
- Thành công: toast, xóa dòng khỏi cache. Nếu trang hiện tại trở nên trống thì lùi về trang trước.
- Thất bại (ví dụ thương hiệu đang gắn với sản phẩm): **hiển thị đúng `message` từ server** trong toast lỗi, không đóng dialog.

## 7. Trạng thái giao diện

| Trạng thái | Hiển thị |
|---|---|
| Loading lần đầu | Skeleton 6 hàng |
| Danh sách rỗng (chưa có thương hiệu) | Icon `Award`, "Chưa có thương hiệu nào", nút "Thêm thương hiệu đầu tiên" |
| Không có kết quả tìm kiếm | Như mục 5 |
| Lỗi tải | Khung lỗi đỏ nhạt + nút "Thử lại" |
| Đang submit | Disable nút, spinner, khóa form |
| 401 / 403 | Xử lý như mục 3 |

Toast: góc trên phải, tự ẩn sau 4 giây, xanh cho thành công, đỏ cho lỗi.

## 8. Validate phía client

- `brandName`: sau khi `trim()` phải có độ dài từ 1 đến 50.
- Thông báo lỗi inline màu đỏ, dùng **đúng câu chữ của backend** để thống nhất:
  - Rỗng: `Tên thương hiệu không được để trống`
  - Quá dài: `Tên thương hiệu tối đa 50 ký tự`
- Gắn `maxLength={50}` cho input để chặn gõ quá giới hạn.
- Gửi lên server giá trị đã `trim()`.
- Lỗi 400 từ server: hiển thị `message` trong toast và gắn vào ô nhập nếu phù hợp.
- Không dùng thẻ HTML `<form>` nếu project chạy trong môi trường artifact; dùng `onClick`/`onKeyDown` chuẩn của project hiện tại.

## 9. Cấu trúc file đề xuất

```
src/
├─ types/
│  └─ brand.ts
├─ services/
│  └─ brandService.ts          # getAll, create, update, remove
├─ hooks/
│  └─ useBrands.ts             # fetch, cache, search/sort/paginate, mutations
├─ pages/admin/
│  └─ BrandsPage.tsx
└─ components/admin/brands/
   ├─ BrandTable.tsx
   ├─ BrandFormModal.tsx       # mode: "create" | "edit"
   ├─ BrandToolbar.tsx         # ô tìm kiếm + tổng số
   └─ BrandSkeleton.tsx
```

- Dùng lại `ConfirmDeleteDialog`, `Toast`, `Pagination` (nếu đã có từ trang Danh mục hoặc làm component dùng chung cho Sản phẩm sau này).
- `brandService.ts` chỉ gọi API và unwrap `ApiResponse`; ném lỗi mang theo `message` của server.
- Nếu project dùng React Query: key `["brands"]`, sau mutation gọi `invalidateQueries(["brands"])`.
- **Xuất hook `useBrands` / `getAll` để dùng lại**: trang Sản phẩm sau này sẽ cần danh sách thương hiệu cho ô chọn (select) khi tạo/sửa sản phẩm.

## 10. Yêu cầu chất lượng

- Định dạng ngày theo `vi-VN`.
- Mọi icon button có `aria-label` + `focus-visible` ring; Modal/Dialog bẫy focus, đóng bằng `Esc`.
- Bảng có thể cuộn ngang trong container `overflow-x-auto` trên màn hình nhỏ; ẩn cột "Cập nhật" dưới breakpoint `md`, ẩn thêm "Ngày tạo" dưới `sm`.
- Không hard-code URL; lấy base URL từ biến môi trường hoặc axios instance sẵn có.
- Tránh gọi lại `GET /brands` thừa; chỉ refetch sau mutation hoặc khi người dùng bấm "Thử lại".

## 11. Tiêu chí hoàn thành

- [ ] Vào `/admin/brands` thấy danh sách thương hiệu từ API, mới nhất ở trên cùng.
- [ ] Tìm kiếm không phân biệt hoa thường và dấu tiếng Việt (gõ `sam` hoặc `Sâm` đều tìm được "Samsung"/"Sâm" tương ứng theo logic chuẩn hóa).
- [ ] Sắp xếp theo tên và ngày tạo hoạt động; phân trang xuất hiện khi > 10 thương hiệu.
- [ ] Tạo, sửa, xóa hoạt động và danh sách cập nhật ngay không cần reload trang.
- [ ] Validate tên (bắt buộc, tối đa 50 ký tự) với đúng thông báo như backend.
- [ ] Message thành công/lỗi hiển thị đúng nội dung server trả về.
- [ ] Đủ các trạng thái loading, rỗng, không có kết quả, lỗi; xử lý 401/403.
- [ ] Giao diện đồng bộ với AdminLayout và trang Danh mục.

## 12. Cần xác nhận với backend (ghi chú cho người triển khai)

1. Quy tắc xóa khi thương hiệu còn sản phẩm: chặn (trả lỗi), xóa dây chuyền hay đặt null?
2. Tên thương hiệu có bắt buộc **duy nhất** không? Nếu có, backend sẽ trả lỗi gì (400/409) để UI hiển thị đúng ở ô nhập.
3. Nếu sau này số lượng thương hiệu lớn, đề nghị bổ sung phân trang/tìm kiếm phía server (`?page=&size=&keyword=`) và chuyển các logic ở mục 5 sang gọi API.
