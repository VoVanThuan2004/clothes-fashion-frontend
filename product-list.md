# NHIỆM VỤ
Xây dựng trang "Danh sách Sản phẩm" (Products Listing) cho website thương hiệu VT SHOP, route `/products`.

## QUY TẮC BẮT BUỘC
1. KHÔNG tạo mới hay chỉnh sửa Header, Footer. Dùng lại Layout chính đang có (MainLayout / RootLayout hoặc tương đương). Chỉ viết phần BODY của trang, render trong slot/children/Outlet của layout.
2. Bám sát tech stack, cấu trúc thư mục, quy ước đặt tên, design tokens (màu, font, radius, spacing), component dùng chung, HTTP client và cách gọi API đang có trong dự án. Không tự thêm thư viện mới nếu dự án đã có giải pháp tương đương.
3. Màu nhấn của thương hiệu là VÀNG. Lấy từ theme/token hiện có, không hardcode mã màu nếu đã có biến.
4. Trước khi code: khảo sát cấu trúc dự án, tìm layout chính, router, module gọi API, component Button/Input/Checkbox/Pagination/Skeleton có sẵn, rồi tóm tắt kế hoạch ngắn gọn và bắt đầu triển khai.
5. Đọc `product-list-api.md` (nếu có trong repo) làm

---

# CONTRACT API (tóm tắt)

`GET /api/v1/products` (không có body, mọi input qua query param)

Query params:
- page (int, mặc định 0, zero-based), size (int, mặc định 15, tối đa 100)
- keyword (string, tối đa 200 ký tự, chỉ tìm theo name)
- categoryIds (int[]), brandIds (int[]): gửi dạng REPEATED param: `categoryIds=1&categoryIds=2`
- parentCategoryId (int): lọc product thuộc category con trực tiếp của category cha
- minPrice (mặc định 0), maxPrice (tùy chọn); minPrice không được lớn hơn maxPrice
- sortBy: chỉ `name` | `price` | `createdAt` (phân biệt hoa/thường, gửi lowercase)
- direction: `asc` | `desc`
- KHÔNG gửi `isActive`

Response thành công:
{ "status": "success", "code": 200, "message": "...", "data": Page<ProductResponse> }

Page dùng các field: content, number (0-based), size, totalElements, totalPages, numberOfElements, first, last, empty. Không phụ thuộc vào `pageable`, `sort`.

ProductResponse: { productId:number, name:string, price:number (VND), description:null, imagePath:string|null, active:boolean, createdAt, updatedAt }
- Dùng field `active`, không phải `isActive`.
- KHÔNG có: category, brand, stock, rating, review, variant, currency.

Lỗi: 400 (validation, message tiếng Việt, trả field lỗi đầu tiên), 401 (`Missing or invalid token`, có thể xảy ra tạm thời vì backend chưa permitAll), 404, 500. Envelope lỗi vẫn có `message`.

Types gợi ý (đặt đúng chỗ theo quy ước dự án):
- ProductListItem, PageResponse<T>, ApiResponse<T>
- ProductSortBy = "name" | "price" | "createdAt"; SortDirection = "asc" | "desc"
- ProductListQuery { page, size, keyword, categoryIds, parentCategoryId, brandIds, minPrice, maxPrice, sortBy, direction }

Hàm build query bằng URLSearchParams, dùng `append` cho mảng, trim keyword, bỏ qua giá trị rỗng/undefined.

Auth tạm thời: nếu dự án đã có cơ chế access token, tự động đính kèm token khi người dùng đã đăng nhập; khách chưa đăng nhập vẫn gọi bình thường. Viết sao cho dễ bỏ token sau khi backend permitAll.

---

# THIẾT KẾ GIAO DIỆN BODY (Desktop 1440px, kèm responsive)

## 1. Đầu trang
- Breadcrumb: `Trang chủ / Sản phẩm` ("Trang chủ" là link về `/`).
- H1 `SẢN PHẨM` (đậm, mạnh) + nhãn phụ số lượng lấy từ `totalElements`, ví dụ "128 mặt hàng" + một dòng slogan thương hiệu tĩnh (đặt trong constant/i18n, dễ sửa).

## 2. Toolbar
- Bên trái: ô tìm kiếm có icon kính lúp, placeholder "Tìm kiếm theo tên sản phẩm...", hiệu ứng viền khi focus. Debounce 300–500ms, trim, reset page=0 khi đổi.
- Bên phải: dropdown "Sắp xếp" với 6 lựa chọn:
  | Label | sortBy | direction |
  | Mới nhất | createdAt | desc | (mặc định)
  | Cũ nhất | createdAt | asc |
  | Giá tăng dần | price | asc |
  | Giá giảm dần | price | desc |
  | Tên A–Z | name | asc |
  | Tên Z–A | name | desc |

## 3. Hàng Active Chips
- Hiển thị các filter đang áp dụng dưới dạng chip có nút ✕: danh mục đã chọn, thương hiệu đã chọn, khoảng giá (ví dụ "100.000đ – 500.000đ"), từ khóa (nếu có).
- Bấm ✕ gỡ đúng filter đó; nút "Xóa tất cả" gỡ toàn bộ filter (giữ nguyên sort). Ẩn cả hàng nếu không có filter nào.
- Mọi thay đổi đều reset page=0.

## 4. Cột trái: Sidebar bộ lọc (sticky, rộng ~280px, các section thu gọn/mở rộng được)
a. Danh mục: cây expandable 2 cấp (cha → con trực tiếp). Cha: Áo, Quần, Phụ kiện; con ví dụ: Áo thun, Áo sơ mi, Áo khoác & Hoodie, Quần jeans, Quần cargo, Quần short, Nón, Túi canvas. Dữ liệu lấy từ API category public hiện có của dự án (không hardcode). Chọn category con dùng `categoryIds` (repeated). Không tự bao gồm category con khi chọn cha; nếu cần chọn cả nhóm, tick toàn bộ con của nhóm đó.
b. Thương hiệu: ô tìm kiếm nhỏ (lọc phía client) + danh sách checkbox cuộn được, dùng `brandIds` (repeated). Lấy dữ liệu từ API brand hiện có.
c. Khoảng giá: 2 ô số "Từ" - "Đến" (VND) + các chip chọn nhanh: Dưới 200.000đ, 200.000đ – 500.000đ, 500.000đ – 1.000.000đ, Trên 1.000.000đ. Validate phía client minPrice <= maxPrice và không âm; hiển thị lỗi inline "Giá tối thiểu không được lớn hơn giá tối đa" và chặn gọi API khi sai.
d. Nút "Áp dụng" (primary, màu vàng) và link "Xóa bộ lọc".
- Hành vi: checkbox/chip chỉ cập nhật state nháp; bấm "Áp dụng" mới đẩy vào URL và gọi API (trừ ô tìm kiếm và sort áp dụng ngay).
- Mobile (<1024px): sidebar chuyển thành nút "Bộ lọc" mở bottom sheet/drawer, có nút Áp dụng trong sheet.

## 5. Cột phải: Lưới sản phẩm
- Desktop: 3 cột (size mặc định 15 = 5 hàng). Tablet/mobile: 2 cột.
- Product card tối giản:
  - Ảnh vuông tỉ lệ 1:1, object-cover, bo góc, zoom nhẹ khi hover. `imagePath` null hoặc lỗi tải (onError) thì dùng ảnh placeholder.
  - Tên sản phẩm: tối đa 2 dòng, ellipsis.
  - Giá: `new Intl.NumberFormat("vi-VN", {style:"currency", currency:"VND"}).format(price)`. Nếu `price <= 0` thì hiển thị "Liên hệ".
  - Cả card là link tới `/products/{productId}`, có hiệu ứng hover shadow, có focus state cho bàn phím.
  - TUYỆT ĐỐI KHÔNG render: category, brand, description, stock, rating, review, nhãn sale, nút thêm giỏ hàng.

## 6. Phân trang (căn giữa dưới lưới)
- Nút lùi/tiến, số trang hiển thị 1-based = `number + 1`, trang hiện tại tô màu vàng, dạng rút gọn `1 2 3 4 ... 9` (có ellipsis khi nhiều trang), kèm chú thích "Trang 1 / 9".
- Disable "lùi" khi `first`, disable "tiến" khi `last`. Ẩn pagination khi `totalPages <= 1`.
- Đổi trang: scroll mượt lên đầu lưới.

## 7. Các trạng thái
- Loading: skeleton card (khối ảnh + 2 dòng chữ) cùng số lượng với size.
- Empty (`empty` hoặc content rỗng): minh họa + "Không tìm thấy sản phẩm phù hợp" + nút "Xóa bộ lọc".
- Error: hiển thị `message` từ API nếu có, mặc định "Không thể tải danh sách sản phẩm" + nút "Thử lại". Với 401 tạm thời, hiển thị thông báo chung, không crash.
- Nếu `page` hiện tại vượt `totalPages` sau khi đổi filter, reset về 0.

## 8. Đồng bộ URL & chống race condition
- Lưu toàn bộ state (page, keyword, categoryIds, brandIds, minPrice, maxPrice, sortBy, direction) trên URL query để share link và back/forward hoạt động đúng. Khởi tạo UI từ URL khi load trang.
- Dùng AbortController (hoặc request id) hủy/bỏ qua response cũ khi người dùng đổi filter nhanh.

---

# CÁC ĐIỂM THIẾT KẾ KHÔNG KHỚP DỮ LIỆU API (xử lý như sau)
- Chip "Màu Vàng": API KHÔNG có filter màu. KHÔNG triển khai filter/chip màu.
- Số lượng sản phẩm cạnh từng danh mục/thương hiệu: API list không trả số lượng. KHÔNG hiển thị số, trừ khi API category/brand hiện có đã trả sẵn field count. Nếu có thì dùng, nếu không thì bỏ.
- Danh sách thương hiệu mẫu (Streetwear Co., Saigon Soul, ...) chỉ là dữ liệu minh họa của thiết kế, dữ liệu thật lấy từ API.
- Endpoint brand hiện có thể chưa public (khách chưa đăng nhập có thể bị 401): nếu tải brand thất bại thì ẩn section "Thương hiệu" êm, KHÔNG làm hỏng cả trang.
- Tên sản phẩm mẫu trong thiết kế (Áo thun nam basic Streetwear, ...) chỉ là mock, không hardcode vào code. Có thể dùng làm dữ liệu mock cho môi trường dev nếu dự án có sẵn cơ chế mock.

# CHECKLIST NGHIỆM THU
- [ ] Header/Footer giữ nguyên từ layout chính, không bị trùng lặp.
- [ ] Gọi đúng `GET /api/v1/products` với repeated params, không gửi `isActive`.
- [ ] Mọi thay đổi keyword/filter/sort đều reset page=0; page UI là 1-based.
- [ ] Debounce search; hủy request cũ; state đồng bộ với URL.
- [ ] Card chỉ có ảnh, tên, giá; `price <= 0` hiển thị "Liên hệ"; ảnh lỗi dùng placeholder.
- [ ] Đủ 3 trạng thái loading/empty/error; validate khoảng giá phía client.
- [ ] Responsive: 3 cột desktop, 2 cột mobile, sidebar thành drawer/bottom sheet.
- [ ] Type-check, lint, build đều pass; không có lỗi console.

Khi hoàn thành, báo cáo: danh sách file đã tạo/sửa, các giả định đã đưa ra, và những điểm lệch so với thiết kế (nếu có).
