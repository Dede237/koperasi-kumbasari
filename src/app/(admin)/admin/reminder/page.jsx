"use client";

import { useEffect, useState } from "react";
import formatRupiah from "@/lib/formatRupiah";
import formatTanggalAngka from "@/lib/formatTanggalAngka";
import LoadingComponent from "@/components/LoadingComponent";
import { CaretLeftIcon, CaretRightIcon, XIcon } from "@phosphor-icons/react";
import formatTanggalWaktuAngka from "@/lib/formatTangggalWaktuAngka";

export default function ReminderAngsuranPage() {
  const [data, setData] = useState([]);

  //url parameter
  const [kdCust, setKdCust] = useState("");
  const [kdKrd, setKdKrd] = useState("");
  const [namaNasabah, setNamaNasabah] = useState("");
  const [hari, setHari] = useState("");
  const [modeJatuhTempo, setModeJatuhTempo] = useState("");
  const [jt, setJt] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [sortDirection, setSortDirection] = useState("");

  //pagination
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [totalData, setTotalData] = useState();
  const [totalPage, setTotalPage] = useState();
  const [linksData, setLinksData] = useState();
  const [fromData, setFromData] = useState(0);
  const [toData, setToData] = useState(0);

  const [selected, setSelected] = useState([]);

  const [linkWhatsApp, setLinkWhatsApp] = useState([]);
  const [showConfirmationManual, setShowConfirmationManual] = useState(false);
  const [showConfirmationAutomatic, setshowConfirmationAutomatic] =
    useState(false);
  const [showLinkWhatsApp, setShowLinkWhatsapp] = useState(false);
  const [loadingLinkWhatsApp, setLoadingLinkWhatsApp] = useState(false);

  const [sending, setSending] = useState(false);
  const [campaignId, setCampaignId] = useState();
  const [campaignSummary, setCampaignSummary] = useState([]);
  const [campaignTotalRecipient, setCampaignTotalRecipient] = useState();
  const [campaignStatus, setCampaignStatus] = useState(null);
  const [previewRecipients, setPreviewRecipients] = useState([]);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [loadingAngsuran, setLoadingAngsuran] = useState(true);

  const [kirimManualWindow, setKirimManualWindow] = useState(false);
  const [kirimOtomatisWindow, setKirimOtomatisWindow] = useState(false);

  async function getData() {
    try {
      setLoadingAngsuran(true);
      const params = new URLSearchParams({
        kd_cust: kdCust,
        kd_krd: kdKrd,
        nama: namaNasabah,
        hari: hari,
        mode_jatuh_tempo: modeJatuhTempo,
        jt,
        sort_by: sortBy,
        sort_direction: sortDirection,
        page,
        per_page: perPage,
      });

      const response = await fetch(`/api/admin/angsuran?${params.toString()}`);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setData(result.data);
      setTotalData(result.total);
      setTotalPage(result.last_page);
      setLinksData(result.links);
      setFromData(result.from);
      setToData(result.to);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoadingAngsuran(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      getData();
    }, 500);

    return () => clearTimeout(timer);
  }, [
    kdCust,
    kdKrd,
    namaNasabah,
    hari,
    modeJatuhTempo,
    jt,
    sortBy,
    sortDirection,
    page,
    perPage,
  ]);

  function isSelected(item) {
    return selected.some(
      (selectedItem) =>
        selectedItem.kd_krd === item.kd_krd &&
        selectedItem.kd_cust === item.kd_cust,
    );
  }

  function toggleSelectId(item) {
    setSelected((prev) => {
      const exists = prev.some(
        (selectedItem) =>
          selectedItem.kd_krd === item.kd_krd &&
          selectedItem.kd_cust === item.kd_cust,
      );

      if (exists) {
        return prev.filter(
          (selectedItem) =>
            !(
              selectedItem.kd_krd === item.kd_krd &&
              selectedItem.kd_cust === item.kd_cust
            ),
        );
      }

      return [
        ...prev,
        {
          kd_krd: item.kd_krd,
          kd_cust: item.kd_cust,
          nm_cust: item.nama_customer,
          hp: item.telp,
          jt: item.jt,
          realisasi: item.realisasi,
          ang_pokok: item.ang_pokok,
          tanggal_reminder: item.tanggal_reminder
        },
      ];
    });
  }

  function toggleAll() {
    const allSelected = data.every((item) =>
      selected.some(
        (selectedItem) =>
          selectedItem.kd_krd === item.kd_krd &&
          selectedItem.kd_cust === item.kd_cust,
      ),
    );

    if (allSelected) {
      setSelected((prev) =>
        prev.filter(
          (selectedItem) =>
            !data.some(
              (item) =>
                item.kd_krd === selectedItem.kd_krd &&
                item.kd_cust === selectedItem.kd_cust,
            ),
        ),
      );
    } else {
      setSelected((prev) => {
        const newItems = data
          .filter(
            (item) =>
              !prev.some(
                (selectedItem) =>
                  selectedItem.kd_krd === item.kd_krd &&
                  selectedItem.kd_cust === item.kd_cust,
              ),
          )
          .map((item) => ({
            kd_krd: item.kd_krd,
            kd_cust: item.kd_cust,
            nm_cust: item.nama_customer,
            hp: item.telp,
            jt: item.jt,
            realisasi: item.realisasi,
            ang_pokok: item.ang_pokok,
            tanggal_reminder: item.tanggal_reminder,
          }));

        return [...prev, ...newItems];
      });
    }
  }

  async function handleSendAutomatic() {
    if (selected.length === 0) {
      alert("Pilih minimal satu penerima.");
      return;
    }

    if (!confirm("Kirim Pesan Secara Otomatis?")) return;

    setSending(true);

    try {
      const recipients = selected.map((item) => ({
        kd_krd: item.kd_krd,
        kd_cust: item.kd_cust,
      }));

      const response = await fetch("/api/admin/reminder/automatic", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ recipients }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal memulai pengiriman reminder.");
      }

      console.log("Response Laravel:", result);

      alert(result.message || "Pengiriman reminder berhasil dimulai.");

      setCampaignId(result.data.campaign_id);
      setshowConfirmationAutomatic(false);
    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    if (!campaignId) return;

    let cancelled = false;
    let timer;

    async function fetchCampaignStatus() {
      try {
        const response = await fetch(
          `/api/admin/reminder/automatic/status/${campaignId}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil status.");
        }

        if (cancelled) return;

        // Update informasi campaign
        setCampaignStatus(result.data.status);

        setCampaignSummary(result.data.summary);
        setCampaignTotalRecipient(result.data.total);

        // Update daftar status setiap penerima
        setPreviewRecipients(result.data.recipients);

        // Berhenti jika campaign sudah selesai
        const isFinished = ["completed", "success", "failed"].includes(
          result.data.status,
        );

        if (!isFinished) {
          timer = setTimeout(fetchCampaignStatus, 3000);
        }
      } catch (error) {
        console.error("Polling status error:", error);

        if (!cancelled) {
          // Coba kembali setelah 5 detik jika terjadi error sementara
          timer = setTimeout(fetchCampaignStatus, 5000);
        }
      }
    }

    fetchCampaignStatus();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [campaignId]);

  const total = campaignSummary
    ? Object.values(campaignSummary).reduce((a, b) => a + b, 0)
    : 0;

  const finished =
    (campaignSummary?.success ?? 0) +
    (campaignSummary?.sent ?? 0) +
    (campaignSummary?.failed ?? 0) +
    (campaignSummary?.skipped ?? 0);

  const progress = total > 0 ? Math.round((finished / total) * 100) : 0;

  async function handleKirimManual() {
    setLoadingLinkWhatsApp(true);

    try {
      const recipients = selected.map((item) => ({
        kd_krd: item.kd_krd,
        kd_cust: item.kd_cust,
      }));

      const response = await fetch("/api/admin/reminder/manual", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipients,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal membuat link WhatsApp.");
      }

      // Simpan hasil dari Laravel
      setLinkWhatsApp(result.data.recipients);
      setShowConfirmationManual(false);
      setShowLinkWhatsapp(true);

      // Buka modal konfirmasi
    } catch (error) {
      alert(error.message);
    } finally {
      setLoadingLinkWhatsApp(false);
    }
  }

  async function handleRecipientAction(id, action) {
    try {
      const response = await fetch(
        `/api/admin/reminder/manual/${id}/${action}`,
        {
          method: "PATCH",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal memproses penerima.");
      }

      if (action === "confirm") {
        const tanggalReminder = new Date()
          .toLocaleString("id-ID", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          })
          .replace(/\//g, "-")
          .replace(/\./g, ":");

        setLinkWhatsApp((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "confirmed",
                  tanggal_reminder: tanggalReminder,
                }
              : item,
          ),
        );
      } else {
        setLinkWhatsApp((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "skipped",
                }
              : item,
          ),
        );
      }
    } catch (error) {
      alert(error.message);
    }
  }

  function handleReset() {
    setKdCust("");
    setKdKrd("");
    setNamaNasabah("");
    setHari(0);
    setModeJatuhTempo("");
    setJt("")
    setSortBy("");
    setSortDirection("");
    setPage(1);
    setPerPage(10);
  }

  return (
    <div className="flex w-full flex-col gap-5 px-10 py-5 mb-10">
      <div className="relative flex justify-center border-b-2 border-[#075E54] py-1">
        <h1 className="font-heading text-2xl font-bold">Reminder Angsuran</h1>
        <div className="absolute left-0"></div>
      </div>
      {message}
      <div className="bg-primary text-light flex h-15 w-full items-center justify-between rounded-xl px-5">
        <div className="flex items-center text-xl font-bold">
          <p>Filter</p>
        </div>
        <button
          className="bg-accent cursor-pointer rounded-full px-7 py-1 text-xl font-bold"
          onClick={handleReset}
        >
          Reset
        </button>
      </div>

      <div className="flex gap-10 flex-wrap">
        <div className="flex w-80 flex-col gap-1">
          <label className="text-lg font-bold">Kode Nasabah</label>
          <input
            className="h-8 rounded-full bg-white px-1"
            type="text"
            placeholder="Cari Kode Nasabah"
            value={kdCust}
            onChange={(e) => {
              setKdCust(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex w-80 flex-col gap-1">
          <label className="text-lg font-bold">Kode Kredit</label>
          <input
            className="h-8 rounded-full bg-white px-1"
            type="text"
            placeholder="Cari Kode Kredit"
            value={kdKrd}
            onChange={(e) => {
              setKdKrd(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex w-80 flex-col gap-1">
          <label className="text-lg font-bold">Nama Nasabah</label>
          <input
            className="h-8 rounded-full bg-white px-1"
            type="text"
            placeholder="Cari Nama Nasabah"
            value={namaNasabah}
            onChange={(e) => {
              setNamaNasabah(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex w-80 flex-col gap-1">
          <label className="text-lg font-bold">Jangka Waktu (hari)</label>
          <input
            className="h-8 rounded-full bg-white px-1"
            type="number"
            placeholder="Masukkan jangka waktu"
            value={hari}
            onChange={(e) => {
              setHari(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex w-80 flex-col gap-1">
          <label className="text-lg font-bold">Mode Jatuh Tempo</label>
          <select
            className="h-8 rounded-full bg-white px-1"
            value={modeJatuhTempo}
            onChange={(e) => {
              setModeJatuhTempo(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Pilih Mode</option>
            <option value="tepat">Tepat</option>
            <option value="range">Range</option>
          </select>
        </div>
        <div className="flex w-80 flex-col gap-1">
          <label className="text-lg font-bold">Tanggal Jatuh Tempo</label>
          <input
            className="h-8 rounded-full bg-white px-1"
            type="date"
            value={jt}
            onChange={(e) => {
              setJt(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex w-80 flex-col gap-1">
          <label className="text-lg font-bold">Urutkan Berdasarkan</label>
          <select
            className="h-8 rounded-full bg-white px-1"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Pilih Urutkan Berdasarkan</option>
            <option value="kd_krd">Kode Kredit</option>
            <option value="kd_cust">Kode Nasabah</option>
            <option value="nama_customer">Nama Nasabah</option>
            <option value="t_real">Tanggal Realisasi</option>
            <option value="jt">Tanggal Jatuh Tempo</option>
            <option value="realisasi">Jumlah Realisasi</option>
            <option value="ang_pokok">Angsuran Pokok</option>
          </select>
        </div>
        <div className="flex w-80 flex-col gap-1">
          <label className="text-lg font-bold">Arah Urutan</label>
          <select
            className="h-8 rounded-full bg-white px-1"
            value={sortDirection}
            onChange={(e) => {
              setSortDirection(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Pilih Arah Urutan</option>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
        <div className="flex w-80 flex-col gap-1">
          <label className="text-lg font-bold">Jumlah Per Halaman</label>
          <input
            className="h-8 rounded-full bg-white px-1"
            type="number"
            placeholder="Masukkan jumlah data per halaman"
            value={perPage}
            onChange={(e) => {
              setPerPage(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>
      <div className="bg-primary text-light flex h-15 w-full items-center justify-between rounded-xl px-5">
        <p className="text-xl font-bold">Data Angsuran</p>
        <div className="flex gap-5">
          <button
            className="bg-accent cursor-pointer rounded-full px-7 py-1 text-xl font-bold"
            onClick={() => {
              setSelected([]);
            }}
          >
            Hapus Semua Pilihan
          </button>
          <button
            className="bg-accent cursor-pointer rounded-full px-7 py-1 text-xl font-bold"
            onClick={() => {
              setKirimOtomatisWindow(true);
              !campaignId && setshowConfirmationAutomatic(true);
            }}
          >
            Kirim Via Fonnte
          </button>
          <button
            className="bg-accent cursor-pointer rounded-full px-7 py-1 text-xl font-bold"
            onClick={() => {
              setKirimManualWindow(true);
              !showLinkWhatsApp && setShowConfirmationManual(true);
            }}
          >
            Kirim Manual
          </button>
        </div>
      </div>
      {loadingAngsuran ? (
        <LoadingComponent />
      ) : (
        <div>
          <table className="border-collape w-full">
            <thead className="text-lg font-semibold">
              <tr>
                <th className="w-2/60 border-2 border-[#2C2C2A] py-2">
                  <input
                    type="checkbox"
                    className="cursor-pointer h-5 w-5"
                    checked={
                      data.length > 0 && data.every((item) => isSelected(item))
                    }
                    onChange={toggleAll}
                  />
                </th>
                <th className="w-4/60 border-2 border-[#2C2C2A] py-2">
                  Kode Kredit
                </th>
                <th className="w-4/60 border-2 border-[#2C2C2A] py-2">
                  Kode Nasabah
                </th>
                <th className="w-13/60 border-2 border-[#2C2C2A] py-2">
                  Nama Nasabah
                </th>
                <th className="w-6/60 border-2 border-[#2C2C2A] py-2">No Hp</th>
                <th className="w-8/60 border-2 border-[#2C2C2A] py-2">
                  Total Realisasi
                </th>
                <th className="w-8/60 border-2 border-[#2C2C2A] py-2">
                  Angsuran Pokok
                </th>
                <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                  Tanggal Realisasi
                </th>
                <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                  Tanggal Jatuh Tempo
                </th>
                <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                  Tanggal Reminder
                </th>
              </tr>
            </thead>
            <tbody className="text-lg font-medium">
              {data.map((item) => (
                <tr key={item.nomor}>
                  <td className="border-2 border-[#2C2C2A] px-2 py-1 text-center">
                    <input
                      type="checkbox"
                      className="cursor-pointer h-5 w-5"
                      checked={isSelected(item)}
                      onChange={() => toggleSelectId(item)}
                    />
                  </td>
                  <td className="border-2 border-[#2C2C2A] px-2">
                    {item.kd_krd}
                  </td>
                  <td className="border-2 border-[#2C2C2A] px-2">
                    {item.kd_cust}
                  </td>
                  <td className="border-2 border-[#2C2C2A] px-2">
                    {item.nama_customer}
                  </td>
                  <td className="border-2 border-[#2C2C2A] px-2">
                    {item.telp}
                  </td>
                  <td className="border-2 border-[#2C2C2A] px-2">
                    {formatRupiah(item.realisasi)}
                  </td>
                  <td className="border-2 border-[#2C2C2A] px-2">
                    {formatRupiah(item.ang_pokok)}
                  </td>
                  <td className="border-2 border-[#2C2C2A] px-2">
                    {formatTanggalAngka(item.t_real)}
                  </td>
                  <td className="border-2 border-[#2C2C2A] px-2">
                    {formatTanggalAngka(item.jt)}
                  </td>
                  <td className="border-2 border-[#2C2C2A] px-2">
                    {item.tanggal_reminder
                      ? formatTanggalWaktuAngka(item.tanggal_reminder)
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.length > 0 && (
            <div className="flex justify-between mt-2 text-lg font-medium">
              <div>
                <p>
                  Menampilkan {parseInt(toData) - parseInt(fromData) + 1} dari{" "}
                  {totalData} Data
                </p>
              </div>
              <div className="flex gap-3">
                {linksData.map((item, index) => (
                  <div key={index}>
                    {item.label.includes("laquo") && (
                      <button
                        className="cursor-pointer w-5"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        &laquo;
                      </button>
                    )}
                    {!item.label.includes(";") && (
                      <button
                        className={`${item.active && "border-b-2"} ${item.label === "..." ? "" : "cursor-pointer"} w-5`}
                        onClick={() => setPage(parseInt(item.label))}
                        disabled={item.label === "..."}
                      >
                        {item.label}
                      </button>
                    )}

                    {item.label.includes("raquo") && (
                      <button
                        className="cursor-pointer w-5"
                        disabled={page >= totalPage}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        &raquo;
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {data.length === 0 && !loadingAngsuran ? (
        <div className="w-full text-center font-bold text-xl">
          Tidak ada data angsuran
        </div>
      ) : (
        <div></div>
      )}
      {kirimManualWindow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm">
          <div className="bg-light w-9/10 h-[90vh] overflow-hidden border rounded-xl p-5 flex flex-col gap-5">
            <div className="flex justify-between items-center">
              <p className="font-bold text-2xl">Kirim Manual</p>
              <button
                className="cursor-pointer"
                onClick={() => setKirimManualWindow(false)}
              >
                <XIcon size={32} />
              </button>
            </div>
            <div className="flex flex-col gap-5">
              <div className="bg-primary text-light flex h-15 w-full items-center justify-between rounded-xl px-5">
                <div className="flex items-center text-xl font-bold">
                  <p>Data Penerima Pesan</p>
                </div>
                {!showLinkWhatsApp && (
                  <button
                    className="bg-accent cursor-pointer rounded-full px-7 py-1 text-xl font-bold"
                    onClick={() => handleKirimManual()}
                    disabled={selected.length === 0 || loadingLinkWhatsApp}
                  >
                    {loadingLinkWhatsApp ? "Menyiapkan Link WhatsApp" : "Buat Link WhatsApp"}
                  </button>
                )}
                {showLinkWhatsApp && (
                  <button
                    className="bg-accent cursor-pointer rounded-full px-7 py-1 text-xl font-bold"
                    onClick={() => {
                      setShowLinkWhatsapp(false);
                      setShowConfirmationManual(true);
                    }}
                  >
                    Kirim Pesan Lagi
                  </button>
                )}
              </div>
              {loadingLinkWhatsApp ? (
                <LoadingComponent />
              ) : (
                <div>
                  {showConfirmationManual && (
                    <div className="w-full overflow-auto max-h-[70vh]">
                      {selected.length > 0 ? (
                        <table className="border-collape w-full ">
                          <thead className="text-lg font-semibold">
                            <tr>
                              <th className="w-4/60 border-2 border-[#2C2C2A] py-2">
                                Kode Kredit
                              </th>
                              <th className="w-13/60 border-2 border-[#2C2C2A] py-2">
                                Nama Nasabah
                              </th>
                              <th className="w-6/60 border-2 border-[#2C2C2A] py-2">
                                No Hp
                              </th>
                              <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                                Tanggal Jatuh Tempo
                              </th>
                              <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                                Tanggal Reminder
                              </th>
                            </tr>
                          </thead>
                          <tbody className="text-lg font-medium">
                            {selected.map((item) => (
                              <tr key={item.kd_krd}>
                                <td className="border-2 border-[#2C2C2A] px-2">
                                  {item.kd_krd}
                                </td>
                                <td className="border-2 border-[#2C2C2A] px-2">
                                  {item.nm_cust}
                                </td>
                                <td className="border-2 border-[#2C2C2A] px-2">
                                  {item.hp}
                                </td>
                                <td className="border-2 border-[#2C2C2A] px-2">
                                  {item.jt}
                                </td>
                                <td className="border-2 border-[#2C2C2A] px-2">
                                  {item.tanggal_reminder
                                    ? formatTanggalWaktuAngka(
                                        item.tanggal_reminder,
                                      )
                                    : "-"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="w-full text-center font-bold text-xl">
                          Tidak Ada Data yang Dipilih
                        </div>
                      )}
                    </div>
                  )}
                  {showLinkWhatsApp && (
                    <div className="w-full overflow-auto max-h-[70vh]">
                      <table className="border-collape w-full">
                        <thead className="text-lg font-semibold">
                          <tr>
                            <th className="w-4/60 border-2 border-[#2C2C2A] py-2">
                              Kode Kredit
                            </th>
                            <th className="w-13/60 border-2 border-[#2C2C2A] py-2">
                              Nama Nasabah
                            </th>
                            <th className="w-6/60 border-2 border-[#2C2C2A] py-2">
                              No Hp
                            </th>
                            <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                              Tanggal Jatuh Tempo
                            </th>
                            <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                              Status
                            </th>
                            <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                              Tanggal Reminder
                            </th>
                            <th className="w-7/60 border-2 border-[#2C2C2A] py-2">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="text-lg font-medium">
                          {linkWhatsApp.map((item) => (
                            <tr key={item.kd_krd}>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.kd_krd}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.nm_cust}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.no_hp}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.jt}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2 capitalize">
                                {(item.status === "confirmed" &&
                                  "Dikonfirmasi") ||
                                  (item.status === "skipped" && "Dilewati") ||
                                  (item.status === "prepared" && "Disiapkan")}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.status === "sent" &&
                                !item.tanggal_reminder
                                  ? item.updated_at
                                  : ""}
                                {item.status !== "sent" &&
                                !item.tanggal_reminder
                                  ? "-"
                                  : ""}
                                {item.tanggal_reminder}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2 py-1">
                                <div className="w-full flex justify-between">
                                  <a
                                    href={item.wa_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="cursor-pointer rounded-md bg-primary px-3 py-2 text-xs text-light"
                                  >
                                    WhatsApp
                                  </a>
                                  <button
                                    onClick={() =>
                                      handleRecipientAction(item.id, "confirm")
                                    }
                                    className="cursor-pointer rounded-md bg-accent px-3 py-2 text-xs text-light "
                                  >
                                    Konfirmasi
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleRecipientAction(item.id, "skip")
                                    }
                                    className="cursor-pointer rounded-md bg-accent px-3 py-2 text-xs text-light"
                                  >
                                    Skip
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {kirimOtomatisWindow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm">
          <div className="bg-light w-9/10 h-[90vh] border rounded-xl p-5 flex flex-col gap-5 overflow-hidden">
            <div className="flex justify-between items-center">
              <p className="font-bold text-2xl">Kirim Via Fonnte</p>
              <button
                className="cursor-pointer"
                onClick={() => setKirimOtomatisWindow(false)}
              >
                <XIcon size={32} />
              </button>
            </div>
            {campaignId && (
              <div className="flex flex-col gap-5">
                <p className="text-lg font-semibold">
                  Campaign ID: #{campaignId}
                </p>
                <div>
                  <div className="flex gap-15">
                    <div className="flex flex-col">
                      <p className="text-6xl font-bold">
                        {campaignTotalRecipient}
                      </p>
                      <p className="text-lg font-semibold">Total</p>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-6xl font-bold">
                        {campaignSummary.pending ?? 0}
                      </p>
                      <p className="text-lg font-semibold">Menunggu</p>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-6xl font-bold">
                        {campaignSummary.processing ?? 0}
                      </p>
                      <p className="text-lg font-semibold">Diproses</p>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-6xl font-bold">
                        {campaignSummary.failed ?? 0}
                      </p>
                      <p className="text-lg font-semibold">Gagal</p>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-6xl font-bold">
                        {campaignSummary.skipped ?? 0}
                      </p>
                      <p className="text-lg font-semibold">Dilewati</p>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-6xl font-bold">
                        {campaignSummary.sent ?? 0}
                      </p>
                      <p className="text-lg font-semibold">Terkirim</p>
                    </div>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200 mt-3">
                    <div
                      className="h-full rounded-full bg-[#075E54] transition-all duration-500 ease-in-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
            <div className="flex flex-col gap-5">
              <div className="bg-primary text-light flex h-15 w-full items-center justify-between rounded-xl px-5">
                <div className="flex items-center text-xl font-bold">
                  <p>Data Penerima Pesan</p>
                </div>
                {!campaignId && (
                  <button
                    className="bg-accent cursor-pointer rounded-full px-7 py-1 text-xl font-bold"
                    onClick={() => handleSendAutomatic()}
                    disabled={sending || selected.length === 0}
                  >
                    {sending ? "Memulai Pengiriman" : "Kirim Otomatis"}
                  </button>
                )}
                {campaignId && (
                  <button
                    className="bg-accent cursor-pointer rounded-full px-7 py-1 text-xl font-bold"
                    onClick={() => {
                      setCampaignId();
                      setshowConfirmationAutomatic(true);
                    }}
                  >
                    Kirim Pesan Lagi
                  </button>
                )}
              </div>
              <div className="flex flex-col">
                {showConfirmationAutomatic && (
                  <div className="w-full overflow-auto max-h-[70vh]">
                    {selected.length > 0 ? (
                      <table className="border-collape w-full">
                        <thead className="text-lg font-semibold">
                          <tr>
                            <th className="w-4/60 border-2 border-[#2C2C2A] py-2">
                              Kode Kredit
                            </th>
                            <th className="w-13/60 border-2 border-[#2C2C2A] py-2">
                              Nama Nasabah
                            </th>
                            <th className="w-6/60 border-2 border-[#2C2C2A] py-2">
                              No Hp
                            </th>
                            <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                              Tanggal Jatuh Tempo
                            </th>
                            <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                              Tanggal Reminder
                            </th>
                          </tr>
                        </thead>
                        <tbody className="text-lg font-medium">
                          {selected.map((item) => (
                            <tr key={item.kd_krd}>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.kd_krd}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.nm_cust}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.hp}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.jt}
                              </td>
                              <td className="border-2 border-[#2C2C2A] px-2">
                                {item.tanggal_reminder
                                  ? formatTanggalWaktuAngka(
                                      item.tanggal_reminder,
                                    )
                                  : "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div className="w-full text-center font-bold text-xl">
                        Tidak Ada Data yang Dipilih
                      </div>
                    )}
                  </div>
                )}
                {campaignId && (
                  <div className="w-full overflow-auto max-h-[50vh]">
                    <table className="border-collape w-full">
                      <thead className="text-lg font-semibold">
                        <tr>
                          <th className="w-4/60 border-2 border-[#2C2C2A] py-2">
                            Kode Kredit
                          </th>
                          <th className="w-13/60 border-2 border-[#2C2C2A] py-2">
                            Nama Nasabah
                          </th>
                          <th className="w-6/60 border-2 border-[#2C2C2A] py-2">
                            No Hp
                          </th>
                          <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                            Tanggal Jatuh Tempo
                          </th>
                          <th className="w-5/60 border-2 border-[#2C2C2A] py-2">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="text-lg font-medium">
                        {previewRecipients.map((item) => (
                          <tr key={item.id}>
                            <td className="border-2 border-[#2C2C2A] px-2">
                              {item.kd_krd}
                            </td>
                            <td className="border-2 border-[#2C2C2A] px-2">
                              {item.nm_cust}
                            </td>
                            <td className="border-2 border-[#2C2C2A] px-2">
                              {item.no_hp}
                            </td>
                            <td className="border-2 border-[#2C2C2A] px-2">
                              {item.jt}
                            </td>
                            <td className="border-2 border-[#2C2C2A] px-2">
                              {(item.status === "skipped" && "Dilewati") ||
                                (item.status === "failed" && "Gagal") ||
                                (item.status === "sending" && "Mengirim") ||
                                (item.status === "processing" && "Memproses") ||
                                (item.status === "sent" && "Terkirim") ||
                                (item.status === "success" && "Sukses")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
