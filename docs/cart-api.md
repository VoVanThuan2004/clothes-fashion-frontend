# Cart API Specification

Tài liệu mô tả các API giỏ hàng dành cho Frontend triển khai chức năng giỏ hàng và tích hợp API.

- Phiên bản: `1.0`
- Ngày cập nhật: `2027-01-02`
- Base path: `/api/v1/carts`
- Phạm vi: thêm sản phẩm vào giỏ, lấy giỏ hàng, cập nhật số lượng, xóa sản phẩm khỏi giỏ

## 1. Tổng quan

Giỏ hàng được lưu theo user đang đăng nhập. Client không truyền `userId`; backend lấy user từ JWT qua `@AuthenticationPrincipal`. Mỗi user có một giỏ hàng duy nhất, tự động tạo khi cần.

Các API:

| Method | Endpoint | Mục đích |
|---|---|---|
| `POST` | `/api/v1/carts` | Thêm sản phẩm (variant) vào giỏ hàng |
| `GET` | `/api/v1/carts` | Lấy giỏ hàng của user hiện tại |
| `DELETE` | `/api/v1/carts/items/{cartItemId}` | Xóa một item khỏi giỏ hàng |
| `PUT` | `/api/v1/carts/{cartItemId}/quantity` | Cập nhật số lượng của một item |

## 2. Authentication và response chung

Các API cart yêu cầu access token:

```http
Authorization: Bearer <access-token>
```

Response thành công dùng envelope:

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

Các status cần xử lý:

| HTTP status | Ý nghĩa |
|---:|---|
| `200` | Request thành công |
| `400` | Dữ liệu không hợp lệ, vượt giới hạn số lượng hoặc không đủ tồn kho |
| `401` | Chưa đăng nhập hoặc access token không hợp lệ |
| `404` | Product variant hoặc cart item không tồn tại |
| `500` | Lỗi hệ thống |

## 3. Thêm sản phẩm vào giỏ hàng

```http
POST /api/v1/carts
Content-Type: application/json
```

### Request body

| Tên | Kiểu | Bắt buộc | Mô tả |
|---|---|---:|---|
| `productVariantId` | integer | Có | ID biến thể sản phẩm cần thêm |
| `quantity` | integer | Có | Số lượng muốn thêm (1–99) |

```json
{
  "productVariantId": 12,
  "quantity": 2
}
```

### Response thành công

HTTP `200 OK`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Thêm sản phẩm vào giỏ hàng thành công",
  "data": {
    "cartId": 5,
    "totalPrice": 598000.0,
    "totalQuantity": 2,
    "items": [
      {
        "cartItemId": 10,
        "productVariantId": 12,
        "productVariantName": "Áo thun basic - Size M",
        "productImage": "https://cdn.example.com/variant.jpg",
        "productPrice": 299000.0,
        "quantity": 2
      }
    ]
  }
}
```

### Business rules

- `productVariantId` phải tồn tại.
- `quantity` từ 1 đến 99.
- Nếu variant đã có trong giỏ, số lượng sẽ được cộng dồn (không tạo item mới).
- Tổng số lượng sau cộng dồn phải ≤ 99 cho mỗi variant.
- Tổng số lượng sau cộng dồn phải ≤ tồn kho của variant.
- Nếu vượt giới hạn, API trả `400` với message tương ứng.
- Nếu variant không tồn tại, API trả `404`.

## 4. Lấy giỏ hàng

```http
GET /api/v1/carts
```

Không có request body/query.

### Response thành công

HTTP `200 OK`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Lấy giỏ hàng của người dùng thành công",
  "data": {
    "cartId": 5,
    "totalPrice": 598000.0,
    "totalQuantity": 2,
    "items": [
      {
        "cartItemId": 10,
        "productVariantId": 12,
        "productVariantName": "Áo thun basic - Size M",
        "productImage": "https://cdn.example.com/variant.jpg",
        "productPrice": 299000.0,
        "quantity": 2
      }
    ]
  }
}
```

Nếu user chưa có giỏ, backend tự tạo giỏ rỗng và trả về.

## 5. Xóa sản phẩm khỏi giỏ hàng

```http
DELETE /api/v1/carts/items/{cartItemId}
```

### Path parameter

| Tên | Kiểu | Bắt buộc | Mô tả |
|---|---|---:|---|
| `cartItemId` | long | Có | ID item trong giỏ cần xóa |

Không có request body.

### Response thành công

HTTP `200 OK`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Xóa sản phẩm ra khỏi giỏ hàng thành công",
  "data": {
    "cartId": 5,
    "totalPrice": 0.0,
    "totalQuantity": 0,
    "items": []
  }
}
```

Nếu `cartItemId` không tồn tại hoặc không thuộc giỏ của user hiện tại, API trả `404`.

## 6. Cập nhật số lượng sản phẩm

```http
PUT /api/v1/carts/{cartItemId}/quantity?quantity=3
```

### Path parameter

| Tên | Kiểu | Bắt buộc | Mô tả |
|---|---|---:|---|
| `cartItemId` | long | Có | ID item trong giỏ cần cập nhật |

### Query parameter

| Tên | Kiểu | Bắt buộc | Mô tả |
|---|---|---:|---|
| `quantity` | integer | Có | Số lượng mới (1–99) |

### Response thành công

HTTP `200 OK`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Cập nhật số lượng sản phẩm thành công",
  "data": {
    "cartId": 5,
    "totalPrice": 897000.0,
    "totalQuantity": 3,
    "items": [
      {
        "cartItemId": 10,
        "productVariantId": 12,
        "productVariantName": "Áo thun basic - Size M",
        "productImage": "https://cdn.example.com/variant.jpg",
        "productPrice": 299000.0,
        "quantity": 3
      }
    ]
  }
}
```

### Business rules

- `cartItemId` phải tồn tại và thuộc giỏ của user hiện tại, nếu không trả `404`.
- `quantity` phải từ 1 đến 99 và ≤ tồn kho của variant, nếu không trả `400`.

## 7. Response fields

### CartResponse

| Field | Kiểu | Nullable | Mô tả |
|---|---|---:|---|
| `cartId` | long | Không | ID giỏ hàng |
| `totalPrice` | number | Không | Tổng giá trị giỏ hàng (sum price × quantity) |
| `totalQuantity` | integer | Không | Tổng số lượng item trong giỏ |
| `items` | array | Không | Danh sách CartItemResponse |

### CartItemResponse

| Field | Kiểu | Nullable | Mô tả |
|---|---|---:|---|
| `cartItemId` | long | Không | ID item trong giỏ, dùng cho update/remove |
| `productVariantId` | integer | Không | ID biến thể sản phẩm |
| `productVariantName` | string | Có | Tên biến thể (product + option values) |
| `productImage` | string | Có | URL ảnh biến thể |
| `productPrice` | number | Không | Giá của variant |
| `quantity` | integer | Không | Số lượng trong giỏ |

## 8. TypeScript interfaces

```ts
export interface CartItemResponse {
  cartItemId: number;
  productVariantId: number;
  productVariantName: string | null;
  productImage: string | null;
  productPrice: number;
  quantity: number;
}

export interface CartResponse {
  cartId: number;
  totalPrice: number;
  totalQuantity: number;
  items: CartItemResponse[];
}

export interface CartRequest {
  productVariantId: number;
  quantity: number; // 1-99
}

export interface ApiResponse<T> {
  status: string;
  code: number;
  message: string;
  data?: T;
}
```

Các client functions nên có:

```ts
getCart(): Promise<ApiResponse<CartResponse>>;
addToCart(request: CartRequest): Promise<ApiResponse<CartResponse>>;
removeCartItem(cartItemId: number): Promise<ApiResponse<CartResponse>>;
updateCartQuantity(cartItemId: number, quantity: number): Promise<ApiResponse<CartResponse>>;
```

## 9. Flow triển khai UI

### Thêm vào giỏ hàng (product detail)

1. User chọn variant và quantity, gọi `POST /api/v1/carts`.
2. Nếu thành công, cập nhật giỏ hàng local từ `data` trả về (hoặc gọi lại `GET /api/v1/carts`).
3. Hiển thị toast "Thêm vào giỏ thành công".
4. Nếu `400` (vượt tồn kho/giới hạn), hiển thị message lỗi từ backend.

### Trang giỏ hàng

1. Gọi `GET /api/v1/carts` khi vào trang.
2. Render `data.items`, tổng tiền `data.totalPrice`, tổng số lượng `data.totalQuantity`.
3. Dùng `cartItemId` cho các thao tác update/remove.

### Cập nhật số lượng

1. User thay đổi quantity (input/stepper).
2. Gọi `PUT /api/v1/carts/{cartItemId}/quantity?quantity=N`.
3. Cập nhật state từ response; nếu lỗi rollback về giá trị cũ.

### Xóa item

1. Hiển thị confirm (tùy chọn).
2. Gọi `DELETE /api/v1/carts/items/{cartItemId}`.
3. Remove item khỏi local state sau khi API thành công.

## 10. Known limitations

- Chưa có API xóa toàn bộ giỏ hàng (clear cart).
- Chưa có coupon/discount, phí ship, tax trong CartResponse.
- Giá và tồn kho lấy realtime từ ProductVariant, không snapshot tại thời điểm thêm.
- Concurrency: hai request cùng thêm variant có thể cộng dồn; backend xử lý create cart với DataIntegrityViolationException nhưng không lock inventory.
- Chưa có pagination (giỏ hàng thường nhỏ).

## 11. Frontend checklist

- [ ] Gửi access token cho mọi request cart.
- [ ] Không truyền `userId` từ frontend.
- [ ] Validate quantity 1–99 ở client nhưng vẫn xử lý lỗi từ backend.
- [ ] Dùng `cartItemId` (không phải productVariantId) cho update/remove.
- [ ] Cập nhật giỏ hàng từ response sau mỗi mutation.
- [ ] Xử lý `401` bằng auth flow chung.
- [ ] Xử lý `404` khi item không tồn tại.
- [ ] Hiển thị fallback khi `productImage` là `null`.
- [ ] Disable nút thêm khi tồn kho = 0.
