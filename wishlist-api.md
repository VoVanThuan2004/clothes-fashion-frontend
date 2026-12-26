# Wishlist API Specification

Tài liệu mô tả các API wishlist dành cho Frontend triển khai chức năng yêu thích sản phẩm.

- Phiên bản: `1.0`
- Ngày cập nhật: `2026-12-25`
- Base path: `/api/v1/wish-lists`
- Phạm vi: thêm, xóa, kiểm tra và lấy danh sách wishlist

## 1. Tổng quan

Wishlist được lưu theo user đang đăng nhập. Client không truyền `userId`; backend lấy user từ JWT qua `@AuthenticationPrincipal`.

Các API:

| Method | Endpoint | Mục đích |
|---|---|---|
| `POST` | `/api/v1/wish-lists/{productId}` | Thêm product vào wishlist |
| `DELETE` | `/api/v1/wish-lists/{productId}` | Xóa một product khỏi wishlist |
| `DELETE` | `/api/v1/wish-lists` | Xóa toàn bộ wishlist |
| `GET` | `/api/v1/wish-lists` | Lấy wishlist có phân trang |
| `GET` | `/api/v1/wish-lists/check/{productId}` | Kiểm tra product đã được yêu thích chưa |

## 2. Authentication và response chung

Các API wishlist yêu cầu access token:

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
| `201` | Thêm wishlist thành công |
| `400` | Product đã tồn tại, inactive/deleted hoặc dữ liệu không hợp lệ |
| `401` | Chưa đăng nhập hoặc access token không hợp lệ |
| `404` | Product hoặc wishlist item không tồn tại |
| `500` | Lỗi hệ thống |

## 3. Thêm product vào wishlist

```http
POST /api/v1/wish-lists/{productId}
```

### Path parameter

| Tên | Kiểu | Bắt buộc | Mô tả |
|---|---|---:|---|
| `productId` | integer | Có | ID product cần thêm |

Không có request body.

### Response thành công

HTTP `201 Created`:

```json
{
  "status": "success",
  "code": 201,
  "message": "Added product in wish list"
}
```

### Business rules

- Product phải tồn tại.
- Product phải active và chưa bị xóa mềm.
- Một user không thể thêm cùng một product hai lần.
- Nếu product đã có trong wishlist, API trả `400`.

## 4. Xóa một product khỏi wishlist

```http
DELETE /api/v1/wish-lists/{productId}
```

Không có request body.

### Response thành công

HTTP `200 OK`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Remove product from wish list"
}
```

Nếu product chưa có trong wishlist của user hiện tại, API trả `404`.

## 5. Xóa toàn bộ wishlist

```http
DELETE /api/v1/wish-lists
```

Không có request body.

### Response thành công

HTTP `200 OK`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Clear all wish lists"
}
```

API chỉ xóa wishlist của user hiện tại, không ảnh hưởng user khác.

## 6. Lấy danh sách wishlist

```http
GET /api/v1/wish-lists?page=0&size=10
```

### Query parameters

| Tên | Kiểu | Mặc định | Mô tả |
|---|---|---:|---|
| `page` | integer | `0` | Trang hiện tại, bắt đầu từ `0` |
| `size` | integer | `10` | Số item tối đa trên một trang |

Dữ liệu được sắp xếp theo `addedAt` giảm dần, item mới thêm nằm trước.

### Response thành công

HTTP `200 OK`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Get wish lists",
  "data": {
    "content": [
      {
        "wishListId": 10,
        "productId": 25,
        "productName": "Áo thun basic",
        "productPrice": 199000.0,
        "productImage": "https://cdn.example.com/product.jpg",
        "addedAt": "2026-12-25T10:15:30Z"
      }
    ],
    "number": 0,
    "size": 10,
    "totalElements": 1,
    "totalPages": 1,
    "numberOfElements": 1,
    "first": true,
    "last": true,
    "empty": false
  }
}
```

### Pagination fields

| Field | Kiểu | Mô tả |
|---|---|---|
| `content` | array | Wishlist items của trang hiện tại |
| `number` | integer | Trang hiện tại, zero-based |
| `size` | integer | Kích thước trang đã yêu cầu |
| `totalElements` | integer | Tổng số item |
| `totalPages` | integer | Tổng số trang |
| `numberOfElements` | integer | Số item thực tế trong trang |
| `first` | boolean | Có phải trang đầu không |
| `last` | boolean | Có phải trang cuối không |
| `empty` | boolean | Trang hiện tại có rỗng không |

### Wishlist item fields

| Field | Kiểu | Nullable | Mô tả |
|---|---|---:|---|
| `wishListId` | integer | Không | ID wishlist item |
| `productId` | integer | Không | ID product, dùng để điều hướng product detail |
| `productName` | string | Không | Tên product |
| `productPrice` | number | Không | Giá hiện tại của Product |
| `productImage` | string | Có | URL ảnh từ `Product.imagePath` |
| `addedAt` | string | Có | Thời điểm thêm, ISO-8601 |

Lưu ý:

- `productPrice` là giá cấp Product, không phải giá của một ProductVariant cụ thể.
- `productImage` hiện dùng ảnh cover legacy `Product.imagePath`, chưa phải gallery `ProductMedia`.
- Response chưa bao gồm options, variants, inventory hoặc media chi tiết.

## 7. Kiểm tra product trong wishlist

```http
GET /api/v1/wish-lists/check/{productId}
```

### Response thành công

```json
{
  "status": "success",
  "code": 200,
  "message": "Check product in wish list",
  "data": true
}
```

Giá trị `data`:

- `true`: product đã nằm trong wishlist của user hiện tại.
- `false`: product chưa nằm trong wishlist.

## 8. TypeScript interfaces

```ts
export interface WishListItem {
  wishListId: number;
  productId: number;
  productName: string;
  productPrice: number;
  productImage: string | null;
  addedAt: string | null;
}

export interface WishListPage {
  content: WishListItem[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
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
getWishLists(page: number, size: number): Promise<ApiResponse<WishListPage>>;
addToWishList(productId: number): Promise<ApiResponse<undefined>>;
removeFromWishList(productId: number): Promise<ApiResponse<undefined>>;
clearWishList(): Promise<ApiResponse<undefined>>;
checkWishList(productId: number): Promise<ApiResponse<boolean>>;
```

## 9. Flow triển khai UI

### Product card/product detail

1. Gọi `GET /api/v1/wish-lists/check/{productId}` khi cần đồng bộ trạng thái.
2. Nếu `data = true`, hiển thị icon wishlist active.
3. Nếu chưa yêu thích, gọi `POST /api/v1/wish-lists/{productId}` khi user click.
4. Nếu đã yêu thích, gọi `DELETE /api/v1/wish-lists/{productId}`.
5. Chỉ cập nhật trạng thái local sau khi API thành công hoặc dùng optimistic update kèm rollback khi lỗi.

### Trang wishlist

1. Gọi `GET /api/v1/wish-lists?page=0&size=10`.
2. Render các item trong `data.content`.
3. Dùng `productId` để điều hướng tới `/products/{productId}`.
4. Dùng `number`, `totalPages`, `first`, `last` cho pagination.
5. Khi xóa item, remove item khỏi local state sau response thành công.

### Xóa toàn bộ

1. Hiển thị confirm dialog.
2. Gọi `DELETE /api/v1/wish-lists`.
3. Reset danh sách local về rỗng sau khi API thành công.

## 10. Known limitations

- Wishlist hiện lưu theo Product, chưa lưu theo ProductVariant.
- Chưa có API toggle trực tiếp.
- Chưa có bulk add/remove.
- Chưa có filter hoặc sort tùy chỉnh.
- Chưa trả gallery `ProductMedia`.
- Giá wishlist chưa phản ánh giá của variant được chọn.
- Product inactive/deleted đã nằm trong wishlist vẫn có thể xuất hiện khi lấy danh sách vì query hiện tại chưa lọc lại product status.

## 11. Frontend checklist

- [ ] Gửi access token cho mọi request wishlist.
- [ ] Không truyền `userId` từ frontend.
- [ ] Dùng `page = 0` cho trang đầu tiên.
- [ ] Xử lý `401` bằng auth flow chung.
- [ ] Xử lý `400` khi add duplicate.
- [ ] Xử lý `404` khi remove item không tồn tại.
- [ ] Dùng `productId` để mở product detail.
- [ ] Hiển thị fallback khi `productImage` là `null`.
- [ ] Không giả định wishlist item có variant hoặc inventory.
