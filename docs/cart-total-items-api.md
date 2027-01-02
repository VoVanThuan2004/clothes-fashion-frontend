# Cart Total Items API Specification

Tài liệu mô tả API lấy tổng số sản phẩm (số item distinct) trong giỏ hàng của user đang đăng nhập.

- Phiên bản: `1.0`
- Ngày cập nhật: `2027-01-02`
- Base path: `/api/v1/carts`
- Phạm vi: lấy tổng số item trong giỏ hàng

## 1. Tổng quan

API trả về số lượng item (distinct product variant) trong giỏ hàng của user hiện tại. Dùng cho badge số lượng trên icon giỏ hàng.

Endpoint:

| Method | Endpoint | Mục đích |
|---|---|---|
| `GET` | `/api/v1/carts/total-items` | Lấy tổng số item trong giỏ hàng |

## 2. Authentication và response chung

Yêu cầu access token:

```http
Authorization: Bearer <access-token>
```

Response thành công:

```json
{
  "status": "success",
  "code": 200,
  "message": "...",
  "data": 3
}
```

Response lỗi:

```json
{
  "status": "error",
  "code": 404,
  "message": "Giỏ hàng không tồn tại"
}
```

Các status cần xử lý:

| HTTP status | Ý nghĩa |
|---:|---|
| `200` | Request thành công |
| `401` | Chưa đăng nhập hoặc access token không hợp lệ |
| `404` | User chưa có giỏ hàng |
| `500` | Lỗi hệ thống |

## 3. Lấy tổng số item trong giỏ hàng

```http
GET /api/v1/carts/total-items
```

Không có request body/query.

### Response thành công

HTTP `200 OK`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Lấy tổng số sản phẩm trong giỏ hàng",
  "data": 3
}
```

`data` là số nguyên: số item distinct trong giỏ (số dòng cart item), không phải tổng quantity.

### Business rules

- User phải đăng nhập (lấy userId từ JWT).
- Nếu user chưa có giỏ hàng, API trả `404` (không tự tạo giỏ).
- Giá trị trả về là `cart.getCartItems().size()` (số variant distinct), không phải tổng quantity.

## 4. TypeScript interfaces

```ts
export interface ApiResponse<T> {
  status: string;
  code: number;
  message: string;
  data?: T;
}

// data: number
```

Client function:

```ts
getTotalCartItems(): Promise<ApiResponse<number>>;
```

## 5. Flow triển khai UI

1. Khi app load / sau mutation giỏ hàng, gọi `GET /api/v1/carts/total-items`.
2. Hiển thị số lượng trên badge icon giỏ hàng.
3. Nếu trả `404` (chưa có giỏ), hiển thị badge = 0.
4. Sau khi add/remove/update cart, gọi lại API để đồng bộ badge (hoặc dùng totalQuantity từ CartResponse).

## 6. Known limitations

- Trả 404 thay vì 0 khi chưa có giỏ hàng; FE cần xử lý fallback.
- Đếm số item distinct, không phải tổng quantity (mỗi variant tính 1).
- Không cache; gọi mỗi lần cần đồng bộ.

## 7. Frontend checklist

- [ ] Gửi access token.
- [ ] Xử lý `404` → badge = 0.
- [ ] Xử lý `401` bằng auth flow chung.
- [ ] Đồng bộ badge sau mutation cart.
- [ ] Không nhầm `total-items` (distinct) với `totalQuantity` (tổng số lượng).
