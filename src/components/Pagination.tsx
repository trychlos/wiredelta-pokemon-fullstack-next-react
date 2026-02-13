"use client";

export default function Pagination(props: {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}) {
  const { page, totalPages, onPageChange } = props;

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <button onClick={() => onPageChange(1)} disabled={page <= 1}>
        {"<<"}
      </button>
      <button onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
        {"<"}
      </button>

      <span style={{ padding: "0 8px" }}>
        Page {page} / {totalPages}
      </span>

      <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
        {">"}
      </button>
      <button onClick={() => onPageChange(totalPages)} disabled={page >= totalPages}>
        {">>"}
      </button>
    </div>
  );
}
