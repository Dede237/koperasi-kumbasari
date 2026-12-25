export default function formatTanggalWaktuAngka(tanggal) {
    return new Date(tanggal).toLocaleString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "Asia/Makassar"
    })
    .replaceAll("/", "-")
    .replace(",", "")
    .replaceAll(".", ":");
}