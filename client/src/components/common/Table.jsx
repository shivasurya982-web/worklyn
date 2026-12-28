import React from 'react';
import GlassCard from './GlassCard';

/**
 * Shared responsive Table component.
 * Renders a frosted-glass table on >=600px (tablet+) and automatically switches
 * to stacked frosted-glass cards on <600px phones so there is never horizontal scroll.
 */
const DataTable = ({
  columns = [],
  data = [],
  keyExtractor = (item, idx) => item._id || idx,
  onRowClick,
  emptyState = null,
  className = '',
}) => {
  if (!data || data.length === 0) {
    return emptyState;
  }

  return (
    <div className={className}>
      {/* Tablet & Desktop Table (>=600px) */}
      <div className="hidden tablet:block wl-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/60 bg-white/30">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-5 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider ${col.headerClassName || ''}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/45">
              {data.map((row, idx) => (
                <tr
                  key={keyExtractor(row, idx)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors ${
                    onRowClick ? 'cursor-pointer hover:bg-white/35' : 'hover:bg-white/25'
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-5 py-4 text-sm text-text-primary align-middle ${col.cellClassName || ''}`}
                    >
                      {col.render ? col.render(row, idx) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List (<600px) */}
      <div className="tablet:hidden space-y-4">
        {data.map((row, idx) => (
          <GlassCard
            key={keyExtractor(row, idx)}
            hover={!!onRowClick}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`p-5 space-y-3 ${onRowClick ? 'cursor-pointer' : ''}`}
          >
            {columns.map((col) => (
              <div
                key={col.key}
                className={`flex items-start justify-between gap-3 ${col.mobileClassName || ''}`}
              >
                {col.header && (
                  <span className="text-xs font-semibold text-text-muted shrink-0 pt-0.5">
                    {col.header}
                  </span>
                )}
                <div className="text-sm text-text-primary text-right min-w-0 flex-1">
                  {col.render ? col.render(row, idx) : row[col.key]}
                </div>
              </div>
            ))}
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export default DataTable;
