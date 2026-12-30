export const env = {
  /** BitcoinDeepa DCA backend, e.g. https://api.example.com */
  apiUrl: (import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(
    /\/$/,
    ""
  ),
  /** CeyPass admin, where bank accounts added through CeyPass are reviewed; unset = no link */
  ceypassAdminUrl: import.meta.env.VITE_CEYPASS_ADMIN_URL?.replace(/\/$/, ""),
}
