# Product List API Specification

Tài liệu mô tả API lấy danh sách product dành cho trang products của users. Nội dung phản ánh đúng implementation hiện tại của backend, dùng làm contract cho Frontend/AI Agent triển khai UI.

- Phiên bản: `1.0`
- Ngày cập nhật: `2026-12-02`
- Endpoint: `GET /api/v1/products`
- Phạm vi: danh sách product, filter, sort, pagination
- Không thuộc phạm vi: chi tiết product, media, options, variants

## Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [Quy ước chung](#2-quy-ước-chung)
3. [Data models](#3-data-models)
4. [API danh sách products](#4-api-danh-sách-products)
5. [Hướng dẫn triển khai UI](#5-hướng-dẫn-triển-khai-ui)
6. [TypeScript interfaces](#6-typescript-interfaces)
7. [Ví dụ gọi API](#7-ví-dụ-gọi-api)
8. [Known limitations](#8-known-limitations)
9. [Checklist cho Frontend/AI Agent](#9-checklist-cho-frontendantai-agent)
10. [Tài liệu liên quan](#10-tài-liệu-liên-quan)

## 1. Tổng quan

Base URL:

```text
http://localhost:8080
```

Production/staging dùng base URL tương ứng của môi trường triển khai.

Endpoint:

```http
GET /api/v1/products
```

Lấy danh sách product đang hiển thị, có hỗ trợ:

- Tìm kiếm theo tên
- Lọc theo category
- Lọc theo brand
- Lọc theo khoảng giá
- Sắp xếp
- Phân trang

API không có request body. Toàn bộ input gửi qua query param.

### Authentication hiện trạng

Hiện tại `WebSecurityConfig` đang dùng `anyRequest().authenticated()`, nên endpoint này vẫn yêu cầu access token dù đây là API dành cho trang products của users.

Theo kế hoạch, backend sẽ được chỉnh để cho phép public `GET /api/v1/products/**`. Tài liệu này mô tả contract theo hướng public.

Trong thời gian chờ backend chỉnh security:

- Request không có token có thể nhận `401 Unauthorized`.
- Frontend có thể tạm gửi access token nếu người dùng đã đăng nhập.
- Sau khi backend permitAll, frontend bỏ yêu cầu token cho endpoint này.

Response lỗi xác thực hiện tại:

```json
{
  "status": "fail",
  "code": 401,
  "message": "Missing or invalid token"
}
```

## 2. Quy ước chung

### 2.1 Response envelope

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
- Với API danh sách, `data` là một `Page<ProductResponse>` và luôn có giá trị.
- Lỗi validation trả về **field error đầu tiên**, không trả toàn bộ danh sách lỗi.
- `status` của lỗi nghiệp vụ/validation là `error`; lỗi security là `fail`.

### 2.2 Pagination

API trả về Spring `Page` trong `data`. Frontend nên dùng các field ổn định sau:

| Field | Kiểu | Ý nghĩa |
|---|---|---|
| `content` | array | Danh sách product của trang hiện tại |
| `number` | number | Trang hiện tại, bắt đầu từ `0` |
| `size` | number | Số item mỗi trang |
| `totalElements` | number | Tổng số product thỏa filter |
| `totalPages` | number | Tổng số trang |
| `numberOfElements` | number | Số item thực tế trên trang hiện tại |
| `first` | boolean | Có phải trang đầu |
| `last` | boolean | Có phải trang cuối |
| `empty` | boolean | Trang hiện tại rỗng |

Spring có thể trả thêm metadata như `pageable`, `sort`. Frontend không nên phụ thuộc vào cấu trúc chi tiết của các object này.

Lưu ý:

- `page` là zero-based. UI hiển thị số trang nên cộng `1`.
- `size` là kích thước trang đã yêu cầu, không phải số item thực tế.
- Khi danh sách rỗng, `totalPages = 0`, `first = true`, `last = true`, `empty = true`.

### 2.3 JSON field naming

Trong `ProductResponse`, field active có JSON key là:

```json
{
  "active": true
}
```

Không phải `isActive`.

### 2.4 Thời gian và tiền tệ

- `createdAt`, `updatedAt` là ISO-8601 string, ví dụ `2026-12-01T10:15:30Z`.
- `price` là `number` kiểu `double`.
- API không trả field currency.
- Giá trị `price` được hiểu là VND, không cần nhân thêm đơn vị.
- Product chưa có variant có thể có `price = 0.0`.

## 3. Data models

### 3.1 `ProductResponse`

Dùng cho từng item trong `data.content`.

| Field | Kiểu | Nullable | Ghi chú |
|---|---|---:|---|
| `productId` | int | Không | ID product, dùng để điều hướng sang trang detail |
| `name` | string | Không | Tên product |
| `price` | number | Không | Giá product; có thể `0.0` |
| `description` | string | Có | Hiện tại **luôn `null`** do mapper không map field này |
| `imagePath` | string | Có | URL ảnh đại diện |
| `active` | boolean | Không | Public list chỉ trả product active, nên giá trị luôn `true` |
| `createdAt` | string | Có | Thời gian tạo, ISO-8601 |
| `updatedAt` | string | Có | Thời gian cập nhật, ISO-8601 |

`ProductResponse` hiện **không có**:

- `categoryId`, `category`, `categoryName`
- `brandId`, `brand`, `brandName`
- `isDeleted`
- `variants`, `media`
- `stock`, `inventoryQuantity`
- `rating`, `reviewCount`
- `currency`

Ví dụ một item:

```json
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
```

### 3.2 `ProductSearchRequest`

Query param của API list.

| Param | Kiểu | Default | Validation | Hành vi |
|---|---|---:|---|---|
| `page` | int | `0` | `>= 0` | Trang, bắt đầu từ `0` |
| `size` | int | `15` | `1–100` | Số item mỗi trang |
| `keyword` | string | null | Tối đa 200 ký tự | Tìm LIKE theo `name`, không tìm theo description |
| `categoryIds` | int[] | null | — | Lọc theo đúng các category ID |
| `parentCategoryId` | int | null | — | Lọc product thuộc category con trực tiếp của category cha |
| `brandIds` | int[] | null | — | Lọc theo đúng các brand ID |
| `minPrice` | number | `0.0` | `>= 0` | Giá tối thiểu |
| `maxPrice` | number | null | `>= 0` | Giá tối đa; nếu có `minPrice` thì không được nhỏ hơn |
| `sortBy` | string | `createdAt` | Chỉ `name`, `price`, `createdAt` | Field sắp xếp |
| `direction` | string | `desc` | `asc` hoặc `desc` | Không phân biệt hoa/thường |

Gửi array nên dùng repeated query param:

```text
?categoryIds=1&categoryIds=2&brandIds=3&brandIds=4
```

Không nên phụ thuộc vào dạng comma-separated nếu frontend không kiểm soát được encoding.

Public list không có param `isActive`. Không nên gửi `isActive` và không dựa vào param này để lọc.

### 3.3 `Page<ProductResponse>`

Cấu trúc `data`:

```json
{
  "content": [],
  "totalElements": 0,
  "totalPages": 0,
  "number": 0,
  "size": 15,
  "numberOfElements": 0,
  "first": true,
  "last": true,
  "empty": true
}
```

Spring có thể trả thêm `pageable` và `sort`. Các field trên là phần nên dùng.

## 4. API danh sách products

### `GET /api/v1/products`

Lấy danh sách product đang hiển thị cho trang products của users.

**Auth hiện tại:** cần access token do security config hiện tại.

**Auth sau khi backend chỉnh:** public.

**Query params:** xem `ProductSearchRequest`.

**Điều kiện lọc hiện tại:**

- Chỉ lấy product `isActive = true`.
- Chỉ lấy product thuộc category chưa bị xóa (`category.deleted = false`).
- Không tự động loại product đã xóa mềm (`Product.isDeleted` không được filter).
- Không tự động loại brand đã xóa mềm (`Brand.isDeleted` không được filter).
- `keyword` chỉ tìm theo `name`.
- `categoryIds` lọc theo đúng category ID, không bao gồm category con.
- `parentCategoryId` chỉ khớp product thuộc category con trực tiếp có parent tương ứng.
- Product gán trực tiếp vào category cha sẽ không khớp `parentCategoryId`.
- `minPrice`/`maxPrice` lọc theo `product.price`, không phải giá variant.
- Nếu gửi cả `categoryIds` và `parentCategoryId`, cả hai điều kiện được áp dụng cùng lúc (AND).

### Request mẫu

Trang đầu, mặc định:

```http
GET /api/v1/products
```

Tìm kiếm và sắp xếp:

```http
GET /api/v1/products?page=0&size=15&keyword=ao&sortBy=createdAt&direction=desc
```

Lọc category con và brand:

```http
GET /api/v1/products?page=1&size=20&categoryIds=3&categoryIds=4&brandIds=2&minPrice=100000&maxPrice=500000&sortBy=price&direction=asc
```

Lọc theo category cha:

```http
GET /api/v1/products?parentCategoryId=1&page=0&size=12
```

### Response thành công

```json
{
  "status": "success",
  "code": 200,
  "message": "Lấy danh sách sản phẩm",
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
  "message": "Lấy danh sách sản phẩm",
  "data": {
    "content": [],
    "totalElements": 0,
    "totalPages": 0,
    "number": 0,
    "size": 15,
    "numberOfElements": 0,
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
| 401 | `Missing or invalid token` | Thiếu/sai token khi security hiện tại còn chặn |
| 500 | `Đã có lỗi xảy ra với hệ thống` | Lỗi không mong đợi |

### Thứ tự ưu tiên xử lý

Backend xử lý theo thứ tự:

1. Validate `minPrice`/`maxPrice`.
2. Validate `parentCategoryId` nếu có.
3. Validate `sortBy`.
4. Validate `direction`.
5. Query database với filter tương ứng.
6. Map sang `ProductResponse`.
7. Trả `Page` trong `ApiResponse`.

## 5. Hướng dẫn triển khai UI

### 5.1 Luồng load trang

1. Đọc filter/sort/page từ URL hoặc state.
2. Build query param.
3. Gọi `GET /api/v1/products`.
4. Nếu thành công, render `data.content`.
5. Render pagination từ `number`, `size`, `totalPages`, `totalElements`.
6. Nếu lỗi, hiển thị error state và nút retry.

Nên giữ filter/sort/page trên URL để có thể share link và back/forward đúng trạng thái.

### 5.2 Product card

Mỗi item trong `data.content` render thành một card:

- Ảnh: `imagePath`.
- Tên: `name`.
- Giá: `price`.
- Link/click: `/products/{productId}`.

Không render các field không có trong response:

- Không render category name.
- Không render brand name.
- Không render description.
- Không render stock.
- Không render rating/review count.
- Không render variant price range.

Ảnh có thể `null`; cần fallback placeholder. Nên xử lý `onError` để thay ảnh lỗi bằng placeholder.

### 5.3 Hiển thị giá

`price` là số thực, đơn vị VND, không có currency field.

```ts
new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
}).format(product.price);
```

Nếu `price <= 0`, nên hiển thị “Liên hệ” hoặc “Đang cập nhật” thay vì `0 ₫`. Muốn có giá chính xác theo variant, cần gọi API product detail.

### 5.4 Search

- Debounce khoảng 300–500ms trước khi gọi API.
- Trim keyword trước khi gửi để tránh khoảng trắng thừa.
- Khi keyword thay đổi, reset `page = 0`.
- Keyword chỉ tìm theo `name`, không tìm theo description.
- Dùng `URLSearchParams` để encode tiếng Việt đúng.

### 5.5 Filter category

Có 2 cách:

- `parentCategoryId`: lọc product thuộc category con trực tiếp của category cha.
- `categoryIds`: lọc theo đúng các category ID.

Lưu ý:

- `parentCategoryId` không bao gồm product gán trực tiếp vào category cha.
- `parentCategoryId` chỉ đi 1 cấp con trực tiếp.
- Nếu cần lọc nhiều category cụ thể, dùng repeated `categoryIds`.
- Nếu gửi cả hai, điều kiện AND có thể làm kết quả hẹp hơn dự kiến.
- Khi filter thay đổi, reset `page = 0`.

Dữ liệu category cho filter có thể lấy từ API category public hiện có. API brand hiện chưa public, xem phần Known limitations.

### 5.6 Filter brand

- Dùng repeated `brandIds`.
- Khi filter thay đổi, reset `page = 0`.
- API list không trả brand name, nên UI cần danh sách brand từ API khác để render label.
- Hiện tại `GET /api/v1/brands` chưa được permitAll; cần backend chỉnh nếu muốn filter brand cho guest.

### 5.7 Filter giá

- `minPrice` mặc định `0.0`.
- `maxPrice` có thể bỏ trống.
- Validate `minPrice <= maxPrice` ở client trước khi gọi API.
- Giá filter dựa trên `product.price`, không phải giá variant.
- Product có `price = 0.0` vẫn có thể xuất hiện nếu filter giá cho phép.

### 5.8 Sort

Các lựa chọn hợp lệ:

| UI label | `sortBy` | `direction` |
|---|---|---|
| Mới nhất | `createdAt` | `desc` |
| Cũ nhất | `createdAt` | `asc` |
| Giá tăng dần | `price` | `asc` |
| Giá giảm dần | `price` | `desc` |
| Tên A–Z | `name` | `asc` |
| Tên Z–A | `name` | `desc` |

- `sortBy` phân biệt hoa/thường; luôn gửi đúng lowercase.
- `direction` không phân biệt hoa/thường.
- Khi sort thay đổi, reset `page = 0`.

### 5.9 Pagination

- Dùng `data.number` làm trang hiện tại.
- Hiển thị cho user: `data.number + 1`.
- Disable previous nếu `data.first`.
- Disable next nếu `data.last`.
- Dùng `data.totalPages` để render số trang.
- Dùng `data.totalElements` để hiển thị tổng kết quả.
- Nếu filter làm `page` vượt quá `totalPages`, reset về `0`.
- `size` tối đa `100`.

### 5.10 Loading, empty, error state

- Loading: skeleton card, không render dữ liệu cũ nếu đang đổi filter lớn.
- Empty: `data.empty === true` hoặc `data.content.length === 0`; hiển thị “Không tìm thấy sản phẩm phù hợp”.
- Error: hiển thị message từ `ApiResponse.message` nếu có; nếu không, dùng message mặc định.
- 401: hiện tại có thể xảy ra nếu backend chưa permitAll và request không có token.
- 400: thường do filter/sort không hợp lệ; hiển thị lỗi và cho user chỉnh filter.
- 500: hiển thị lỗi hệ thống và nút retry.

### 5.11 Tránh race condition

Khi user đổi filter/search nhanh, request cũ có thể về sau request mới. Nên:

- Dùng `AbortController` để hủy request cũ.
- Hoặc lưu request id và bỏ qua response không còn là request mới nhất.

## 6. TypeScript interfaces

```ts
export interface ApiResponse<T> {
  status: "success" | "error" | "fail";
  code: number;
  message: string;
  data?: T;
}

export interface ProductListItem {
  productId: number;
  name: string;
  price: number;
  description: string | null;
  imagePath: string | null;
  active: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
  pageable?: unknown;
  sort?: unknown;
}

export type ProductSortBy = "name" | "price" | "createdAt";
export type SortDirection = "asc" | "desc";

export interface ProductListQuery {
  page?: number;
  size?: number;
  keyword?: string;
  categoryIds?: number[];
  parentCategoryId?: number;
  brandIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  sortBy?: ProductSortBy;
  direction?: SortDirection;
}
```

## 7. Ví dụ gọi API

### 7.1 Build query param

```ts
export function buildProductListQuery(query: ProductListQuery): string {
  const params = new URLSearchParams();

  if (query.page !== undefined) {
    params.set("page", String(query.page));
  }

  if (query.size !== undefined) {
    params.set("size", String(query.size));
  }

  const keyword = query.keyword?.trim();
  if (keyword) {
    params.set("keyword", keyword);
  }

  query.categoryIds?.forEach((id) => {
    params.append("categoryIds", String(id));
  });

  if (query.parentCategoryId !== undefined) {
    params.set("parentCategoryId", String(query.parentCategoryId));
  }

  query.brandIds?.forEach((id) => {
    params.append("brandIds", String(id));
  });

  if (query.minPrice !== undefined) {
    params.set("minPrice", String(query.minPrice));
  }

  if (query.maxPrice !== undefined) {
    params.set("maxPrice", String(query.maxPrice));
  }

  if (query.sortBy) {
    params.set("sortBy", query.sortBy);
  }

  if (query.direction) {
    params.set("direction", query.direction);
  }

  return params.toString();
}
```

### 7.2 Fetch danh sách

```ts
const API_BASE_URL = "http://localhost:8080";

export async function getProductList(
  query: ProductListQuery,
  accessToken?: string,
): Promise<PageResponse<ProductListItem>> {
  const queryString = buildProductListQuery(query);

  const response = await fetch(
    `${API_BASE_URL}/api/v1/products?${queryString}`,
    {
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
    },
  );

  const body: ApiResponse<PageResponse<ProductListItem>> =
    await response.json();

  if (!response.ok || body.status !== "success" || !body.data) {
    throw new Error(body.message || "Không thể tải danh sách sản phẩm");
  }

  return body.data;
}
```

`accessToken` chỉ là workaround tạm thời trong lúc backend chưa permitAll. Sau khi backend chỉnh security, có thể bỏ tham số này.

### 7.3 Ví dụ gọi

```ts
const page = await getProductList({
  page: 0,
  size: 12,
  keyword: "áo thun",
  categoryIds: [3, 4],
  brandIds: [2],
  minPrice: 100000,
  maxPrice: 500000,
  sortBy: "price",
  direction: "asc",
});
```

## 8. Known limitations

Các điểm sau phản ánh API hiện tại và cần lưu ý khi làm UI:

1. `ProductResponse.description` luôn `null` do `ProductMapper` không map field này.
2. `ProductResponse` không trả `categoryId`, `brandId`, `category`, `brand`.
3. `ProductResponse` không trả `isDeleted`.
4. Public list không lọc `Product.isDeleted`, nên product đã xóa mềm vẫn có thể xuất hiện.
5. Public list không lọc `Brand.isDeleted`, nên product của brand đã xóa mềm vẫn có thể xuất hiện.
6. Public list chỉ lọc `category.deleted = false`.
7. Không có stock/inventory trong list response; UI không thể hiển thị chính xác trạng thái hết hàng.
8. Không có variant price trong list response; `product.price` có thể là `0.0` hoặc không phản ánh giá variant.
9. Không có media gallery trong list response; chỉ có `imagePath`.
10. Không có rating/review count trong list response.
11. `parentCategoryId` chỉ lọc category con trực tiếp, không lọc toàn bộ cây con.
12. `categoryIds` không tự bao gồm category con.
13. `keyword` chỉ tìm theo `name`, không tìm theo description.
14. `sortBy` chỉ chấp nhận `name`, `price`, `createdAt` và phân biệt hoa/thường.
15. `minPrice`/`maxPrice` lọc theo `product.price`, không phải giá variant.
16. Hiện tại endpoint vẫn cần access token do security config; backend sẽ chỉnh sau.
17. `GET /api/v1/brands` hiện chưa public, nên filter brand cho guest cần backend chỉnh thêm.
18. `ProductResponse.active` luôn `true` trong public list; không cần hiển thị badge inactive.

## 9. Checklist cho Frontend/AI Agent

- Dùng `GET /api/v1/products`.
- Không gửi request body.
- Dùng `data.content` để render danh sách.
- Dùng `data.number`, `data.size`, `data.totalElements`, `data.totalPages` cho pagination.
- `page` là zero-based; UI hiển thị 1-based.
- `size` tối đa `100`.
- Reset `page = 0` khi đổi keyword, filter hoặc sort.
- Gửi array filter dạng repeated params: `categoryIds=1&categoryIds=2`.
- Không gửi `isActive` cho public list.
- `sortBy` chỉ dùng `name`, `price`, `createdAt`.
- `direction` chỉ dùng `asc` hoặc `desc`.
- Validate `minPrice <= maxPrice` trước khi gọi API.
- Dùng field `active` từ response; không dùng `isActive`.
- Không dựa vào `description` từ list response.
- Không hiển thị category/brand name nếu chưa có dữ liệu từ API khác.
- Không hiển thị stock/rating nếu chưa có field tương ứng.
- Xử lý `imagePath` null và ảnh lỗi bằng placeholder.
- Xử lý `price <= 0` bằng “Liên hệ” hoặc “Đang cập nhật”.
- Xử lý empty state khi `content` rỗng.
- Xử lý `401` trong thời gian backend chưa permitAll.
- Debounce search và hủy request cũ để tránh race condition.
- Điều hướng sang `/products/{productId}` khi click product card.