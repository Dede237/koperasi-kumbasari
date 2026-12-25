export default function formatRupiah(angka) {
    if (!angka && angka !== 0) return 'Rp 0'

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(angka)
}