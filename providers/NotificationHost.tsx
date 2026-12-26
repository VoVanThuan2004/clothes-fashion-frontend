"use client";

import { notification } from "antd";
import { useEffect } from "react";
import { registerNotification } from "@/lib/notification";

export function NotificationHost() {
  const [api, contextHolder] = notification.useNotification({
    placement: "topRight",
    duration: 4,
    maxCount: 3,
    showProgress: true,
    pauseOnHover: true,
  });

  useEffect(() => {
    registerNotification(api);

    return () => registerNotification(null);
  }, [api]);

  return contextHolder;
}
