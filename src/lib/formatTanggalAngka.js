export default function formatTanggalAngka(tanggal) {
    return new Date(tanggal).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    })
    .replaceAll("/","-")
}