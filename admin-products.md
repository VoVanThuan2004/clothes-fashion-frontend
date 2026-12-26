# Admin Product API Specification

Tài liệu mô tả API quản lý **product gốc** dành cho trang Admin. Nội dung phản ánh đúng implementation hiện tại của backend, dùng làm contract cho Frontend/AI Agent triển khai UI.

- Phiên bản: `1.0`
- Ngày cập nhật: `2026-12-01`
- Phạm vi: product gốc
- Không thuộc phạm vi: media, options, variants (xem ghi chú UI ở cuối tài liệu)

## Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [Authentication](#2-authentication)
3. [Quy ước chung](#3-quy-ước-chung)
4. [Data models](#4-data-models)
5. [API danh sách Admin](#5-api-danh-sách-admin)
6. [API bật/tắt active](#6-api-bậttắt-active)
7. [API thêm product gốc](#7-api-thêm-product-gốc)
8. [API cập nhật product gốc](#8-api-cập-nhật-product-gốc)
9. [API xóa product gốc](#9-api-xóa-product-gốc)
10. [Mapping UI Admin](#10-mapping-ui-admin)
11. [TypeScript interfaces](#11-typescript-interfaces)
12. [Known limitations](#12-known-limitations)
13. [Checklist cho Frontend/AI Agent](#13-checklist-cho-frontendantai-agent)

## 1. Tổng quan

Base URL:

```text
http://localhost:8080
```

Production/staging dùng base URL tương ứng của môi trường triển khai.

Các endpoint product gốc:

| Method | URL | Mục đích | Auth |
|---|---|---|---|
| `GET` | `/api/v1/admin/products` | Lấy danh sách product cho Admin | ADMIN |
| `PUT` | `/api/v1/admin/products/{productId}/active` | Bật/tắt trạng thái active | ADMIN |
| `POST` | `/api/v1/products` | Thêm product gốc | ADMIN |
| `PUT` | `/api/v1/products/{productId}` | Cập nhật product gốc | ADMIN |
| `DELETE` | `/api/v1/products/{productId}` | Xóa mềm product gốc | ADMIN |

Các API thêm/sửa/xóa nằm dưới `/api/v1/products/**` nhưng có `@PreAuthorize("hasRole('ADMIN')")`, nên vẫn yêu cầu role `ADMIN`.

## 2. Authentication

Gửi access token trong header:

```http
Authorization: Bearer <access_token>
```

- Thiếu token hoặc token không hợp lệ: `401 Unauthorized`.
- Không có role `ADMIN`: `403 Forbidden`.
- API product **không dùng refresh cookie**. Refresh cookie chỉ phục vụ luồng `/api/v1/auth`.

Response lỗi xác thực:

```json
{
  "status": "fail",
  "code": 401,
  "message": "Missing or invalid token"
}
```

```json
{
  "status": "fail",
  "code": 403,
  "message": "You do not have permission to access this resource"
}
```

## 3. Quy ước chung

### 3.1 Response envelope

Mọi response thành công đều bọc trong `ApiResponse<T>`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Thông báo",
  "data": {}
}
```

- `data` có thể bị lược bỏ nếu giá trị là `null`.
- Lỗi validation trả về **field error đầu tiên**, không trả toàn bộ danh sách lỗi.
- `status` của lỗi nghiệp vụ/validation là `error`; lỗi security là `fail`.

### 3.2 Pagination

API danh sách trả về Spring `Page` trong `data`. Frontend nên dùng các field ổn định sau:

| Field | Kiểu | Ý nghĩa |
|---|---|---|
| `content` | array | Danh sách item của trang hiện tại |
| `number` | number | Trang hiện tại, bắt đầu từ `0` |
| `size` | number | Số item mỗi trang |
| `totalElements` | number | Tổng số item |
| `totalPages` | number | Tổng số trang |
| `first` | boolean | Có phải trang đầu |
| `last` | boolean | Có phải trang cuối |
| `empty` | boolean | Trang hiện tại rỗng |

Spring có thể trả thêm metadata như `pageable`, `sort`, `numberOfElements`. Frontend không nên phụ thuộc vào cấu trúc chi tiết của `pageable`.

### 3.3 JSON field naming

Trong `ProductResponse`, field active có JSON key là:

```json
{
  "active": true
}
```

Không phải `isActive`.

Tuy nhiên query param lọc trạng thái của API danh sách vẫn là:

```text
isActive=true
```

### 3.4 Thời gian và tiền tệ

- `createdAt`, `updatedAt` là ISO-8601 string, ví dụ `2026-12-01T10:15:30Z`.
- `price` là `number` (double). API không trả field currency.
- Product chưa có variant có thể có `price = 0.0`.

## 4. Data models

### 4.1 `ProductResponse`

Dùng cho danh sách và response của create/update.

| Field | Kiểu | Ghi chú |
|---|---|---|
| `productId` | int | ID product |
| `name` | string | Tên product |
| `price` | number | Giá hiện tại của product |
| `description` | string \| null | Hiện tại **luôn `null`** do mapper không map field này |
| `imagePath` | string \| null | URL ảnh đại diện |
| `active` | boolean | Trạng thái active; JSON key là `active` |
| `createdAt` | string | Thời gian tạo, ISO-8601 |
| `updatedAt` | string | Thời gian cập nhật, ISO-8601 |

`ProductResponse` hiện **không có**: `category`, `categoryId`, `brand`, `brandId`, `isDeleted`.

Ví dụ:

```json
{
  "productId": 12,
  "name": "Áo thun nam basic",
  "price": 199000.0,
  "description": null,
  "imagePath": "https://res.cloudinary.com/example/image/upload/v1/product.jpg",
  "active": false,
  "createdAt": "2026-12-01T10:15:30Z",
  "updatedAt": "2026-12-01T10:20:00Z"
}
```

### 4.2 `ProductRequest`

Dùng làm JSON part trong create/update.

| Field | Kiểu | Bắt buộc | Validation | Ghi chú |
|---|---|---|---|---|
| `name` | string | Có | 2–200 ký tự | Không được blank |
| `description` | string | Không | Tối đa 5000 ký tự | Có thể bỏ trống |
| `categoryId` | int | Có | > 0 | Category phải tồn tại và chưa bị xóa |
| `brandId` | int | Có | > 0 | Brand phải tồn tại |

`ProductRequest` **không có** `price`, `active`, `image`. Ảnh là multipart part riêng.

Ví dụ:

```json
{
  "name": "Áo thun nam basic",
  "description": "Áo thun cotton form regular",
  "categoryId": 3,
  "brandId": 2
}
```

### 4.3 `AdminProductSearchRequest`

Kế thừa `ProductSearchRequest` và thêm `isActive`.

| Param | Kiểu | Default | Validation | Hành vi |
|---|---|---:|---|---|
| `page` | int | `0` | >= 0 | Trang, bắt đầu từ 0 |
| `size` | int | `15` | 1–100 | Số item mỗi trang |
| `keyword` | string | null | Tối đa 200 ký tự | Tìm LIKE theo `name`, không tìm theo description |
| `categoryIds` | int[] | null | — | Lọc theo đúng các category ID |
| `parentCategoryId` | int | null | — | Lọc product thuộc category con trực tiếp của category cha |
| `brandIds` | int[] | null | — | Lọc theo đúng các brand ID |
| `minPrice` | number | `0.0` | >= 0 | Giá tối thiểu |
| `maxPrice` | number | null | >= 0 | Giá tối đa; nếu có `minPrice` thì không được nhỏ hơn |
| `sortBy` | string | `createdAt` | Chỉ `name`, `price`, `createdAt` | Field sắp xếp |
| `direction` | string | `desc` | `asc` hoặc `desc` | Không phân biệt hoa/thường |
| `isActive` | boolean | null | — | Bỏ trống = không lọc active |

Gửi array nên dùng repeated query param:

```text
?categoryIds=1&categoryIds=2&brandIds=3&brandIds=4
```

Không nên phụ thuộc vào dạng comma-separated nếu frontend không kiểm soát được encoding.

## 5. API danh sách Admin

### `GET /api/v1/admin/products`

Lấy danh sách product gốc cho trang quản trị.

**Auth:** `ADMIN`

**Query params:** xem `AdminProductSearchRequest`.

**Điều kiện lọc hiện tại:**

- Chỉ lấy product thuộc category chưa bị xóa (`category.deleted = false`).
- Không tự động loại product đã xóa mềm (`Product.isDeleted` không được filter).
- `keyword` chỉ tìm theo `name`.
- `parentCategoryId` chỉ khớp product thuộc category con có parent tương ứng; product gán trực tiếp vào category cha sẽ không khớp.
- `minPrice`/`maxPrice` lọc theo `product.price`.

### Request mẫu

```http
GET /api/v1/admin/products?page=0&size=15&keyword=ao&isActive=true&sortBy=createdAt&direction=desc
Authorization: Bearer <access_token>
```

```http
GET /api/v1/admin/products?page=1&size=20&categoryIds=3&categoryIds=4&brandIds=2&minPrice=100000&maxPrice=500000&sortBy=price&direction=asc
Authorization: Bearer <access_token>
```

### Response thành công

```json
{
  "status": "success",
  "code": 200,
  "message": "Lấy danh sách sản phẩm cho admin",
  "data": {
    "content": [
      {
        "productId": 12,
        "name": "Áo thun nam basic",
        "price": 199000.0,
        "description": null,
        "imagePath": "https://res.cloudinary.com/example/image/upload/v1/product.jpg",
        "active": true,
        "createdAt": "2026-12-01T10:15:30Z",
        "updatedAt": "2026-12-01T10:20:00Z"
      }
    ],
    "pageable": {
      "pageNumber": 0,
      "pageSize": 15,
      "offset": 0,
      "paged": true,
      "unpaged": false
    },
    "totalElements": 1,
    "totalPages": 1,
    "last": true,
    "size": 15,
    "number": 0,
    "numberOfElements": 1,
    "first": true,
    "empty": false
  }
}
```

### Response rỗng

```json
{
  "status": "success",
  "code": 200,
  "message": "Lấy danh sách sản phẩm cho admin",
  "data": {
    "content": [],
    "totalElements": 0,
    "totalPages": 0,
    "number": 0,
    "size": 15,
    "first": true,
    "last": true,
    "empty": true
  }
}
```

### Lỗi thường gặp

| HTTP | Message | Nguyên nhân |
|---:|---|---|
| 400 | `Trang phải lớn hơn hoặc bằng 0` | `page < 0` |
| 400 | `Kích thước trang phải lớn hơn 0` | `size < 1` |
| 400 | `Kích thước trang tối đa là 100` | `size > 100` |
| 400 | `Từ khóa tối đa 200 ký tự` | `keyword` quá dài |
| 400 | `Giá tối thiểu không được âm` | `minPrice < 0` |
| 400 | `Giá tối đa không được âm` | `maxPrice < 0` |
| 400 | `Giá tối thiểu không được lớn hơn giá tối đa` | `minPrice > maxPrice` |
| 400 | `Trường sắp xếp không hợp lệ: ...` | `sortBy` ngoài danh sách cho phép |
| 400 | `Chiều sắp xếp không hợp lệ: ...` | `direction` khác `asc`/`desc` |
| 400 | `Danh mục không phải danh mục cha` | `parentCategoryId` trỏ tới category con |
| 404 | `Danh mục không tồn tại` | `parentCategoryId` không tồn tại |
| 401 | `Missing or invalid token` | Thiếu/sai token |
| 403 | `You do not have permission to access this resource` | Không phải ADMIN |

## 6. API bật/tắt active

### `PUT /api/v1/admin/products/{productId}/active`

Toggle trạng thái active của product. Không có request body.

**Auth:** `ADMIN`

**Path param:**

| Param | Kiểu | Ghi chú |
|---|---|---|
| `productId` | int | ID product |

**Business rules:**

- Nếu product không tồn tại: `404`.
- Nếu product đã xóa mềm: `400` với message `Product is deleted, so can not active product`.
- Nếu hợp lệ: đảo trạng thái `isActive` và trả về trạng thái mới.

### Response thành công

Khi bật:

```json
{
  "status": "success",
  "code": 200,
  "message": "Actived product successfully",
  "data": true
}
```

Khi tắt:

```json
{
  "status": "success",
  "code": 200,
  "message": "Inactived product successfully",
  "data": false
}
```

Frontend nên dùng `data` để cập nhật UI, không dùng `message` vì message có thể là tiếng Anh.

### Lỗi thường gặp

| HTTP | Message | Nguyên nhân |
|---:|---|---|
| 404 | `Sản phẩm không tồn tại` | `productId` không tồn tại |
| 400 | `Product is deleted, so can not active product` | Product đã xóa mềm |
| 401 | `Missing or invalid token` | Thiếu/sai token |
| 403 | `You do not have permission to access this resource` | Không phải ADMIN |

## 7. API thêm product gốc

### `POST /api/v1/products`

Thêm product gốc.

**Auth:** `ADMIN`

**Content-Type:** `multipart/form-data`

**Multipart parts:**

| Part | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `productRequest` | JSON | Có | JSON của `ProductRequest`; part phải có content type `application/json` |
| `image` | file | Có | Ảnh đại diện product |

### FormData mẫu

```js
const formData = new FormData();

formData.append(
  "productRequest",
  new Blob(
    [
      JSON.stringify({
        name: "Áo thun nam basic",
        description: "Áo thun cotton form regular",
        categoryId: 3,
        brandId: 2,
      }),
    ],
    { type: "application/json" }
  )
);

formData.append("image", imageFile);

await fetch(`${BASE_URL}/api/v1/products`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${accessToken}`,
  },
  body: formData,
});
```

Không tự set header `Content-Type` khi dùng `FormData`; browser sẽ tự thêm boundary.

### Response thành công

HTTP `201 Created`

```json
{
  "status": "success",
  "code": 201,
  "message": "Thêm sản phẩm thành công",
  "data": {
    "productId": 12,
    "name": "Áo thun nam basic",
    "price": 0.0,
    "description": null,
    "imagePath": "https://res.cloudinary.com/example/image/upload/v1/product.jpg",
    "active": false,
    "createdAt": "2026-12-01T10:15:30Z",
    "updatedAt": "2026-12-01T10:15:30Z"
  }
}
```

### Hành vi hiện tại

- Product mới mặc định `active = false`.
- Product mới mặc định `price = 0.0`.
- `description` được lưu vào DB nhưng response trả `null` do mapper chưa map field này.
- Ảnh được upload lên Cloudinary; `imagePath` là URL Cloudinary.
- Sau khi tạo, cần gọi API active nếu muốn product hiển thị ở public.

### Lỗi thường gặp

| HTTP | Message | Nguyên nhân |
|---:|---|---|
| 400 | `Tên sản phẩm không được để trống` | `name` blank |
| 400 | `Tên sản phẩm phải từ 2 đến 200 ký tự` | `name` sai độ dài |
| 400 | `Mô tả không được vượt quá 5000 ký tự` | `description` quá dài |
| 400 | `Danh mục không được để trống` | Thiếu `categoryId` |
| 400 | `ID danh mục phải là số dương` | `categoryId <= 0` |
| 400 | `Thương hiệu không được để trống` | Thiếu `brandId` |
| 400 | `ID thương hiệu phải là số dương` | `brandId <= 0` |
| 400 | `Vui lòng upload ảnh cho sản phẩm` | Thiếu `image` |
| 400 | `Upload media thất bại` / lỗi Cloudinary | Upload ảnh thất bại |
| 404 | `Danh mục không tồn tại` | Category không tồn tại hoặc đã xóa |
| 404 | `Thương hiệu không tồn tại` | Brand không tồn tại |
| 401 | `Missing or invalid token` | Thiếu/sai token |
| 403 | `You do not have permission to access this resource` | Không phải ADMIN |

## 8. API cập nhật product gốc

### `PUT /api/v1/products/{productId}`

Cập nhật product gốc.

**Auth:** `ADMIN`

**Content-Type:** `multipart/form-data`

**Path param:**

| Param | Kiểu | Ghi chú |
|---|---|---|
| `productId` | int | ID product cần cập nhật |

**Multipart parts:**

| Part | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `productRequest` | JSON | Có | JSON đầy đủ của `ProductRequest` |
| `image` | file | Không | Nếu có, thay ảnh cũ; nếu không, giữ ảnh cũ |

Đây là cập nhật toàn bộ các field của `ProductRequest`, không phải partial update. Frontend phải gửi đầy đủ `name`, `categoryId`, `brandId`; `description` có thể bỏ trống.

### FormData mẫu

```js
const formData = new FormData();

formData.append(
  "productRequest",
  new Blob(
    [
      JSON.stringify({
        name: "Áo thun nam basic - Updated",
        description: "Mô tả mới",
        categoryId: 3,
        brandId: 2,
      }),
    ],
    { type: "application/json" }
  )
);

if (newImageFile) {
  formData.append("image", newImageFile);
}

await fetch(`${BASE_URL}/api/v1/products/12`, {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${accessToken}`,
  },
  body: formData,
});
```

### Response thành công

HTTP `200 OK`

```json
{
  "status": "success",
  "code": 200,
  "message": "Cập nhật sản phẩm thành công",
  "data": {
    "productId": 12,
    "name": "Áo thun nam basic - Updated",
    "price": 199000.0,
    "description": null,
    "imagePath": "https://res.cloudinary.com/example/image/upload/v1/product-updated.jpg",
    "active": true,
    "createdAt": "2026-12-01T10:15:30Z",
    "updatedAt": "2026-12-01T10:25:00Z"
  }
}
```

### Hành vi hiện tại

- Nếu có `image` mới: backend xóa ảnh cũ trên Cloudinary trước, sau đó upload ảnh mới.
- Nếu không có `image`: giữ nguyên ảnh hiện tại.
- Không thay đổi `price` hoặc `active`.
- `description` được lưu vào DB nhưng response trả `null` do mapper chưa map field này.
- Nếu upload ảnh mới thất bại sau khi đã xóa ảnh cũ, ảnh cũ có thể đã mất. Frontend nên upload ảnh mới thành công trước hoặc chấp nhận rủi ro hiện tại của backend.

### Lỗi thường gặp

| HTTP | Message | Nguyên nhân |
|---:|---|---|
| 404 | `Sản phẩm không tồn tại` | `productId` không tồn tại |
| 404 | `Danh mục không tồn tại` | Category không tồn tại hoặc đã xóa |
| 404 | `Thương hiệu không tồn tại` | Brand không tồn tại |
| 400 | Validation `ProductRequest` | Dữ liệu gửi lên không hợp lệ |
| 400 | Lỗi Cloudinary | Upload/xóa ảnh thất bại |
| 401 | `Missing or invalid token` | Thiếu/sai token |
| 403 | `You do not have permission to access this resource` | Không phải ADMIN |

## 9. API xóa product gốc

### `DELETE /api/v1/products/{productId}`

Xóa mềm product gốc.

**Auth:** `ADMIN`

**Path param:**

| Param | Kiểu | Ghi chú |
|---|---|---|
| `productId` | int | ID product cần xóa |

**Business rules:**

- Chỉ set `isDeleted = true`.
- Không set `active = false`.
- Không xóa ảnh Cloudinary.
- Không xóa media, options, variants liên quan.
- Gọi lại DELETE trên product đã xóa vẫn trả thành công.

### Response thành công

HTTP `200 OK`

```json
{
  "status": "success",
  "code": 200,
  "message": "Xóa sản phẩm thành công"
}
```

`data` bị lược bỏ vì `null`.

### Lỗi thường gặp

| HTTP | Message | Nguyên nhân |
|---:|---|---|
| 404 | `Sản phẩm không tồn tại` | `productId` không tồn tại |
| 401 | `Missing or invalid token` | Thiếu/sai token |
| 403 | `You do not have permission to access this resource` | Không phải ADMIN |

## 10. Mapping UI Admin

### 10.1 Danh sách product

Filter bar đề xuất:

| UI field | Query param | Ghi chú |
|---|---|---|
| Tìm kiếm | `keyword` | Tìm theo tên |
| Danh mục | `categoryIds` | Chọn một hoặc nhiều category ID |
| Danh mục cha | `parentCategoryId` | Chỉ dùng khi UI chọn category cha |
| Thương hiệu | `brandIds` | Chọn một hoặc nhiều brand ID |
| Giá từ | `minPrice` | Mặc định 0 |
| Giá đến | `maxPrice` | Có thể bỏ trống |
| Trạng thái | `isActive` | `true`, `false` hoặc bỏ trống |
| Sắp xếp | `sortBy` + `direction` | `name`, `price`, `createdAt` |
| Số item/trang | `size` | 1–100, mặc định 15 |
| Trang | `page` | Zero-based |

Bảng danh sách:

| Cột | Field | Ghi chú |
|---|---|---|
| Ảnh | `imagePath` | Fallback nếu ảnh lỗi |
| ID | `productId` | |
| Tên | `name` | |
| Giá | `price` | Format tiền theo UI |
| Active | `active` | JSON key là `active` |
| Ngày tạo | `createdAt` | Format ngày giờ |
| Ngày cập nhật | `updatedAt` | Format ngày giờ |
| Thao tác | — | Sửa, Xóa, Bật/tắt, placeholder Media/Options/Variants |

Không hiển thị category/brand trong bảng từ list response vì API hiện không trả các field này.

Phân trang:

- UI hiển thị trang 1-based.
- API nhận `page` 0-based.
- `page = uiPage - 1`.
- Dùng `totalPages`, `totalElements`, `first`, `last` để render nút phân trang.

### 10.2 Tạo product

Form fields:

- `name` — bắt buộc.
- `description` — không bắt buộc.
- `categoryId` — bắt buộc; lấy từ API category.
- `brandId` — bắt buộc; lấy từ API brand.
- `image` — bắt buộc.

Sau khi tạo thành công:

- Product mới có `active = false`.
- Nếu muốn hiển thị public, gọi tiếp API active.
- Refetch danh sách.

### 10.3 Sửa product

Form cần:

- `name`
- `description`
- `categoryId`
- `brandId`
- Ảnh mới (optional)

Vấn đề hiện tại: list API không trả `categoryId`, `brandId`, `description` thực tế. Vì vậy chỉ từ list response, Frontend không thể điền đầy đủ form sửa. Xem mục [Known limitations](#12-known-limitations).

Sau khi cập nhật thành công:

- Refetch danh sách.
- Cập nhật lại row tương ứng nếu cần.

### 10.4 Xóa product

- Hiển thị confirm trước khi gọi `DELETE`.
- Sau khi thành công, refetch danh sách.
- Do backend hiện không lọc product đã xóa mềm, product có thể vẫn xuất hiện sau khi refetch. Không nên chỉ xóa row khỏi UI mà không refetch.

### 10.5 Bật/tắt active

- Gọi `PUT /api/v1/admin/products/{productId}/active`.
- Không gửi body.
- Dùng `data` boolean để cập nhật trạng thái row.
- Nếu nhận `400 Product is deleted...`, hiển thị thông báo product đã xóa.

### 10.6 Placeholder cho Media/Options/Variants

Trong phase này chỉ triển khai product gốc, nhưng nên chuẩn bị UI cho các phase sau:

| Nút | Vị trí đề xuất | Hành vi phase này |
|---|---|---|
| `Media` / `Thư viện ảnh` | Row action hoặc tab trong product detail | Disable hoặc mở placeholder |
| `Options` / `Thuộc tính` | Row action hoặc tab | Disable hoặc mở placeholder |
| `Variants` / `Biến thể` | Row action hoặc tab | Disable hoặc mở placeholder |

Không gọi API media/options/variants trong phase này. Các API đó sẽ có tài liệu riêng khi triển khai.

### 10.7 Loading, empty, error state

- Loading: skeleton cho bảng, disable filter/pagination.
- Empty: hiển thị “Chưa có sản phẩm” và nút tạo product.
- 401: redirect login hoặc refresh token flow.
- 403: thông báo không có quyền.
- 404: thông báo không tìm thấy product/danh mục/thương hiệu.
- 400: hiển thị message từ backend gần vị trí field liên quan nếu có thể.
- 500: thông báo lỗi hệ thống chung.

## 11. TypeScript interfaces

```ts
export interface ApiResponse<T> {
  status: "success" | "error" | "fail";
  code: number;
  message: string;
  data?: T;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ProductResponse {
  productId: number;
  name: string;
  price: number;
  description: string | null;
  imagePath: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRequest {
  name: string;
  description?: string | null;
  categoryId: number;
  brandId: number;
}

export interface ProductSearchParams {
  page?: number;
  size?: number;
  keyword?: string;
  categoryIds?: number[];
  parentCategoryId?: number;
  brandIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "name" | "price" | "createdAt";
  direction?: "asc" | "desc";
  isActive?: boolean;
}
```

## 12. Known limitations

Các điểm sau phản ánh API hiện tại và cần lưu ý khi làm UI:

1. `ProductResponse` không trả `categoryId`, `brandId`, `category`, `brand`.
2. `ProductResponse.description` luôn `null` do `ProductMapper` không map field này.
3. `ProductResponse` không trả `isDeleted`.
4. Admin list không lọc `isDeleted`, nên product đã xóa mềm vẫn có thể xuất hiện trong danh sách.
5. `ProductRequest` không có `price`; giá product được cập nhật gián tiếp từ variant. Product chưa có variant có thể có `price = 0.0`.
6. Không có admin detail endpoint. `GET /api/v1/products/{productId}` là public detail, chỉ trả product `active` và chưa xóa, không dùng được để sửa product inactive/deleted.
7. `PUT /api/v1/products/{productId}/status` là toggle trùng chức năng với endpoint admin `/active`. Khuyến nghị dùng `/api/v1/admin/products/{productId}/active`.
8. Product delete là xóa mềm; không xóa ảnh, media, options, variants.
9. Active toggle sẽ lỗi `400` nếu product đã xóa mềm.
10. `POST/PUT` product dùng multipart với part JSON tên `productRequest`; không gửi JSON body thuần.

## 13. Checklist cho Frontend/AI Agent

- Luôn gửi `Authorization: Bearer <access_token>` cho tất cả API trong tài liệu.
- Dùng `data.content` để render danh sách.
- Dùng field `active` từ response; không dùng `isActive`.
- Dùng query param `isActive` khi lọc trạng thái.
- `page` là zero-based; UI hiển thị 1-based.
- `size` tối đa 100.
- `sortBy` chỉ dùng `name`, `price`, `createdAt`.
- `direction` chỉ dùng `asc` hoặc `desc`.
- Gửi array filter dạng repeated params: `categoryIds=1&categoryIds=2`.
- Tạo/sửa product dùng `FormData` với part `productRequest` là JSON blob và part `image` là file.
- Không tự set `Content-Type` khi gửi `FormData`.
- Sau create/update/delete/active phải refetch danh sách.
- Không hiển thị category/brand trong bảng nếu chưa có field tương ứng từ API.
- Không dựa vào `description` từ list response.
- Chuẩn bị nút Media/Options/Variants nhưng chưa gọi API trong phase này.
