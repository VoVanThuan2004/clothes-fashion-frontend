# Admin Product Option API Specification

Tài liệu mô tả các API dành cho Admin quản lý Product Option và danh sách Option Value tương ứng.

- Phiên bản: `1.0`
- Ngày cập nhật: `2026-12-27`
- Base path: `/api/v1/admin/products/{productId}/options`
- Phạm vi: `ProductOption` và `ProductOptionValue`

## 1. Tổng quan mô hình

```text
Product
  └── ProductOption
          └── ProductOptionValue
```

Ví dụ:

```text
Product: Basic T-Shirt
  ├── Option: Color
  │     ├── Black
  │     └── White
  └── Option: Size
        ├── S
        ├── M
        └── L
```

Option và value được tạo trước khi Admin tạo ProductVariant. Variant sẽ tham chiếu đến các `optionValueId` tương ứng.

## 2. Authentication và response chung

Tất cả API yêu cầu access token của user có role `ADMIN`:

```http
Authorization: Bearer <admin-access-token>
```

Response thành công sử dụng envelope:

```json
{
  "status": "success",
  "code": 200,
  "message": "...",
  "data": {}
}
```

Response lỗi:

```json
{
  "status": "error",
  "code": 400,
  "message": "Thông tin lỗi"
}
```

Các status code thường gặp:

| HTTP status | Ý nghĩa |
|---:|---|
| `200` | Lấy hoặc cập nhật thành công |
| `201` | Tạo option/value thành công |
| `204` | Xóa option/value thành công |
| `400` | Validation, trùng tên/value hoặc đang được variant sử dụng |
| `401` | Thiếu hoặc access token không hợp lệ |
| `403` | User không có role ADMIN |
| `404` | Product, option hoặc value không tồn tại/không thuộc parent resource |
| `500` | Lỗi hệ thống |

## 3. Data models

### 3.1. ProductOption

```json
{
  "optionId": 1,
  "name": "Color",
  "position": 0,
  "values": []
}
```

| Field | Kiểu | Mô tả |
|---|---|---|
| `optionId` | integer | ID option |
| `name` | string | Tên option, ví dụ `Color`, `Size` |
| `position` | integer | Thứ tự hiển thị option |
| `values` | array | Danh sách value thuộc option |

### 3.2. ProductOptionValue

```json
{
  "optionValueId": 10,
  "value": "Black",
  "hexCode": "#000000",
  "position": 0
}
```

| Field | Kiểu | Nullable | Mô tả |
|---|---|---:|---|
| `optionValueId` | integer | Không | ID value |
| `value` | string | Không | Tên value |
| `hexCode` | string | Có | Mã màu nếu option có hiển thị màu |
| `position` | integer | Không | Thứ tự hiển thị value |

## 4. API quản lý Option

### 4.1. Lấy danh sách options của Product

```http
GET /api/v1/admin/products/{productId}/options
```

Response:

```json
{
  "status": "success",
  "code": 200,
  "message": "Lấy danh sách option của sản phẩm",
  "data": [
    {
      "optionId": 1,
      "name": "Color",
      "position": 0,
      "values": [
        {
          "optionValueId": 10,
          "value": "Black",
          "hexCode": "#000000",
          "position": 0
        },
        {
          "optionValueId": 11,
          "value": "White",
          "hexCode": "#FFFFFF",
          "position": 1
        }
      ]
    }
  ]
}
```

Quy tắc:

- Options được sắp xếp theo `position` tăng dần.
- Values của mỗi option được sắp xếp theo `position` tăng dần.
- `values` có thể là mảng rỗng nếu option chưa có value.

### 4.2. Tạo option kèm danh sách values

```http
POST /api/v1/admin/products/{productId}/options
Content-Type: application/json
```

Request:

```json
{
  "name": "Color",
  "position": 0,
  "values": [
    {
      "value": "Black",
      "hexCode": "#000000",
      "position": 0
    },
    {
      "value": "White",
      "hexCode": "#FFFFFF",
      "position": 1
    }
  ]
}
```

Request fields:

| Field | Kiểu | Bắt buộc | Validation |
|---|---|---:|---|
| `name` | string | Có | Không rỗng, tối đa 100 ký tự |
| `position` | integer | Không | Thứ tự hiển thị |
| `values` | array | Không | Danh sách value tạo cùng option |
| `values[].value` | string | Có nếu có value | Không rỗng, tối đa 100 ký tự |
| `values[].hexCode` | string | Không | `#RGB` hoặc `#RRGGBB` |
| `values[].position` | integer | Không | Thứ tự value |

Quy tắc:

- Tên option không được trùng trong cùng Product.
- Value không được trùng trong cùng option.
- Nếu value có `position = 0` khi tạo cùng option, backend dùng index trong danh sách làm position.
- Nếu Product không tồn tại, trả `404`.

Response HTTP `201 Created` trả về option cùng toàn bộ values đã tạo.

### 4.3. Cập nhật option

```http
PUT /api/v1/admin/products/{productId}/options/{optionId}
Content-Type: application/json
```

Request:

```json
{
  "name": "Size",
  "position": 1
}
```

Quy tắc:

- Cập nhật `name` và `position` của option.
- Không cập nhật danh sách values trong API này.
- Không được đổi thành tên option đã tồn tại trong cùng Product.
- `optionId` phải thuộc `productId` trong URL.

Response HTTP `200 OK` trả về option sau khi cập nhật.

### 4.4. Xóa option

```http
DELETE /api/v1/admin/products/{productId}/options/{optionId}
```

Quy tắc:

- Không thể xóa option nếu một value của option đang được ProductVariant sử dụng.
- Nếu option đang được sử dụng, response:

  ```json
  {
    "status": "error",
    "code": 400,
    "message": "Option đang được sử dụng bởi biến thể, không thể xoá"
  }
  ```

- Nếu option không tồn tại hoặc không thuộc Product, trả `404`.
- Thành công trả HTTP `204 No Content`.

## 5. API quản lý Option Value

### 5.1. Tạo value cho option

```http
POST /api/v1/admin/products/{productId}/options/{optionId}/values
Content-Type: application/json
```

Request:

```json
{
  "value": "Large",
  "hexCode": null,
  "position": 2
}
```

Quy tắc:

- `value` bắt buộc, tối đa 100 ký tự.
- `hexCode` không bắt buộc.
- Nếu có `hexCode`, phải đúng format `#RGB` hoặc `#RRGGBB`.
- Value không được trùng trong cùng option.
- `optionId` phải thuộc `productId`.

Response HTTP `201 Created`:

```json
{
  "status": "success",
  "code": 201,
  "message": "Thêm giá trị option thành công",
  "data": {
    "optionValueId": 20,
    "value": "Large",
    "hexCode": null,
    "position": 2
  }
}
```

### 5.2. Cập nhật value

```http
PUT /api/v1/admin/products/{productId}/options/{optionId}/values/{valueId}
Content-Type: application/json
```

Request:

```json
{
  "value": "XL",
  "hexCode": null,
  "position": 3
}
```

Quy tắc:

- Cập nhật `value`, `hexCode` và `position`.
- Không được đổi thành value đã tồn tại trong cùng option.
- `valueId` phải thuộc đúng `optionId` và `productId`.
- Value đang được variant sử dụng hiện vẫn có thể được cập nhật.

Response HTTP `200 OK` trả về value sau khi cập nhật.

### 5.3. Xóa value

```http
DELETE /api/v1/admin/products/{productId}/options/{optionId}/values/{valueId}
```

Quy tắc:

- Không thể xóa value nếu value đang được ProductVariant sử dụng.
- Nếu đang được sử dụng, response:

  ```json
  {
    "status": "error",
    "code": 400,
    "message": "Giá trị option đang được sử dụng bởi biến thể, không thể xoá"
  }
  ```

- Nếu value không tồn tại hoặc không thuộc option/Product, trả `404`.
- Thành công trả HTTP `204 No Content`.

## 6. TypeScript interfaces

```ts
export interface ProductOptionValue {
  optionValueId: number;
  value: string;
  hexCode: string | null;
  position: number;
}

export interface ProductOption {
  optionId: number;
  name: string;
  position: number;
  values: ProductOptionValue[];
}

export interface ProductOptionValueRequest {
  value: string;
  hexCode?: string | null;
  position?: number;
}

export interface ProductOptionRequest {
  name: string;
  position?: number;
  values?: ProductOptionValueRequest[];
}

export interface ApiResponse<T> {
  status: string;
  code: number;
  message: string;
  data?: T;
}
```

## 7. Gợi ý xây dựng UI Admin

### Màn hình quản lý options

1. Chọn Product.
2. Gọi `GET /api/v1/admin/products/{productId}/options`.
3. Hiển thị mỗi option như một nhóm gồm tên, position và danh sách values.
4. Cho phép tạo option mới kèm nhiều values.
5. Cho phép chỉnh sửa tên/position của option.
6. Cho phép xóa option nếu backend không báo đang được variant sử dụng.

### Dropdown quản lý values

1. Chọn một option.
2. Hiển thị liệt kê danh sách values theo `position`.
3. Với option `Color`, hiển thị color picker dựa trên `hexCode`.
4. Với option `Size`, `Material` hoặc loại khác, không bắt buộc `hexCode`.
5. Cho phép thêm, sửa và xóa value.
6. Nếu backend báo value đang được variant sử dụng, giữ value trên UI và hiển thị lỗi.

### Flow chuẩn bị tạo ProductVariant

```text
Tạo Product
    ↓
Tạo Option: Color, Size
    ↓
Tạo Values: Black, White, S, M, L
    ↓
Tạo ProductVariant bằng optionValueIds
```

## 8. Known limitations

- Chưa có API reorder riêng cho option hoặc value; FE cập nhật `position` bằng API update.
- API update option không cập nhật values trong cùng request.
- Không thể xóa option/value đang được ProductVariant sử dụng.
- Chưa có API bulk update hoặc bulk delete values.
- Option/value chưa có slug hoặc code riêng; FE dùng ID để tham chiếu.
- `hexCode` chỉ là metadata hiển thị, không bắt buộc cho mọi loại option.
- Các API chỉ dành cho Admin, không dùng trực tiếp cho storefront.

## 9. Frontend checklist

- [ ] Gửi access token ADMIN cho mọi request.
- [ ] Load options và values bằng API GET trước khi render.
- [ ] Sắp xếp option/value theo `position`.
- [ ] Validate `name` và `value` không rỗng ở UI.
- [ ] Validate `hexCode` theo format màu nếu người dùng nhập.
- [ ] Dùng `optionValueId` khi tạo ProductVariant.
- [ ] Không cho phép xóa option/value nếu backend trả lỗi đang được variant sử dụng.
- [ ] Refresh dữ liệu sau create/update/delete thành công.
