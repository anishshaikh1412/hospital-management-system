import { FaArrowLeft, FaArrowRight, FaSyncAlt } from 'react-icons/fa';

const DashboardFiltersBar = ({
  mode,
  setMode,
  year,
  setYear,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  threshold,
  setThreshold,
  loading,
  onApply,
  onRefresh,
}) => {
  const modeButtonClass = (active) =>
    `rounded-md px-3 py-1.5 text-sm font-medium transition ${
      active ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
    }`;

  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <span className="mb-1 block text-xs font-medium text-gray-500">Period</span>
          <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1">
            <button
              type="button"
              className={modeButtonClass(mode === 'year')}
              onClick={() => setMode('year')}
            >
              Yearly
            </button>
            <button
              type="button"
              className={modeButtonClass(mode === 'range')}
              onClick={() => setMode('range')}
            >
              Date Range
            </button>
          </div>
        </div>

        {mode === 'year' ? (
          <div>
            <span className="mb-1 block text-xs font-medium text-gray-500">Year</span>
            <div className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-2 py-1">
              <button
                type="button"
                aria-label="Previous year"
                className="rounded p-1 text-gray-600 hover:bg-gray-100"
                onClick={() => setYear((prev) => prev - 1)}
              >
                <FaArrowLeft className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[3.5rem] text-center text-sm font-semibold text-gray-800">
                {year}
              </span>
              <button
                type="button"
                aria-label="Next year"
                className="rounded p-1 text-gray-600 hover:bg-gray-100"
                onClick={() => setYear((prev) => prev + 1)}
              >
                <FaArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="graph-start-date"
                className="mb-1 block text-xs font-medium text-gray-500"
              >
                Start Date
              </label>
              <input
                id="graph-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
              />
            </div>
            <div>
              <label
                htmlFor="graph-end-date"
                className="mb-1 block text-xs font-medium text-gray-500"
              >
                End Date
              </label>
              <input
                id="graph-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
              />
            </div>
            <button
              type="button"
              onClick={onApply}
              className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Apply
            </button>
          </div>
        )}

        <div>
          <label
            htmlFor="inventory-threshold"
            className="mb-1 block text-xs font-medium text-gray-500"
          >
            Low Stock Threshold
          </label>
          <input
            id="inventory-threshold"
            type="number"
            min="0"
            max="10000"
            value={threshold}
            onChange={(e) =>
              setThreshold(Math.min(10000, Math.max(0, Number(e.target.value) || 0)))
            }
            className="w-28 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
      >
        <FaSyncAlt className={loading ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} />
        Refresh
      </button>
    </div>
  );
};

export default DashboardFiltersBar;
