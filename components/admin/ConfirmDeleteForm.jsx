"use client";

export default function ConfirmDeleteForm({
  action,
  id,
  label = "Delete",
  className = "admin-table-delete",
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (
          !window.confirm(
            "Delete this order permanently? This cannot be undone.",
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      {id && <input type="hidden" name="id" value={id} />}
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}