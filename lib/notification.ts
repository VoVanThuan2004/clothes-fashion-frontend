import type { ReactNode } from "react";
import type { NotificationInstance } from "antd/es/notification/interface";

type NotificationTask = (api: NotificationInstance) => void;

const DEFAULT_DURATION = 4;

let notificationApi: NotificationInstance | null = null;
const pendingTasks: NotificationTask[] = [];

export function registerNotification(api: NotificationInstance | null) {
  notificationApi = api;

  if (!api) return;

  const tasks = pendingTasks.splice(0, pendingTasks.length);
  tasks.forEach((task) => task(api));
}

function run(task: NotificationTask) {
  if (notificationApi) task(notificationApi);
  else pendingTasks.push(task);
}

export const notify = {
  success: (title: ReactNode, description?: ReactNode) =>
    run((api) =>
      api.success({ title, description, duration: DEFAULT_DURATION }),
    ),
  error: (title: ReactNode, description?: ReactNode) =>
    run((api) => api.error({ title, description, duration: DEFAULT_DURATION })),
  info: (title: ReactNode, description?: ReactNode) =>
    run((api) => api.info({ title, description, duration: DEFAULT_DURATION })),
  warning: (title: ReactNode, description?: ReactNode) =>
    run((api) =>
      api.warning({ title, description, duration: DEFAULT_DURATION }),
    ),
};
