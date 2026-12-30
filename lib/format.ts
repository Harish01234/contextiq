export function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function documentStatusLabel(status: string) {
  if (status === "UPLOADED") return "Uploaded";
  if (status === "PROCESSING") return "Processing";
  if (status === "READY") return "Ready";
  if (status === "FAILED") return "Failed";
  return status;
}
