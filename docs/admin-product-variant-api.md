# Admin Product Variant API Specification

Tài liệu mô tả các API dành cho Admin quản lý ProductVariant của một Product.

- Phiên bản: `1.0`
- Ngày cập nhật: `2026-12-31`
- Base path: `/api/v1/admin`
- Phạm vi: tạo, cập nhật, generate, xóa, inventory, trạng thái và media của ProductVariant
- Media của variant: xem mục 11
- ProductMedia gốc của Product: xem `docs/admin-product-media-api.md`

## 1. Tổng quan mô hình

```text
Product
  ├── ProductOption
  │     └── ProductOptionValue
  └── ProductVariant
          ├── optionValueIds
          ├── SKU
          ├── originalPrice / sellingPrice
          ├── Inventory
          └── ProductVariantMedia
```

ProductVariant đại diện cho một tổ hợp option values.

Ví dụ:

```text
Color = Black
Size = M
=> Variant: Basic T-Shirt Black - M
```

Mỗi Product không được có hai variant cùng `optionSignature`.

## 2. Authentication và response chung

Tất cả API yêu cầu access token của user có role `ADMIN`:

```http
Authorization: Bearer <admin-access-token>
```

Response thành công:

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

Status code thường gặp:

| HTTP | Trường hợp |
|---:|---|
| `200` | Lấy/cập nhật inventory/status/media/variant thành công |
| `201` | Tạo variant thành công |
| `204` | Xóa variant thành công |
| `400` | Validation, giá/SKU/option values không hợp lệ |
| `401` | Thiếu hoặc access token không hợp lệ |
| `403` | User không có role ADMIN |
| `404` | Product hoặc variant không tồn tại |
| `500` | Lỗi hệ thống |

## 3. ProductVariant response

Các API create, update, list, inventory và status trả về `ProductVariantDetailResponse`:

```json
{
  "productVariantId": 20,
  "productId": 5,
  "variantName": "Basic T-Shirt Black - M",
  "sku": "TS-BLK-M",
  "optionSignature": "10-15",
  "originalPrice": 350000.0,
  "sellingPrice": 299000.0,
  "active": true,
  "inventoryQuantity": 20,
  "optionValues": [
    {
      "optionValueId": 10,
      "value": "Black",
      "hexCode": "#000000",
      "position": 0
    },
    {
      "optionValueId": 15,
      "value": "M",
      "hexCode": null,
      "position": 1
    }
  ],
  "images": []
}
```

| Field | Kiểu | Mô tả |
|---|---|---|
| `productVariantId` | integer | ID variant |
| `productId` | integer | ID Product cha |
| `variantName` | string | Tên được backend tạo từ Product và values |
| `sku` | string/null | SKU của variant |
| `optionSignature` | string | Signature nhận diện tổ hợp values |
| `originalPrice` | number | Giá gốc |
| `sellingPrice` | number | Giá bán |
| `active` | boolean | Trạng thái variant |
| `inventoryQuantity` | integer | Số lượng tồn kho |
| `optionValues` | array | Values variant đang sử dụng |
| `images` | array | Field legacy `ProductVariantImage` |

`images` không phải flow media mới. Media mới của variant được quản lý bằng:

```http
GET /api/v1/admin/product-variants/{variantId}/media
PUT /api/v1/admin/product-variants/{variantId}/media
DELETE /api/v1/admin/product-variants/{variantId}/media/{mediaId}
```

Xem chi tiết tại mục 11.

## 4. Lấy danh sách variants của Product

```http
GET /api/v1/admin/products/{productId}/variants
```

Response:

```json
{
  "status": "success",
  "code": 200,
  "message": "Lấy danh sách biến thể của sản phẩm",
  "data": [
    {
      "productVariantId": 20,
      "productId": 5,
      "variantName": "Basic T-Shirt Black - M",
      "sku": "TS-BLK-M",
      "optionSignature": "10-15",
      "originalPrice": 350000.0,
      "sellingPrice": 299000.0,
      "active": true,
      "inventoryQuantity": 20,
      "optionValues": [],
      "images": []
    }
  ]
}
```

Quy tắc:

- Kết quả là danh sách, chưa phân trang.
- Product không tồn tại trả `404`.
- Dùng API này để render bảng variant trong Admin.

## 5. Tạo một variant thủ công

```http
POST /api/v1/admin/products/{productId}/variants
Content-Type: application/json
```

Request:

```json
{
  "sku": "TS-BLK-M",
  "originalPrice": 350000,
  "sellingPrice": 299000,
  "inventoryQuantity": 20,
  "optionValueIds": [10, 15]
}
```

Request fields:

| Field | Kiểu | Bắt buộc | Quy tắc |
|---|---|---:|---|
| `sku` | string | Không | Tối đa 100 ký tự, phải unique nếu có |
| `originalPrice` | number | Có | Không âm và phải nhỏ hơn `sellingPrice` |
| `sellingPrice` | number | Có | Không âm và phải lớn hơn `originalPrice` |
| `inventoryQuantity` | integer | Không | Không âm, mặc định `0` |
| `optionValueIds` | integer[] | Tùy Product | Phải chọn đủ mỗi option đúng một value |

Quy tắc `optionValueIds`:

- Nếu Product không có option, danh sách phải rỗng hoặc không truyền.
- Nếu Product có options, phải chọn đủ một value cho mỗi option.
- Không được chọn hai values thuộc cùng một option.
- Tất cả values phải thuộc Product hiện tại.
- Không được tạo tổ hợp đã tồn tại.
- Backend tự tạo `variantName` và `optionSignature`.
- Variant mới được tạo với trạng thái active.

Response HTTP `201 Created` trả về `ProductVariantDetailResponse`.

## 6. Generate variants từ toàn bộ options

```http
POST /api/v1/admin/products/{productId}/variants/generate
Content-Type: application/json
```

Request:

```json
{
  "originalPrice": 350000,
  "sellingPrice": 299000,
  "inventoryQuantity": 20
}
```

Backend tạo tích Descartes của các option values.

Ví dụ:

```text
Color: Black, White
Size: S, M

=> Black-S
=> Black-M
=> White-S
=> White-M
```

Quy tắc:

- Variant đã tồn tại sẽ được bỏ qua.
- Nếu option chưa có value, API trả `400`.
- Nếu Product không có option, backend tạo một default variant.
- Các variant mới dùng chung giá và inventory từ request.
- SKU của variant generate là `null`.
- Response chỉ chứa các variant mới được tạo trong request đó.

Response HTTP `201 Created` trả về `ProductVariantDetailResponse[]`.

## 7. Cập nhật variant

```http
PUT /api/v1/admin/product-variants/{variantId}
Content-Type: application/json
```

Request:

```json
{
  "sku": "TS-BLK-M-NEW",
  "originalPrice": 360000,
  "sellingPrice": 310000,
  "optionValueIds": [10, 15]
}
```

Quy tắc:

- Cập nhật SKU, giá gốc và giá bán.
- Nếu `optionValueIds` là `null`, giữ nguyên option values hiện tại.
- Nếu truyền `optionValueIds`, danh sách mới phải đầy đủ và hợp lệ.
- Khi đổi option values, backend cập nhật `variantName`, `optionSignature` và associations.
- Không được tạo signature trùng với variant khác.
- SKU phải unique.
- Giá Product được tính lại theo selling price nhỏ nhất sau khi cập nhật.

Response HTTP `200 OK` trả về variant sau khi cập nhật.

## 8. Xóa variant

```http
DELETE /api/v1/admin/product-variants/{variantId}
```

Quy tắc:

- Variant không tồn tại trả `404`.
- Xóa variant và các association liên quan theo cascade.
- `ProductMedia` dùng chung không bị xóa.
- Nếu còn dữ liệu ảnh legacy `ProductVariantImage`, backend cố gắng xóa file legacy trên Cloudinary.
- Giá Product được tính lại sau khi xóa.

Response HTTP `204 No Content`:

```json
{
  "status": "success",
  "code": 204,
  "message": "Xoá biến thể sản phẩm thành công"
}
```

Frontend không nên phụ thuộc vào response body khi nhận status `204`.

## 9. Cập nhật inventory

```http
PUT /api/v1/admin/product-variants/{variantId}/inventory
Content-Type: application/json
```

Request:

```json
{
  "quantity": 25
}
```

Quy tắc:

- `quantity` bắt buộc.
- `quantity >= 0`.
- Nếu inventory chưa có, backend tạo inventory mới.
- Nếu đã có, backend cập nhật quantity và update time.
- Variant không tồn tại trả `404`.

Response HTTP `200 OK` trả về variant detail với `inventoryQuantity` mới.

## 10. Bật/tắt trạng thái variant

```http
PUT /api/v1/admin/product-variants/{variantId}/status
```

Không có request body.

Quy tắc:

- Variant active chuyển thành inactive.
- Variant inactive chuyển thành active.
- Response trả về variant detail sau khi đổi trạng thái.

Response mẫu:

```json
{
  "status": "success",
  "code": 200,
  "message": "Cập nhật trạng thái biến thể thành công",
  "data": {
    "productVariantId": 20,
    "active": false
  }
}
```

## 11. Quản lý media của ProductVariant

Media của variant được lưu qua `ProductVariantMedia` và tham chiếu đến `ProductMedia` của Product cha. Một `ProductMedia` có thể được dùng chung cho nhiều variant, vì vậy FE cần upload media vào Product trước rồi mới gán cho từng variant.

### 11.1. Lấy media của variant

```http
GET /api/v1/admin/product-variants/{variantId}/media
```

Response trả về danh sách theo thứ tự `position`:

```json
{
  "status": "success",
  "code": 200,
  "message": "Lấy danh sách media của biến thể thành công",
  "data": [
    {
      "id": 10,
      "variantId": 20,
      "media": {
        "mediaId": 101,
        "productId": 5,
        "url": "https://cdn.example.com/black-front.jpg",
        "mediaType": "IMAGE",
        "altText": "Basic T-Shirt Black",
        "position": 0,
        "featured": true
      },
      "position": 0,
      "featured": true
    }
  ]
}
```

### 11.2. Gán hoặc cập nhật toàn bộ media của variant

```http
PUT /api/v1/admin/product-variants/{variantId}/media
Content-Type: application/json
```

Request:

```json
{
  "mediaIds": [101, 102, 103],
  "featuredMediaId": 101
}
```

Quy tắc:

- `mediaIds` bắt buộc có ít nhất một phần tử và không được trùng ID.
- Tất cả media phải thuộc Product cha của variant.
- Thứ tự trong `mediaIds` quyết định `position` hiển thị.
- `featuredMediaId` không bắt buộc nhưng nếu truyền thì phải nằm trong `mediaIds`.
- Nếu không truyền `featuredMediaId`, media đầu tiên trong `mediaIds` được chọn làm ảnh đại diện.
- API thay thế toàn bộ danh sách hiện tại; media cũ không có trong request sẽ bị gỡ khỏi variant.
- Response trả về danh sách media sau khi gán, theo thứ tự mới.

Đây là API update duy nhất cho cấu hình media của variant. Hiện tại chưa có API `PATCH` để update riêng position hoặc featured của một media; FE cần gửi lại toàn bộ danh sách bằng `PUT`.

### 11.3. Gỡ media khỏi variant

```http
DELETE /api/v1/admin/product-variants/{variantId}/media/{mediaId}
```

API chỉ xóa association giữa variant và media. `ProductMedia` và file trên Cloudinary không bị xóa, vì media có thể đang được dùng bởi Product hoặc variant khác.

Nếu variant hoặc association không tồn tại, API trả `404 Not Found`.

### 11.4. TypeScript model

```ts
export interface ProductVariantMedia {
  id: number;
  variantId: number;
  media: ProductMedia;
  position: number;
  featured: boolean;
}

export interface AssignProductVariantMediaRequest {
  mediaIds: number[];
  featuredMediaId?: number;
}

export interface ProductMedia {
  mediaId: number;
  productId: number;
  url: string;
  mediaType: string;
  altText: string | null;
  position: number;
  featured: boolean;
}
```

Tên field boolean cần đối chiếu với Swagger response thực tế nếu backend serialize thành `isFeatured` thay vì `featured`.

### 11.5. Flow UI Admin

```text
Upload hoặc lấy ProductMedia của Product
        ↓
GET media hiện tại của Variant
        ↓
Admin chọn media, sắp xếp và chọn ảnh đại diện
        ↓
PUT toàn bộ mediaIds của Variant
        ↓
Refresh UI bằng response trả về
```

Khi admin gỡ riêng một media, gọi `DELETE` rồi tải lại danh sách. Không sử dụng các API upload ảnh legacy thuộc `ProductVariantImage`.

## 12. TypeScript interfaces

```ts
export interface ProductOptionValue {
  optionValueId: number;
  value: string;
  hexCode: string | null;
  position: number;
}

export interface ProductVariantDetail {
  productVariantId: number;
  productId: number;
  variantName: string;
  sku: string | null;
  optionSignature: string;
  originalPrice: number;
  sellingPrice: number;
  active: boolean;
  inventoryQuantity: number;
  optionValues: ProductOptionValue[];
  images: LegacyVariantImage[];
}

export interface LegacyVariantImage {
  imageId: number;
  url: string;
  publicId: string | null;
  position: number;
  primary: boolean;
}

export interface ProductVariantCreateRequest {
  sku?: string;
  originalPrice: number;
  sellingPrice: number;
  inventoryQuantity?: number;
  optionValueIds?: number[];
}

export interface ProductVariantUpdateRequest {
  sku?: string;
  originalPrice: number;
  sellingPrice: number;
  optionValueIds?: number[];
}

export interface GenerateVariantsRequest {
  originalPrice: number;
  sellingPrice: number;
  inventoryQuantity?: number;
}

export interface UpdateInventoryRequest {
  quantity: number;
}

export interface ApiResponse<T> {
  status: string;
  code: number;
  message: string;
  data?: T;
}
```

## 13. Gợi ý flow UI Admin

### Danh sách variants

1. Chọn Product.
2. Gọi `GET /api/v1/admin/products/{productId}/variants`.
3. Hiển thị variant name, SKU, option values, giá, inventory và trạng thái.
4. Cho phép mở form edit, inventory hoặc status.
5. Cho phép xóa sau khi confirm.

### Tạo variant thủ công

1. Load options/values bằng Product Option API.
2. Chọn một value cho mỗi option.
3. Nhập SKU, giá và inventory.
4. Gửi `optionValueIds` cùng request.
5. Refresh danh sách sau khi tạo thành công.

### Generate variants

1. Load toàn bộ options/values của Product.
2. Tính số tổ hợp dự kiến ở UI.
3. Nhập giá và inventory mặc định.
4. Gọi API generate.
5. Hiển thị các variant mới được tạo.
6. Variant đã tồn tại sẽ không nằm trong response mới.

### Quản lý media variant

Không upload ảnh trực tiếp trong flow tạo variant. Upload media vào Product bằng API trong `docs/admin-product-media-api.md`, sau đó dùng các API tại mục 11 để gán và cập nhật media cho variant.

## 14. Known limitations

- API lấy danh sách variant chưa phân trang.
- Generate dùng chung giá và inventory cho tất cả variant mới.
- SKU khi generate tự động là `null`.
- Chưa có API bulk update giá, SKU hoặc inventory.
- `images` trong response là field legacy `ProductVariantImage`.
- Media mới của variant phải quản lý qua `ProductVariantMedia`.
- Không thể tạo hai variant có cùng option signature.
- Product price được cập nhật theo selling price nhỏ nhất sau create/update/delete variant.

## 15. Frontend checklist

- [ ] Gửi access token ADMIN cho mọi request.
- [ ] Load options/values trước khi tạo variant.
- [ ] Chọn đúng một value cho mỗi option.
- [ ] Kiểm tra `originalPrice < sellingPrice`.
- [ ] Kiểm tra inventory không âm.
- [ ] Xử lý lỗi SKU hoặc option signature bị trùng.
- [ ] Dùng `optionValueIds` để tạo/update variant.
- [ ] Xác nhận trước khi xóa variant.
- [ ] Dùng API media riêng để gắn ảnh cho variant.
- [ ] Không dùng các API upload ảnh legacy `ProductVariantImage`.
- [ ] Khi đổi thứ tự hoặc ảnh đại diện, gửi lại toàn bộ `mediaIds` bằng API `PUT`.
- [ ] Chỉ dùng `DELETE` để gỡ association; không giả định media gốc đã bị xóa.
