import { useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, Download, Inbox, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { downloadCsv } from '@/lib/csv';
import { Button, IconButton } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tooltip } from '@/components/ui/Tooltip';
import { EmptyState } from './EmptyState';
import { SearchInput } from './SearchInput';

/**
 * The app-wide table: sorting, client pagination, global search, column
 * visibility, CSV export, bulk selection with an animated action bar,
 * sticky header, skeleton loading and an integrated empty state.
 *
 * columns follow TanStack column defs; add `meta: { headerLabel }` for the
 * visibility menu and CSV export when the header isn't a plain string.
 */
export function DataTable({
  columns,
  data = [],
  loading = false,
  searchable = true,
  searchPlaceholder = 'Search…',
  toolbar,
  enableSelection = false,
  bulkActions = [],
  exportFilename,
  pageSize = 10,
  onRowClick,
  emptyState = {},
  className,
}) {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnVisibility, setColumnVisibility] = useState({});
  const [rowSelection, setRowSelection] = useState({});
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize });

  const allColumns = useMemo(() => {
    if (!enableSelection) return columns;
    return [
      {
        id: '_select',
        size: 40,
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all rows"
            checked={
              table.getIsAllPageRowsSelected()
                ? true
                : table.getIsSomePageRowsSelected()
                  ? 'indeterminate'
                  : false
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label="Select row"
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
            onClick={(e) => e.stopPropagation()}
          />
        ),
      },
      ...columns,
    ];
  }, [columns, enableSelection]);

  const table = useReactTable({
    data,
    columns: allColumns,
    state: { sorting, globalFilter, columnVisibility, rowSelection, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: 'includesString',
    enableRowSelection: enableSelection,
    // Auto-reset schedules a state update during the first render pass when the
    // query cache is warm (React 19 warns). We reset/clamp manually instead.
    autoResetPageIndex: false,
  });

  const pageCount = table.getPageCount();
  useEffect(() => {
    if (pagination.pageIndex > 0 && pagination.pageIndex >= pageCount) {
      setPagination((p) => ({ ...p, pageIndex: Math.max(0, pageCount - 1) }));
    }
  }, [pageCount, pagination.pageIndex]);

  const selectedRows = table.getSelectedRowModel().rows;
  const filteredRows = table.getFilteredRowModel().rows;
  const hideableColumns = table.getAllLeafColumns().filter((c) => c.getCanHide());

  function headerLabel(column) {
    return column.columnDef.meta?.headerLabel ??
      (typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id);
  }

  function handleExport() {
    const visible = table
      .getVisibleLeafColumns()
      .filter((c) => c.id !== '_select' && c.id !== '_actions' && c.accessorFn);
    const rows = filteredRows.map((row) => {
      const record = {};
      visible.forEach((column) => {
        record[column.id] = row.getValue(column.id);
      });
      return record;
    });
    downloadCsv(
      rows,
      visible.map((column) => ({ key: column.id, header: headerLabel(column) })),
      exportFilename ?? 'export.csv'
    );
  }

  const showToolbar = searchable || toolbar || exportFilename || hideableColumns.length > 0;

  return (
    <div className={cn('overflow-hidden rounded-table border border-border bg-surface shadow-xs', className)}>
      {showToolbar && (
        <div className="relative border-b border-border p-3.5 sm:px-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {searchable && (
              <SearchInput
                value={globalFilter}
                onChange={(value) => {
                  setGlobalFilter(value);
                  setPagination((p) => ({ ...p, pageIndex: 0 }));
                }}
                placeholder={searchPlaceholder}
                className="w-full sm:w-64"
              />
            )}
            {toolbar}
            <div className="ml-auto flex items-center gap-2">
              {exportFilename && (
                <Tooltip content="Export CSV">
                  <Button variant="secondary" size="sm" onClick={handleExport} disabled={!filteredRows.length}>
                    <Download className="size-4" aria-hidden />
                    <span className="hidden sm:inline">Export</span>
                  </Button>
                </Tooltip>
              )}
              {hideableColumns.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary" size="sm" aria-label="Toggle columns">
                      <Columns3 className="size-4" aria-hidden />
                      <span className="hidden sm:inline">Columns</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                    {hideableColumns.map((column) => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={(v) => column.toggleVisibility(Boolean(v))}
                        onSelect={(e) => e.preventDefault()}
                      >
                        {headerLabel(column)}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          {/* Bulk action bar slides over the toolbar when rows are selected. */}
          <AnimatePresence>
            {selectedRows.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-0 z-10 flex items-center gap-3 bg-surface px-4"
              >
                <span className="stat-figure text-sm font-semibold text-text">
                  {selectedRows.length} selected
                </span>
                <div className="flex flex-1 items-center gap-2 overflow-x-auto no-scrollbar">
                  {bulkActions.map((action) => (
                    <Button
                      key={action.label}
                      variant={action.destructive ? 'danger-soft' : 'secondary'}
                      size="sm"
                      onClick={async () => {
                        await action.onClick(selectedRows.map((r) => r.original));
                        table.resetRowSelection();
                      }}
                    >
                      {action.icon && <action.icon className="size-4" aria-hidden />}
                      {action.label}
                    </Button>
                  ))}
                </div>
                <IconButton label="Clear selection" size="icon-sm" onClick={() => table.resetRowSelection()}>
                  <X className="size-4" aria-hidden />
                </IconButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-full border-collapse text-sm">
          <thead className="sticky top-0 z-[5] bg-surface-2/80 backdrop-blur">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      style={{ width: header.getSize() !== 150 ? header.getSize() : undefined }}
                      className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted first:pl-5 last:pr-5"
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1.5 transition-colors hover:text-text"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === 'asc' ? (
                            <ArrowUp className="size-3.5 text-primary" aria-hidden />
                          ) : sorted === 'desc' ? (
                            <ArrowDown className="size-3.5 text-primary" aria-hidden />
                          ) : (
                            <ArrowUpDown className="size-3.5 opacity-40" aria-hidden />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              Array.from({ length: Math.min(pageSize, 8) }).map((_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`}>
                  {table.getVisibleLeafColumns().map((column) => (
                    <td key={column.id} className="px-4 py-3.5 first:pl-5 last:pr-5">
                      <Skeleton className="h-4 w-full max-w-32" />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={table.getVisibleLeafColumns().length}>
                  <EmptyState
                    compact
                    icon={emptyState.icon ?? Inbox}
                    title={emptyState.title ?? 'Nothing here yet'}
                    description={
                      globalFilter
                        ? `No results match “${globalFilter}”. Try a different search.`
                        : emptyState.description
                    }
                    actionLabel={globalFilter ? 'Clear search' : emptyState.actionLabel}
                    onAction={globalFilter ? () => setGlobalFilter('') : emptyState.onAction}
                  />
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  data-selected={row.getIsSelected() || undefined}
                  className={cn(
                    'transition-colors hover:bg-surface-2/60 data-[selected]:bg-primary-soft/40',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3.5 align-middle first:pl-5 last:pr-5">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && filteredRows.length > 0 && (
        <div className="border-t border-border px-4 py-3 sm:px-5">
          <Pagination
            page={pagination.pageIndex + 1}
            pageCount={table.getPageCount()}
            pageSize={pagination.pageSize}
            total={filteredRows.length}
            onPageChange={(p) => table.setPageIndex(p - 1)}
          />
        </div>
      )}
    </div>
  );
}
