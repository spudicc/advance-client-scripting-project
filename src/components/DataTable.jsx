import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import "../styles/DataTable.css";

const DataTable = ({
  data = [],
  columns = [],
  onView,
  onEdit,
  onDelete,
  showActions = false,
  loading = false,
}) => {
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // tiny debounce: apply search after user stops typing
  useEffect(() => {
    const t = setTimeout(() => setSearchTerm(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  // reset page when filter/page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const handleSort = (key, sortable) => {
    if (sortable === false) return;

    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortIcon = (key, sortable) => {
    if (sortable === false) return "";
    if (sortConfig.key !== key) return " ↕";
    return sortConfig.direction === "asc" ? " ↑" : " ↓";
  };

  const processedData = useMemo(() => {
    const term = searchTerm.toLowerCase();

    let rows = data;

    if (term) {
      rows = data.filter((row) =>
        columns.some((col) => {
          const raw = row[col.key];
          const v = col.render ? col.render(raw, row) : raw;
          return v != null && String(v).toLowerCase().includes(term);
        }),
      );
    }

    if (!sortConfig.key) return rows;

    const dir = sortConfig.direction === "asc" ? 1 : -1;

    return [...rows].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      // string sort
      if (typeof aVal === "string" || typeof bVal === "string") {
        return String(aVal).localeCompare(String(bVal)) * dir;
      }

      // number sort
      return (aVal - bVal) * dir;
    });
  }, [data, columns, searchTerm, sortConfig]);

  const totalPages = Math.max(
    1,
    Math.ceil(processedData.length / itemsPerPage),
  );
  const startIndex = (currentPage - 1) * itemsPerPage;
  const pageRows = processedData.slice(startIndex, startIndex + itemsPerPage);

  const goToPage = (p) => setCurrentPage(Math.min(Math.max(p, 1), totalPages));

  const pageNumbers = useMemo(() => {
    const max = 5;
    let start = Math.max(1, currentPage - Math.floor(max / 2));
    let end = Math.min(totalPages, start + max - 1);
    start = Math.max(1, end - max + 1);

    const pages = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [currentPage, totalPages]);

  if (loading) {
    return (
      <div className="data-table-loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="data-table-container">
      <div className="data-table-controls">
        <div className="search-box">
          <input
            type="text"
            className="form-control"
            placeholder="Search..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="items-per-page">
          <label htmlFor="itemsPerPage">Show:</label>
          <select
            id="itemsPerPage"
            className="form-select"
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(parseInt(e.target.value, 10))}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <span>entries</span>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={col.sortable === false ? "" : "sortable"}
                  style={{
                    cursor: col.sortable === false ? "default" : "pointer",
                  }}
                  onClick={() => handleSort(col.key, col.sortable)}
                >
                  {col.label}
                  {sortIcon(col.key, col.sortable)}
                </th>
              ))}
              {showActions && <th className="actions-column">Actions</th>}
            </tr>
          </thead>

          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (showActions ? 1 : 0)}
                  className="text-center"
                >
                  No data available
                </td>
              </tr>
            ) : (
              pageRows.map((row, idx) => (
                <tr key={row.id ?? idx}>
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render
                        ? col.render(row[col.key], row)
                        : (row[col.key] ?? "-")}
                    </td>
                  ))}

                  {showActions && (
                    <td className="actions-cell">
                      {onView && (
                        <button onClick={() => onView(row)}>View</button>
                      )}
                      {onEdit && (
                        <button onClick={() => onEdit(row)}>Edit</button>
                      )}
                      {onDelete && (
                        <button onClick={() => onDelete(row)}>Delete</button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="data-table-pagination">
        <div className="pagination-info">
          Showing {processedData.length ? startIndex + 1 : 0} to{" "}
          {Math.min(startIndex + itemsPerPage, processedData.length)} of{" "}
          {processedData.length} entries
        </div>

        <nav aria-label="Table pagination">
          <ul className="pagination mb-0">
            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => goToPage(1)}>
                First
              </button>
            </li>
            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => goToPage(currentPage - 1)}
              >
                Previous
              </button>
            </li>

            {pageNumbers.map((p) => (
              <li
                key={p}
                className={`page-item ${currentPage === p ? "active" : ""}`}
              >
                <button className="page-link" onClick={() => goToPage(p)}>
                  {p}
                </button>
              </li>
            ))}

            <li
              className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}
            >
              <button
                className="page-link"
                onClick={() => goToPage(currentPage + 1)}
              >
                Next
              </button>
            </li>
            <li
              className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}
            >
              <button
                className="page-link"
                onClick={() => goToPage(totalPages)}
              >
                Last
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
};

DataTable.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object),
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      sortable: PropTypes.bool,
      render: PropTypes.func,
    }),
  ),
  onView: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  showActions: PropTypes.bool,
  loading: PropTypes.bool,
};

export default DataTable;
