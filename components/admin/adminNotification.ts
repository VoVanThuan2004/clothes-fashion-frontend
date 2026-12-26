import { notify } from "@/lib/notification";

/** Ant Design notification helpers for admin CRUD feedback. */
export const adminNotify = {
  success: (message: string) => notify.success("Thành công", message),
  error: (message: string) => notify.error("Có lỗi xảy ra", message),
};
