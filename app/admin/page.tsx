export default function AdminDashboardPage() {
  return (
    <Placeholder
      title="Dashboard"
      description="Tổng quan hoạt động của VT Shop sẽ được hiển thị tại đây."
    />
  );
}

function Placeholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="rounded-2xl bg-admin-card p-6 shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <h2 className="font-display text-xl font-semibold text-admin-main">
        {title}
      </h2>
      <p className="mt-2 text-sm text-admin-muted">{description}</p>
    </section>
  );
}
