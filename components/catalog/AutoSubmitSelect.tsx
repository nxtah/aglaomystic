"use client";

/** Select yang langsung mengirim form induknya saat diganti (tetap berfungsi tanpa JS lewat tombol Cari). */
export function AutoSubmitSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}
