# Admin Product Media API Specification

Tài liệu mô tả các API media dành cho Admin quản lý ảnh sản phẩm

- Phiên bản: `1.0`
- Ngày cập nhật: `2026-12-27`
- Base path: `/api/v1/admin`
- Phạm vi: `ProductMedia`

## 1. Tổng quan mô hình media

Media được lưu theo Product và có thể được dùng chung bởi nhiều ProductVariant.

```text
Product
  └── ProductMedia  (media chung của sản phẩm)
```

Luồng quản lý media:

```text
Xem danh sách product (dành cho admin)
        ↓
Chọn product cụ thể
        ↓
Xem danh sách ProductMedia
        ↓
Upload ảnh vào Product
```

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

Các status thường gặp:

| HTTP status | Ý nghĩa |
|---:|---|
| `200` | Lấy, cập nhật hoặc xóa thành công |
| `201` | Upload media thành công |
| `400` | File/media không hợp lệ hoặc vi phạm business rule |
| `401` | Thiếu hoặc access token không hợp lệ |
| `403` | User không có role ADMIN |
| `404` | Product, variant hoặc media không tồn tại |
| `500` | Lỗi hệ thống |

## 3. ProductMedia API

### 3.1. Lấy danh sách media của Product

```http
GET /api/v1/admin/products/{productId}/media
```

Path parameter:

| Tên | Kiểu | Bắt buộc | Mô tả |
|---|---|---:|---|
| `productId` | integer | Có | ID Product |

Danh sách được sắp xếp theo `position`, sau đó theo `mediaId`.

Response:

```json
{
  "status": "success",
  "code": 200,
  "message": "Lấy danh sách media của sản phẩm thành công",
  "data": [
    {
      "mediaId": 12,
      "productId": 5,
      "url": "https://cdn.example.com/product-black.jpg",
      "mediaType": "IMAGE",
      "altText": "Áo thun màu đen",
      "position": 0,
      "featured": true
    }
  ]
}
```

`ProductMedia` fields:

| Field | Kiểu | Nullable | Mô tả |
|---|---|---:|---|
| `mediaId` | integer | Không | ID media |
| `productId` | integer | Không | Product sở hữu media |
| `url` | string | Không | URL file trên Cloudinary |
| `mediaType` | string | Không | Hiện tại là `IMAGE` |
| `altText` | string | Có | Nội dung alt text |
| `position` | integer | Không | Thứ tự hiển thị trong Product |
| `featured` | boolean | Không | Media đại diện của Product |

### 3.2. Upload một media cho Product

```http
POST /api/v1/admin/products/{productId}/media
Content-Type: multipart/form-data
```

Form-data:

| Field | Kiểu | Bắt buộc | Mô tả |
|---|---|---:|---|
| `file` | file | Có | Một file ảnh |
| `mediaType` | string | Không | Mặc định `IMAGE` |
| `altText` | string | Không | Alt text của ảnh |

Ví dụ:

```bash
curl -X POST \
  "http://localhost:8080/api/v1/admin/products/5/media" \
  -H "Authorization: Bearer <admin-access-token>" \
  -F "file=@product-black.jpg" \
  -F "mediaType=IMAGE" \
  -F "altText=Áo thun màu đen"
```

Quy tắc:

- Mỗi request chỉ upload một ảnh.
- Media mới được thêm vào cuối danh sách.
- Nếu Product chưa có media featured, media đầu tiên tự động được chọn featured.
- Hiện tại chỉ hỗ trợ upload `IMAGE`.
- Các loại `VIDEO`, `EXTERNAL_VIDEO`, `MODEL_3D` chưa được hỗ trợ upload.
- File rỗng hoặc không hợp lệ trả `400`.

Response HTTP `201 Created`:

```json
{
  "status": "success",
  "code": 201,
  "message": "Upload media thành công",
  "data": {
    "mediaId": 12,
    "productId": 5,
    "url": "https://cdn.example.com/product-black.jpg",
    "mediaType": "IMAGE",
    "altText": "Áo thun màu đen",
    "position": 0,
    "featured": true
  }
}
```

### 3.3. Cập nhật media

```http
PUT /api/v1/admin/product-media/{mediaId}
Content-Type: application/json
```

Request:

```json
{
  "altText": "Áo thun màu đen mặt trước",
  "position": 1,
  "isFeatured": true
}
```

Các field đều tùy chọn:

| Field | Kiểu | Validation | Mô tả |
|---|---|---|---|
| `altText` | string | Tối đa 500 ký tự | Cập nhật alt text |
| `position` | integer | Không được âm | Cập nhật thứ tự hiển thị |
| `isFeatured` | boolean | Không | Đặt/bỏ media featured |

Quy tắc `isFeatured`:

- `true`: media hiện tại trở thành featured và các media khác của Product bị bỏ featured.
- `false`: media hiện tại không còn featured; Product có thể tạm thời không có media featured.
- Không truyền field: giữ nguyên giá trị hiện tại.

Response HTTP `200 OK` trả về `ProductMediaResponse` đã cập nhật.

### 3.4. Xóa media Product

```http
DELETE /api/v1/admin/product-media/{mediaId}
```

Quy tắc:

- Media không tồn tại trả `404`.
- Không thể xóa media đang được gắn với bất kỳ ProductVariant nào.
- Nếu media đang được sử dụng, API trả `400`:

  ```json
  {
    "status": "error",
    "code": 400,
    "message": "Media đang được sử dụng bởi biến thể"
  }
  ```

- Khi xóa thành công, backend xóa record database và file tương ứng trên Cloudinary.

Response HTTP `200 OK`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Xóa media thành công"
}
```

## 4. TypeScript interfaces

```ts
export interface ProductMedia {
  mediaId: number;
  productId: number;
  url: string;
  mediaType: string;
  altText: string | null;
  position: number;
  featured: boolean;
}

export interface ProductMediaUpdateRequest {
  altText?: string;
  position?: number;
  isFeatured?: boolean;
}

export interface ApiResponse<T> {
  status: string;
  code: number;
  message: string;
  data?: T;
}
```

## 6. Gợi ý xây dựng UI Admin

### Product media manager

1. Gọi `GET /products/{productId}/media` khi mở màn hình.
2. Hiển thị media theo `position`.
3. Upload ảnh bằng multipart field `file`.
4. Cho phép chỉnh alt text, position và featured.
5. Khi xóa, nếu backend trả `400` vì media đang được variant sử dụng, hiển thị message lỗi và giữ item trên UI.


## 7. Known limitations

- Upload hiện chỉ hỗ trợ một ảnh mỗi request.
- `mediaType` hiện chỉ hỗ trợ `IMAGE` khi upload.
- Chưa có API upload nhiều ảnh cùng lúc.
- Một ProductMedia có thể được dùng bởi nhiều ProductVariant.
- Không thể xóa ProductMedia đang được variant sử dụng.

## 8. Frontend checklist

- [ ] Gửi access token ADMIN cho mọi request.
- [ ] Dùng field multipart `file` khi upload.
- [ ] Không gửi nhiều file trong cùng request upload hiện tại.
- [ ] Dùng `position` để render đúng thứ tự media.
- [ ] Dùng `featured` để hiển thị ảnh đại diện.
- [ ] Không cho phép xóa media đang được variant sử dụng.
- [ ] Refresh lại danh sách sau upload/update/assign/delete thành công.
