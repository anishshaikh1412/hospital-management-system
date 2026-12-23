const DashboardGraphCard = ({ title, subtitle, badge, breakdown = [], children }) => {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
        {badge && (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {badge}
          </span>
        )}
      </div>

      <div className="h-72 w-full">{children}</div>

      {breakdown.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
          {breakdown.map((item) => (
            <span
              key={item.label}
              className="rounded-md bg-gray-50 px-2.5 py-1 text-xs text-gray-700 ring-1 ring-gray-200"
            >
              <span className="font-medium capitalize">{item.label}:</span> {item.value}
            </span>
          ))}
        </div>
      )}
    </section>
  );
};

export default DashboardGraphCard;
