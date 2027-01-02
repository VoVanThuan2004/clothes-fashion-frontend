Kế hoạch fix UI media cho ProductVariantPage
Mục tiêu: bổ sung đầy đủ 4 thao tác theo mục 11 của docs/admin-product-variant-api.md — get media variant, get thư viện media của product, assign/update (PUT toàn bộ mediaIds + featuredMediaId), delete association (DELETE). Không upload ảnh trong flow variant (theo doc: upload vào Product trước).
1. Thêm nút Media vào bảng variant — components/admin/products/variants/ProductVariantTable.tsx
- Thêm prop onMedia: (variant: ProductVariantDetail) => void.
- Thêm TableIconButton với icon Images (cùng style nút Media/Options trong ProductTable.tsx), title/label "Quản lý media {variantName}", đặt trước nút Sửa.
- Tăng nhẹ min-w nếu cần để không chật cột thao tác.
2. Tạo modal quản lý media — components/admin/products/variants/ProductVariantMediaModal.tsx (mới)
Component presentational theo pattern các modal hiện tại (dialog z-[70], aria-modal, nút đóng, footer Hủy/Lưu, hiển thị lỗi role="alert", LoaderCircle khi pending). Nội dung:
- Header: tên modal + variant.variantName, link phụ tới /admin/products/{productId}/media để upload thêm media gốc nếu thiếu.
- Khu vực "Media đã gán / sẽ gán" (draft list từ GET variant media):
- Hiển thị thumbnail (ProductThumbnail), alt text, badge "Ảnh đại diện".
- Nút lên/xuống để sắp xếp thứ tự (position = thứ tự trong mediaIds); nút chọn ảnh đại diện (star/radio); nút gỡ media.
- State selectedIds: number[] và featuredId: number | null, khởi tạo/sync từ variantMedia query khi mở modal hoặc sau khi data đổi.
- Khu vực "Thư viện media sản phẩm" (từ useProductMedia(productId)):
- Grid thumbnail các ProductMedia của product; click để thêm/bỏ khỏi selectedIds; đánh dấu item đã có trong variant; chống trùng theo mediaId.
- Đang pending/error thì hiển thị loading/retry; không có media thì empty state + hướng dẫn sang trang media sản phẩm.
- Hành vi nút gỡ:
- Với media đã gán trên server: gọi DELETE ngay (có bước xác nhận inline 2 bước trong dòng để tránh lồng modal), sau đó danh sách sync lại từ query.
- Với media mới chọn chưa lưu: chỉ bỏ khỏi draft.
- Lưu thay đổi:
- Gọi PUT với { mediaIds: selectedIds, featuredMediaId: featuredId ?? undefined }.
- Validate phía UI: ít nhất 1 media (PUT không chấp nhận rỗng); featuredId luôn nằm trong selectedIds (nếu bỏ chọn ảnh đại diện thì tự chuyển sang phần tử đầu hoặc bỏ trống để backend tự chọn ảnh đầu); không trùng ID.
- Khi xóa hết media đã gán: dùng DELETE cho từng item, không gọi PUT rỗng.
- Disable nút lưu khi không có thay đổi hoặc đang mutation; hiển thị lỗi mutation từ page truyền xuống.
- Modal giữ mở sau khi lưu/gỡ để admin thấy kết quả; đóng bằng X/Hủy.
3. Nối vào components/admin/products/variants/ProductVariantPage.tsx
- Dùng các hook đã có:
- useProductMedia(productId) để lấy thư viện media sản phẩm.
- useProductVariantMedia(mediaVariant?.productVariantId ?? 0) (hook tự disable khi ID = 0) để get media variant đang chọn.
- useAssignProductVariantMedia, useRemoveProductVariantMedia cho 2 mutation.
- Thêm state mediaVariant: ProductVariantDetail | null.
- Handler:
- handleAssignMedia(payload) → mutateAsync({ productId, variantId, payload }), adminNotify.success("Cập nhật media biến thể thành công."), lỗi thì adminNotify.error + throw để modal hiển thị lỗi.
- handleRemoveMedia(mediaId) → mutateAsync({ productId, variantId, mediaId }), notify thành công/lỗi.
- Truyền onMedia={setMediaVariant} xuống ProductVariantTable.
- Render <ProductVariantMediaModal> với dữ liệu query, trạng thái pending/error của query + mutation, handlers trên; khi đóng reset mediaVariant và reset lỗi mutation (giống các modal hiện tại).
- Không đụng các phần create/edit/generate/inventory/status/delete hiện có; vẫn dùng variant.images legacy không đổi.
4. Không cần sửa hooks/service
Các hook/service media variant đã triển khai ở bước trước đã đủ (GET/PUT/DELETE, query key, invalidate variant list + product-detail, setQueryData sau PUT). Modal chỉ tiêu thụ chúng.
5. Kiểm tra sau triển khai
- npx tsc --noEmit và npm run lint cho các file sửa/thêm.
- Kiểm tra thủ công các luồng: mở modal get đúng media variant theo position; thêm/bớt media từ thư viện product; đổi thứ tự + ảnh đại diện rồi lưu (PUT nhận đúng mediaIds/featuredMediaId); gỡ 1 media đã gán (DELETE, list refresh); gỡ hết media; product chưa có media; lỗi API/404 hiển thị đúng và retry được.