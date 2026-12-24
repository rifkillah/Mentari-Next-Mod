// Ringkasan Point KAK SISPEMA — khusus https://sispema.unpam.ac.id/beranda-mahasiswa
// Logika perhitungan diadaptasi dari ekstensi KAK SISPEMA oleh Lukman Muludin.
(() => {
  const HOST = "sispema.unpam.ac.id";
  const TARGET_PATH = "/beranda-mahasiswa";

  if (window.location.hostname !== HOST) return;
  if (window.__kakSispemaInit) {
    if (typeof window.__kakSispemaCheckRoute === "function") window.__kakSispemaCheckRoute();
    return;
  }
  window.__kakSispemaInit = true;

  const isTargetPage = () => {
    if (window.location.hostname !== HOST) return false;
    const p = window.location.pathname.replace(/\/+$/, "") || "/";
    return p === TARGET_PATH;
  };

  // =================== KONSTANTA MAPPING ===================
  const TINGKAT_WILAYAH = {
    I: "INTERNASIONAL",
    N: "NASIONAL",
    P: "PROVINSI",
    W: "WILAYAH",
  };

  const JENIS_JUARA = {
    1: "Juara 1",
    2: "Juara 2",
    3: "Juara 3",
    4: "Juara Umum",
    5: "Juara Harapan",
    6: "Partisipasi/Delegasi/Peserta Kejuaraan",
    7: "Penyelenggara Kegiatan Kejuaraan",
    8: "Apresiasi",
  };

  const JENIS_PRESTASI = {
    A: "Akademik",
    N: "Non Akademik",
  };

  const MAPPING_REKOGNISI = {
    KR01: 100, KR02: 30, KR03: 15, KR04: 15, KR05: 25, KR06: 20, KR07: 20, KR08: 15,
    KR09: 30, KR10: 30, KR11: 15, KR12: 20, KR13: 25, KR14: 25, KR15: 5, KR16: 5,
    KR17: 10, KR18: 15, KR21: 10, KR22: 15, KR23: 10, KR24: 15, KR25: 20, KR26: 15,
    KR27: 10, KR28: 10, KR29: 15, KR30: 25, KR31: 10, KR32: 10, KR33: 5, KR34: 15,
    KR35: 7, KR36: 10, KR37: 5, KR38: 7, KR39: 5, KR40: 7, KR41: 7, KR42: 20,
    KR43: 15, KR44: 10, KR45: 5, KR46: 15, KR47: 5, KR48: 15, KR49: 25, KR50: 5,
    KR51: 20, KR52: 5, KR53: 15, KR54: 5, KR55: 10, KR56: 5,
  };

  const KATEGORI_BELA_NEGARA = {
    KBN01: "Pelatihan kepemimpinan mahasiswa",
    KBN02: "Pelatihan militer/kewiraan/wawasan nusantara",
    KBN03: "Pendidikan norma, etika, pembinaan karakter, dan soft skill mahasiswa",
    KBN04: "Pendidikan atau gerakan anti korupsi",
    KBN05: "Pendidikan atau gerakan anti penyalahgunaan NAPZA",
    KBN06: "Pendidikan atau gerakan anti radikalisma",
    KBN07: "Kampanye pencegahan kekerasan seksual dan Perundungan (bullying)",
    KBN08: "Kampanye kampus sehat dan/atau green campus",
    KBN11: "Pelatihan Instruktur Nasional",
    KBN12: "Upacara Nasional",
    KBN13: "Kegiatan Seminar Mental Kebangsaan Dan Kode Etik Mahasiswa Nasional/Internasional",
  };

  const KATEGORI_KEGIATAN = {
    KI01: "Pemakalah Dalam Pertemuan Ilmiah",
    KI02: "Publikasi Ilmiah Dalam Jurnal Ilmiah",
    KI03: "Berperan Aktif Sebagai Peserta Pada Pertemuan Ilmiah/Minat Bakat (workshop/seminar)",
    KI04: "Berperan Aktif Mengikuti Kegiatan Kepedulian Sosial/Pengabdian Masyarakat",
    KI08: "Proyek Riset",
    KI09: "Berperan Aktif Mengusulkan Proposal Dalam Kompetisi Yang Diselenggarakan Oleh Kemdikbudristek",
  };

  const PENYELENGGARA_KEGIATAN = {
    1: "Universitas",
    2: "Fakultas",
    3: "Program Studi",
    4: "Himpunan Mahasiswa/Unit Kegiatan Mahasiswa",
  };

  const WARNA_KELOMPOK = {
    prestasi: "#5B70F3",
    rekognisi: "#10b981",
    belaNegara: "#0d9488",
    kegiatanIlmiah: "#4850B9",
  };

  // =================== UTIL ===================
  const esc = (str) =>
    String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const getCookie = (name) => {
    const parts = (`; ${document.cookie}`).split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
    return null;
  };

  const isTervalidasi = (status) =>
    typeof status === "string" && status.toUpperCase().startsWith("TELAH DIVALIDASI");

  // =================== AUTH & FETCH ===================
  function getAuthToken() {
    let token = null;
    try {
      token = localStorage.getItem("access_token");
    } catch (_e) {}

    if (!token) {
      const sessionCookie = getCookie("sispema_unpam_session");
      if (sessionCookie) {
        try {
          token = decodeURIComponent(sessionCookie);
        } catch (_e) {
          token = sessionCookie;
        }
      }
    }

    if (!token) {
      const xsrf = getCookie("XSRF-TOKEN");
      if (xsrf) {
        try {
          token = decodeURIComponent(xsrf);
        } catch (_e) {
          token = xsrf;
        }
      }
    }

    if (token) {
      const jwtMatch = token.match(/eyJ[^.]*\.[^.]*\.[^.]*/);
      if (jwtMatch) token = jwtMatch[0];
    }
    return token;
  }

  async function fetchWithAuth(path) {
    const url = new URL(path, window.location.origin).href;
    const token = getAuthToken();
    const xsrf = getCookie("XSRF-TOKEN");

    const headers = {
      Accept: "application/json, text/plain, */*",
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (xsrf) headers["X-XSRF-TOKEN"] = xsrf;

    const response = await fetch(url, {
      method: "GET",
      headers,
      credentials: "include",
      cache: "no-store",
    });

    if (response.status === 401 || response.status === 403) {
      throw new Error("Sesi login SISPEMA tidak ditemukan atau sudah berakhir.");
    }
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    let json;
    try {
      json = await response.json();
    } catch (_e) {
      throw new Error("Respons server bukan JSON yang valid.");
    }

    if (json && typeof json.code === "number" && json.code !== 200) {
      throw new Error(json.message || `Gagal mengambil data (kode ${json.code})`);
    }
    return json;
  }

  const ambilPribadi = (json) => {
    if (!json) return [];
    if (json.data && Array.isArray(json.data.pribadi)) return json.data.pribadi;
    if (Array.isArray(json.pribadi)) return json.pribadi;
    if (Array.isArray(json.data)) return json.data;
    return [];
  };

  const ambilStatus = (item) => {
    const v = item && item.validasi;
    if (v && typeof v.nama_status_validasi === "string") return v.nama_status_validasi;
    if (typeof item?.status_validasi === "string") return item.status_validasi;
    return "BELUM DIVALIDASI";
  };

  // =================== MAPPING DATA ===================
  function mapPrestasiToKakData(prestasi) {
    const tingkatWilayah =
      TINGKAT_WILAYAH[prestasi.id_jenis_tingkat_wilayah] ||
      prestasi.tingkat_wilayah?.nama_jenis_tingkat_wilayah ||
      "Tidak Diketahui";
    const jenisJuara =
      JENIS_JUARA[prestasi.id_jenis_juara_prestasi] ||
      prestasi.jenis_juara_prestasi?.nama_jenis_juara_prestasi ||
      prestasi.id_jenis_juara_prestasi ||
      "Tidak Diketahui";
    const jenisPrestasi =
      JENIS_PRESTASI[prestasi.id_jenis_prestasi] ||
      prestasi.jenis_prestasi?.nama_jenis_prestasi ||
      "Tidak Diketahui";

    let kategori = "";
    let nilai = 0;

    if (jenisPrestasi === "Akademik" || jenisPrestasi === "Non Akademik") {
      if (
        jenisJuara.includes("Juara 1") ||
        jenisJuara.includes("Juara 2") ||
        jenisJuara.includes("Juara 3") ||
        jenisJuara.includes("Umum") ||
        jenisJuara.includes("Harapan") ||
        jenisJuara.includes("Apresiasi")
      ) {
        if (tingkatWilayah === "INTERNASIONAL") {
          kategori = "Prestasi Internasional (Juara I, II, III)";
          nilai = 30;
        } else if (tingkatWilayah === "NASIONAL") {
          kategori = "Prestasi Nasional (Juara I, II, III)";
          nilai = 25;
        } else if (tingkatWilayah === "PROVINSI" || tingkatWilayah === "WILAYAH") {
          kategori = "Prestasi Internal UNPAM (Juara I, II, III)";
          nilai = 5;
        }
      } else if (
        jenisJuara.includes("Peserta") ||
        jenisJuara.includes("Partisipasi") ||
        jenisJuara.includes("Delegasi")
      ) {
        if (tingkatWilayah === "INTERNASIONAL") {
          kategori = "Peserta Kejuaraan Internasional";
          nilai = 10;
        } else if (tingkatWilayah === "NASIONAL") {
          kategori = "Peserta Kejuaraan Nasional";
          nilai = 5;
        } else if (tingkatWilayah === "PROVINSI" || tingkatWilayah === "WILAYAH") {
          kategori = "Peserta";
          nilai = 1;
        }
      }
    }

    return {
      nama: prestasi.nama_prestasi || "Tanpa nama prestasi",
      tingkat: tingkatWilayah,
      juara: jenisJuara,
      kategori: kategori || "Tidak Diketahui",
      nilai,
      status: ambilStatus(prestasi),
    };
  }

  function mapBelaNegaraToKakData(belaNegara) {
    const kode = String(
      belaNegara.id_kategori_bela_negara ??
        belaNegara.kategori_bela_negara?.id_kategori_bela_negara ??
        ""
    );
    const tingkatWilayah =
      TINGKAT_WILAYAH[belaNegara.id_jenis_tingkat_wilayah] ||
      belaNegara.tingkat_wilayah?.nama_jenis_tingkat_wilayah ||
      "Tidak Diketahui";
    const kategori =
      KATEGORI_BELA_NEGARA[kode] ||
      belaNegara.kategori_bela_negara?.nama_kategori_bela_negara ||
      "Tidak Diketahui";

    let nilai = 0;
    switch (kode) {
      case "KBN01":
      case "KBN02":
      case "KBN11":
        nilai = 10;
        break;
      case "KBN03":
      case "KBN04":
      case "KBN05":
      case "KBN06":
      case "KBN07":
      case "KBN08":
        nilai = 5;
        break;
      case "KBN12":
        nilai = 15;
        break;
      case "KBN13":
        nilai = tingkatWilayah === "INTERNASIONAL" ? 20 : 15;
        break;
      default:
        nilai = 5;
    }

    return {
      nama: belaNegara.nama_kegiatan || "Tanpa nama kegiatan",
      kategori,
      tingkat: tingkatWilayah,
      tahun: belaNegara.tahun_kegiatan,
      nilai,
      status: ambilStatus(belaNegara),
    };
  }

  function mapKegiatanIlmiahToKakData(kegiatan) {
    const kodeKategori = String(
      kegiatan.id_kategori_kegiatan ?? kegiatan.kategori_kegiatan_ilmiah?.id ?? ""
    );
    const kodePenyelenggara = String(
      kegiatan.id_penyelenggara_kegiatan ?? kegiatan.penyelenggara_kegiatan_ilmiah?.id ?? ""
    );
    const kategori =
      KATEGORI_KEGIATAN[kodeKategori] ||
      kegiatan.kategori_kegiatan_ilmiah?.nama_kategori_kegiatan_ilmiah ||
      kegiatan.kategori_kegiatan_ilmiah?.nama_kategori_kegiatan ||
      "Tidak Diketahui";
    const penyelenggara =
      PENYELENGGARA_KEGIATAN[kodePenyelenggara] ||
      kegiatan.penyelenggara_kegiatan_ilmiah?.nama_penyelenggara_kegiatan ||
      kegiatan.penyelenggara ||
      "Tidak Diketahui";

    let nilai = 0;
    switch (kodeKategori) {
      case "KI01":
        nilai = 25;
        break;
      case "KI02":
        nilai = 20;
        break;
      case "KI03":
        nilai = 5;
        break;
      case "KI04":
        nilai = 10;
        break;
      case "KI08":
        nilai = 15;
        break;
      case "KI09":
        nilai = 10;
        break;
      default:
        nilai = 5;
    }
    if (kodePenyelenggara === "1") nilai += 5;
    else if (kodePenyelenggara === "4") nilai += 2;

    return {
      nama: kegiatan.nama_kegiatan_ilmiah || "Tanpa nama kegiatan",
      kategori,
      penyelenggara,
      tanggal: kegiatan.tanggal_awal_kegiatan,
      nilai,
      status: ambilStatus(kegiatan),
    };
  }

  // =================== AMBIL DATA ===================
  async function ambilPrestasi() {
    const kosong = { totalPrestasi: 0, totalNilai: 0, detailPrestasi: [] };
    try {
      const json = await fetchWithAuth("/api/prestasi/ajuan");
      const list = ambilPribadi(json);
      let totalNilai = 0;
      let totalValid = 0;
      const detail = list.map((item, i) => {
        const m = mapPrestasiToKakData(item);
        const valid = isTervalidasi(m.status);
        if (valid) {
          totalNilai += m.nilai || 0;
          totalValid++;
        }
        return {
          no: i + 1,
          nama: m.nama,
          tingkat: m.tingkat,
          juara: m.juara,
          kategori: m.kategori,
          nilai: m.nilai,
          status: m.status,
          kelompok: "prestasi",
        };
      });
      return { totalPrestasi: totalValid, totalNilai, detailPrestasi: detail };
    } catch (e) {
      return { ...kosong, error: e.message || "Gagal mengambil data prestasi" };
    }
  }

  async function ambilRekognisi() {
    const kosong = { totalRekognisi: 0, totalNilai: 0, detailRekognisi: [] };
    try {
      const ajuan = await fetchWithAuth("/api/rekognisi/ajuan");
      const kategoriMap = {};
      try {
        const jenis = await fetchWithAuth("/api/rekognisi/jenis-rekognisi");
        const listJenis = Array.isArray(jenis?.data)
          ? jenis.data
          : Array.isArray(jenis?.data?.data)
            ? jenis.data.data
            : Array.isArray(jenis)
              ? jenis
              : [];
        listJenis.forEach((item) => {
          if (item && item.id_kategori_rekognisi != null) {
            kategoriMap[item.id_kategori_rekognisi] = item.nama_kategori_rekognisi;
          }
        });
      } catch (_e) {}

      const list = ambilPribadi(ajuan);
      let totalNilai = 0;
      let totalValid = 0;
      const detail = list.map((item, i) => {
        const kategoriId = String(item.id_kategori_rekognisi ?? "");
        const poin = MAPPING_REKOGNISI[kategoriId] || 0;
        const status = ambilStatus(item);
        const valid = isTervalidasi(status);
        if (valid) {
          totalNilai += poin;
          totalValid++;
        }
        return {
          no: i + 1,
          nama: item.nama_kegiatan || "Tanpa nama kegiatan",
          kategori: kategoriMap[kategoriId] || kategoriId || "Kategori tidak ditemukan",
          kategoriId,
          nilai: poin,
          tahun: item.tahun_kegiatan,
          status,
          kelompok: "rekognisi",
        };
      });
      return { totalRekognisi: totalValid, totalNilai, detailRekognisi: detail };
    } catch (e) {
      return { ...kosong, error: e.message || "Gagal mengambil data rekognisi" };
    }
  }

  async function ambilBelaNegara() {
    const kosong = { totalBelaNegara: 0, totalNilai: 0, detailBelaNegara: [] };
    try {
      const json = await fetchWithAuth("/api/bela-negara/ajuan");
      const list = ambilPribadi(json);
      let totalNilai = 0;
      let totalValid = 0;
      const detail = list.map((item, i) => {
        const m = mapBelaNegaraToKakData(item);
        const valid = isTervalidasi(m.status);
        if (valid) {
          totalNilai += m.nilai || 0;
          totalValid++;
        }
        return {
          no: i + 1,
          nama: m.nama,
          kategori: m.kategori,
          tingkat: m.tingkat,
          tahun: m.tahun,
          nilai: m.nilai,
          status: m.status,
          kelompok: "belaNegara",
        };
      });
      return { totalBelaNegara: totalValid, totalNilai, detailBelaNegara: detail };
    } catch (e) {
      return { ...kosong, error: e.message || "Gagal mengambil data bela negara" };
    }
  }

  async function ambilKegiatanIlmiah() {
    const kosong = { totalKegiatanIlmiah: 0, totalNilai: 0, detailKegiatanIlmiah: [] };
    try {
      const json = await fetchWithAuth("/api/kegiatan-ilmiah/ajuan");
      const list = ambilPribadi(json);
      let totalNilai = 0;
      let totalValid = 0;
      const detail = list.map((item, i) => {
        const m = mapKegiatanIlmiahToKakData(item);
        const valid = isTervalidasi(m.status);
        if (valid) {
          totalNilai += m.nilai || 0;
          totalValid++;
        }
        return {
          no: i + 1,
          nama: m.nama,
          kategori: m.kategori,
          penyelenggara: m.penyelenggara,
          tanggal: m.tanggal
            ? (() => {
                const d = new Date(m.tanggal);
                return Number.isNaN(d.getTime()) ? String(m.tanggal) : d.toLocaleDateString("id-ID");
              })()
            : "Tidak Diketahui",
          nilai: m.nilai,
          status: m.status,
          kelompok: "kegiatanIlmiah",
        };
      });
      return { totalKegiatanIlmiah: totalValid, totalNilai, detailKegiatanIlmiah: detail };
    } catch (e) {
      return { ...kosong, error: e.message || "Gagal mengambil data kegiatan ilmiah" };
    }
  }

  function getPredikat(points) {
    if (points > 200) return { predikat: "Unggul", color: "#4850B9" };
    if (points >= 100) return { predikat: "Sangat Baik", color: "#5B70F3" };
    if (points >= 50) return { predikat: "Baik", color: "#10b981" };
    return { predikat: "Kurang", color: "#94a3b8" };
  }

  // =================== STATE & UI ===================
  const state = {
    open: false,
    loading: false,
    loaded: false,
    results: null,
    errors: [],
  };

  const ROOT_ID = "kak-sispema-root";
  const STYLE_ID = "kak-sispema-styles";

  const ICON_CHART =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6" rx="1"/><rect x="12.5" y="7" width="3" height="10" rx="1"/><rect x="18" y="13" width="3" height="4" rx="1"/></svg>';
  const ICON_CLOSE =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const ICON_REFRESH =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>';
  const ICON_WARN =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>';
  const ICON_INFO =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.5" r=".6" fill="currentColor"/></svg>';
  const ICON_PDF =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M9 15h6M9 11h2"/></svg>';

  const SK_KAK_URL =
    "https://drive.google.com/file/d/13Sc1r6c8CSlmhs7fMpjDfzeWDpXyanzs/view?usp=sharing";
  const IG_DEV = "https://www.instagram.com/rifklh.faris_/";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = `
#${ROOT_ID}, #${ROOT_ID} * { box-sizing: border-box; }
#${ROOT_ID} { position: fixed; inset: 0; z-index: 2147483640; pointer-events: none; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
#${ROOT_ID} button { font-family: inherit; }

#kak-fab {
  pointer-events: auto; position: fixed; right: 22px; bottom: 22px; width: 54px; height: 54px;
  border: none; border-radius: 50%; cursor: pointer; color: #fff;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  box-shadow: 0 8px 22px rgba(29, 78, 216, 0.4), 0 2px 6px rgba(0, 0, 0, 0.18);
  display: flex; align-items: center; justify-content: center;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
#kak-fab:hover { transform: translateY(-2px) scale(1.04); box-shadow: 0 12px 26px rgba(29, 78, 216, 0.48), 0 3px 8px rgba(0, 0, 0, 0.2); }
#kak-fab:active { transform: scale(0.97); }

#kak-overlay {
  pointer-events: auto; position: fixed; inset: 0; display: flex; align-items: center; justify-content: center;
  padding: 18px; background: rgba(15, 23, 42, 0.5); backdrop-filter: blur(6px);
  animation: kak-fade 0.18s ease-out;
}
@keyframes kak-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes kak-pop { from { opacity: 0; transform: translateY(-14px) scale(0.985); } to { opacity: 1; transform: none; } }
@keyframes kak-spin { to { transform: rotate(360deg); } }

#kak-dialog {
  width: 100%; max-width: 780px; max-height: 90vh; display: flex; flex-direction: column;
  background: #fff; color: #111827; border: 1px solid #e5e7eb; border-radius: 14px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.22); overflow: hidden; animation: kak-pop 0.22s ease-out;
}

.kak-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 20px; border-bottom: 1px solid #e5e7eb; background: #fff; }
.kak-title { display: flex; align-items: center; gap: 8px; font-size: 17px; font-weight: 700; color: #111827; margin: 0; }
.kak-title svg { color: #2563eb; }
.kak-header-actions { display: flex; align-items: center; gap: 8px; }
.kak-icon-btn { width: 32px; height: 32px; border-radius: 8px; border: none; background: #f3f4f6; color: #6b7280; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: background 0.15s ease, color 0.15s ease; }
.kak-icon-btn:hover { background: #e5e7eb; color: #374151; }
.kak-icon-btn:disabled { opacity: 0.5; cursor: wait; }
.kak-spin { animation: kak-spin 0.9s linear infinite; }

.kak-content { padding: 20px; overflow-y: auto; flex: 1 1 auto; background: #fff; }
.kak-footer { padding: 12px 20px 14px; border-top: 1px solid #e5e7eb; background: #f9fafb; text-align: center; }
.kak-footer-links { display: flex; justify-content: center; flex-wrap: wrap; gap: 10px; margin-bottom: 8px; }
.kak-footer-link { display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px; border-radius: 8px; border: 1px solid #e5e7eb; background: #fff; color: #374151 !important; text-decoration: none !important; font-size: 12.5px; font-weight: 600; }
.kak-footer-link:hover { background: #f3f4f6; border-color: #d1d5db; }
.kak-copy { color: #6b7280; font-size: 11.5px; line-height: 1.5; }

.kak-warning { background: #fef3c7; border: 1px solid #fde68a; border-left: 4px solid #f59e0b; color: #92400e; border-radius: 8px; padding: 14px 16px; font-size: 13px; line-height: 1.55; margin-bottom: 18px; }
.kak-warning-title { display: flex; align-items: center; gap: 6px; font-weight: 700; margin-bottom: 6px; }
.kak-warning-title svg { color: #f59e0b; flex: none; }
.kak-warning-note { display: flex; align-items: flex-start; gap: 6px; margin-top: 10px; padding: 8px 10px; background: rgba(255, 255, 255, 0.6); border-top: 1px dashed rgba(245, 158, 11, 0.35); border-radius: 6px; font-size: 12.5px; }
.kak-warning-note svg { color: #3b82f6; flex: none; margin-top: 2px; }
.kak-warning-note a { color: #2563eb !important; font-weight: 600; text-decoration: none !important; display: inline-flex; align-items: center; gap: 4px; }
.kak-warning-note a:hover { text-decoration: underline !important; }

.kak-section { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px 18px; margin-bottom: 18px; }
.kak-section h3 { margin: 0 0 12px; padding-bottom: 8px; border-bottom: 1px solid #e5e7eb; font-size: 15px; font-weight: 700; color: #111827; }
.kak-summary-row { display: flex; justify-content: space-between; gap: 12px; padding: 9px 4px; font-size: 13.5px; border-bottom: 1px solid #f3f4f6; }
.kak-summary-row:hover { background: #f9fafb; border-radius: 6px; }
.kak-summary-row.total { margin-top: 6px; border-top: 1px solid #e5e7eb; border-bottom: none; background: #f9fafb; font-weight: 700; border-radius: 6px; padding: 11px 10px; }
.kak-predikat { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 10px; padding: 11px 12px; border-radius: 8px; border-left: 4px solid #94a3b8; font-size: 13.5px; }
.kak-predikat b { font-weight: 700; }

.kak-details { margin-top: 6px; }
.kak-details-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 10px; }
.kak-details-head h4 { margin: 0; font-size: 14.5px; font-weight: 700; color: #111827; }
.kak-details-count { font-size: 12.5px; color: #6b7280; white-space: nowrap; }
.kak-item { background: #fff; border: 1px solid #e5e7eb; border-left: 3px solid #5B70F3; border-radius: 8px; padding: 12px 14px; margin-bottom: 10px; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04); }
.kak-item:hover { box-shadow: 0 4px 10px rgba(0, 0, 0, 0.07); }
.kak-item-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.kak-item-name { flex: 1; font-size: 13.5px; font-weight: 600; color: #111827; line-height: 1.4; word-break: break-word; }
.kak-badge { flex: none; padding: 3px 8px; border-radius: 6px; font-size: 12px; font-weight: 700; white-space: nowrap; border: 1px solid transparent; }
.kak-item-sub { display: flex; flex-wrap: wrap; gap: 4px 8px; margin-top: 6px; font-size: 12.5px; color: #6b7280; }
.kak-item-sub .kak-kategori { color: #374151; font-weight: 500; }

.kak-loading { text-align: center; padding: 34px 16px; }
.kak-spinner { width: 38px; height: 38px; margin: 0 auto 14px; border-radius: 50%; border: 3px solid #e5e7eb; border-top-color: #2563eb; animation: kak-spin 0.9s linear infinite; }
.kak-loading-title { color: #2563eb; font-weight: 600; font-size: 14px; }
.kak-loading-sub { color: #6b7280; font-size: 12.5px; margin-top: 6px; }

.kak-error { text-align: center; padding: 26px 16px; }
.kak-error-icon { color: #dc2626; margin-bottom: 8px; }
.kak-error-msg { color: #b91c1c; font-size: 13.5px; line-height: 1.55; margin-bottom: 14px; word-break: break-word; }
.kak-btn { border: 1px solid #2563eb; background: #2563eb; color: #fff; font-size: 13px; font-weight: 600; padding: 9px 16px; border-radius: 8px; cursor: pointer; }
.kak-btn:hover { background: #1d4ed8; border-color: #1d4ed8; }
.kak-note-warn { background: #fff7ed; border: 1px solid #fed7aa; color: #9a3412; border-radius: 8px; padding: 10px 12px; font-size: 12.5px; line-height: 1.5; margin-bottom: 14px; }
.kak-empty { color: #6b7280; font-size: 13px; text-align: center; padding: 8px 4px 2px; }

@media (max-width: 600px) {
  #kak-overlay { padding: 0; align-items: flex-end; }
  #kak-dialog { max-width: 100%; max-height: 92vh; border-radius: 16px 16px 0 0; border-bottom: none; }
  .kak-content { padding: 14px; }
  #kak-fab { right: 14px; bottom: 16px; width: 50px; height: 50px; }
}

@media (prefers-color-scheme: dark) {
  #kak-dialog { background: #111827; color: #f3f4f6; border-color: #374151; }
  .kak-header { background: #111827; border-color: #374151; }
  .kak-title { color: #f9fafb; }
  .kak-icon-btn { background: #1f2937; color: #9ca3af; }
  .kak-icon-btn:hover { background: #374151; color: #e5e7eb; }
  .kak-content { background: #111827; }
  .kak-footer { background: #0f172a; border-color: #374151; }
  .kak-footer-link { background: #1f2937; border-color: #374151; color: #d1d5db !important; }
  .kak-footer-link:hover { background: #374151; }
  .kak-copy { color: #9ca3af; }
  .kak-section { background: #111827; border-color: #374151; }
  .kak-section h3 { color: #f9fafb; border-color: #374151; }
  .kak-summary-row { border-color: #1f2937; color: #e5e7eb; }
  .kak-summary-row:hover { background: #1f2937; }
  .kak-summary-row.total { background: #1f2937; border-color: #374151; }
  .kak-details-head h4 { color: #f9fafb; }
  .kak-details-count { color: #9ca3af; }
  .kak-item { background: #1f2937; border-color: #374151; }
  .kak-item-name { color: #f3f4f6; }
  .kak-item-sub { color: #9ca3af; }
  .kak-item-sub .kak-kategori { color: #d1d5db; }
  .kak-warning { background: rgba(245, 158, 11, 0.12); border-color: rgba(245, 158, 11, 0.35); border-left-color: #f59e0b; color: #fcd34d; }
  .kak-warning-note { background: rgba(0, 0, 0, 0.18); border-top-color: rgba(245, 158, 11, 0.3); }
  .kak-warning-note a { color: #93c5fd !important; }
  .kak-empty { color: #9ca3af; }
  .kak-note-warn { background: rgba(245, 158, 11, 0.1); border-color: rgba(245, 158, 11, 0.3); color: #fcd34d; }
}
`;
    (document.head || document.documentElement).appendChild(st);
  }

  const warningHTML = () => `
    <div class="kak-warning">
      <div class="kak-warning-title">${ICON_WARN}<span>Peringatan</span></div>
      <div>
        Program ini hanya sebagai <strong>simulasi perhitungan point KAK</strong> berdasarkan luaran yang sudah diupload ke SISPEMA oleh mahasiswa dan sudah divalidasi. Hasil perhitungan berdasarkan data point dari SK-KAK yang berlaku.
      </div>
      <div class="kak-warning-note">
        ${ICON_INFO}
        <span>
          <strong>Referensi Resmi:</strong>
          <a href="${SK_KAK_URL}" target="_blank" rel="noopener noreferrer">${ICON_PDF} SK-KAK.pdf</a>
          — Dokumen Surat Keputusan KAK yang menjadi acuan perhitungan point.
        </span>
      </div>
      <div class="kak-warning-note">
        ${ICON_INFO}
        <span><strong>Hubungi Developer:</strong> Jika terdapat kekeliruan point pada program ini, hubungi <a href="${IG_DEV}" target="_blank" rel="noopener noreferrer">Rifkillah</a>.</span>
      </div>
    </div>
  `;

  function ringkasanHTML(results) {
    const predikat = getPredikat(results.totalKeseluruhan);
    const rows = [
      ["Prestasi", results.prestasi.totalPrestasi, results.prestasi.totalNilai],
      ["Rekognisi", results.rekognisi.totalRekognisi, results.rekognisi.totalNilai],
      ["Bela Negara", results.belaNegara.totalBelaNegara, results.belaNegara.totalNilai],
      ["Kegiatan Ilmiah", results.kegiatanIlmiah.totalKegiatanIlmiah, results.kegiatanIlmiah.totalNilai],
    ]
      .filter(([, count]) => count > 0)
      .map(
        ([nama, count, poin]) =>
          `<div class="kak-summary-row"><span>${esc(nama)}</span><span>${esc(count)} item • ${esc(poin || 0)} poin</span></div>`
      )
      .join("");

    return `
      <div class="kak-section">
        <h3>Ringkasan Point</h3>
        ${rows}
        <div class="kak-summary-row total">
          <span>Total Keseluruhan</span>
          <span>${esc(results.totalItem)} item • ${esc(results.totalKeseluruhan)} poin</span>
        </div>
        <div class="kak-predikat" style="background:${predikat.color}14;border-left-color:${predikat.color};">
          <span>Predikat</span>
          <b style="color:${predikat.color};">${esc(predikat.predikat)}</b>
        </div>
      </div>
    `;
  }

  function buatItemDetail(item) {
    const color = WARNA_KELOMPOK[item.kelompok] || "#5B70F3";
    const sub = [];
    if (item.kategori) sub.push(`<span class="kak-kategori">${esc(item.kategori)}</span>`);
    if (item.tingkat) sub.push(`<span>• ${esc(item.tingkat)}</span>`);
    if (item.juara) sub.push(`<span>• ${esc(item.juara)}</span>`);
    if (item.penyelenggara) sub.push(`<span>• ${esc(item.penyelenggara)}</span>`);
    if (item.tanggal) sub.push(`<span>• ${esc(item.tanggal)}</span>`);
    if (item.tahun) sub.push(`<span>• ${esc(item.tahun)}</span>`);
    return `
      <div class="kak-item" style="border-left-color:${color};">
        <div class="kak-item-head">
          <span class="kak-item-name">${esc(item.no)}. ${esc(item.nama)}</span>
          <span class="kak-badge" style="background:${color}18;color:${color};border-color:${color}38;">${esc(item.nilai || 0)} poin</span>
        </div>
        ${sub.length ? `<div class="kak-item-sub">${sub.join(" ")}</div>` : ""}
      </div>
    `;
  }

  function buatBagianDetail(judul, items) {
    if (!items || !items.length) return "";
    const valid = items.filter((item) => isTervalidasi(item.status));
    if (!valid.length) return "";
    const total = valid.reduce((sum, item) => sum + (parseInt(item.nilai, 10) || 0), 0);
    return `
      <div class="kak-details">
        <div class="kak-details-head">
          <h4>${esc(judul)}</h4>
          <div class="kak-details-count">${esc(valid.length)} item • ${esc(total)} poin</div>
        </div>
        ${valid.map((item, i) => buatItemDetail({ ...item, no: i + 1 })).join("")}
      </div>
    `;
  }

  function hasilHTML(results) {
    const detail =
      buatBagianDetail("Detail Prestasi", results.prestasi.detailPrestasi) +
      buatBagianDetail("Detail Rekognisi", results.rekognisi.detailRekognisi) +
      buatBagianDetail("Detail Bela Negara", results.belaNegara.detailBelaNegara) +
      buatBagianDetail("Detail Kegiatan Ilmiah", results.kegiatanIlmiah.detailKegiatanIlmiah);

    let note = "";
    if (state.errors.length) {
      note = `<div class="kak-note-warn"><strong>Sebagian data gagal dimuat:</strong><br>${state.errors
        .map((e) => esc(e))
        .join("<br>")}</div>`;
    }

    const empty = results.totalItem === 0 && !state.errors.length
      ? `<div class="kak-empty">Belum ada luaran yang telah divalidasi.</div>`
      : "";

    return note + ringkasanHTML(results) + (detail || empty);
  }

  function render() {
    let root = document.getElementById(ROOT_ID);
    if (!root) {
      root = document.createElement("div");
      root.id = ROOT_ID;
      document.body.appendChild(root);
    }

    let html = `<button type="button" id="kak-fab" title="Ringkasan Point KAK" aria-label="Buka Ringkasan Point KAK">${ICON_CHART}</button>`;

    if (state.open) {
      let body;
      if (state.loading) {
        body = `
          <div class="kak-loading">
            <div class="kak-spinner"></div>
            <div class="kak-loading-title">Memuat data SISPEMA...</div>
            <div class="kak-loading-sub">Harap tunggu sebentar</div>
          </div>
        `;
      } else if (state.errors.length && !state.results) {
        const semuaGagal = state.errors.length > 0;
        body = semuaGagal
          ? `<div class="kak-error">
              <div class="kak-error-icon">${ICON_WARN}</div>
              <div class="kak-error-msg">${esc(state.errors[0])}</div>
              <button type="button" class="kak-btn" id="kak-retry">Coba Lagi</button>
            </div>`
          : "";
      } else if (state.results) {
        body = warningHTML() + hasilHTML(state.results);
      } else {
        body = warningHTML();
      }

      html += `
        <div id="kak-overlay">
          <div id="kak-dialog" role="dialog" aria-modal="true" aria-label="Ringkasan Point KAK">
            <div class="kak-header">
              <h2 class="kak-title">${ICON_CHART}<span>Ringkasan Point KAK</span></h2>
              <div class="kak-header-actions">
                <button type="button" class="kak-icon-btn" id="kak-refresh" title="Muat ulang data" aria-label="Muat ulang data"${state.loading ? " disabled" : ""}><span class="${state.loading ? "kak-spin" : ""}">${ICON_REFRESH}</span></button>
                <button type="button" class="kak-icon-btn" id="kak-close" title="Tutup" aria-label="Tutup">${ICON_CLOSE}</button>
              </div>
            </div>
            <div class="kak-content" id="kak-content">${body}</div>
            <div class="kak-footer">
              <div class="kak-footer-links">
                <a class="kak-footer-link" href="https://github.com/rifkillah" target="_blank" rel="noopener noreferrer">GitHub</a>
                <a class="kak-footer-link" href="${IG_DEV}" target="_blank" rel="noopener noreferrer">Instagram</a>
              </div>
              <div class="kak-copy">© 2026 Rifkillah Muliya Al-faris • Mentari Next (Mod)<br>Logika perhitungan KAK diadaptasi dari ekstensi KAK SISPEMA oleh Lukman Muludin.</div>
            </div>
          </div>
        </div>
      `;
    }

    root.innerHTML = html;

    const fab = document.getElementById("kak-fab");
    if (fab) {
      fab.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        bukaPopup();
      };
    }

    if (state.open) {
      const overlay = document.getElementById("kak-overlay");
      const dialog = document.getElementById("kak-dialog");
      if (overlay) {
        overlay.onclick = (e) => {
          if (e.target === overlay) tutupPopup();
        };
      }
      if (dialog) {
        dialog.onclick = (e) => e.stopPropagation();
      }
      const closeBtn = document.getElementById("kak-close");
      if (closeBtn) closeBtn.onclick = () => tutupPopup();
      const refreshBtn = document.getElementById("kak-refresh");
      if (refreshBtn) {
        refreshBtn.onclick = () => {
          if (state.loading) return;
          muatData();
        };
      }
      const retryBtn = document.getElementById("kak-retry");
      if (retryBtn) retryBtn.onclick = () => muatData();
    }
  }

  function bukaPopup() {
    if (state.open) return;
    state.open = true;
    document.documentElement.style.overflow = "hidden";
    if (!state.loaded && !state.loading) {
      render();
      muatData();
    } else {
      render();
    }
  }

  function tutupPopup() {
    if (!state.open) return;
    state.open = false;
    document.documentElement.style.overflow = "";
    render();
  }

  async function muatData() {
    state.loading = true;
    state.errors = [];
    render();

    const [prestasi, rekognisi, belaNegara, kegiatanIlmiah] = await Promise.all([
      ambilPrestasi(),
      ambilRekognisi(),
      ambilBelaNegara(),
      ambilKegiatanIlmiah(),
    ]);

    const errors = [];
    const cek = (hasil, label) => {
      if (hasil.error) errors.push(`${label}: ${hasil.error}`);
    };
    cek(prestasi, "Prestasi");
    cek(rekognisi, "Rekognisi");
    cek(belaNegara, "Bela Negara");
    cek(kegiatanIlmiah, "Kegiatan Ilmiah");

    const totalKeseluruhan =
      (prestasi.totalNilai || 0) +
      (rekognisi.totalNilai || 0) +
      (belaNegara.totalNilai || 0) +
      (kegiatanIlmiah.totalNilai || 0);
    const totalItem =
      (prestasi.totalPrestasi || 0) +
      (rekognisi.totalRekognisi || 0) +
      (belaNegara.totalBelaNegara || 0) +
      (kegiatanIlmiah.totalKegiatanIlmiah || 0);

    state.results = {
      prestasi,
      rekognisi,
      belaNegara,
      kegiatanIlmiah,
      totalKeseluruhan,
      totalItem,
    };
    state.errors = errors;
    state.loading = false;
    state.loaded = true;

    // Jika semua kategori gagal, tampilkan pesan error (bukan ringkasan 0).
    if (errors.length === 4) {
      state.results = null;
    }
    render();
  }

  // =================== LIFECYCLE ===================
  let mounted = false;
  let routeTimer = null;

  function mount() {
    if (mounted || !document.body) return;
    mounted = true;
    injectStyles();
    render();
  }

  function unmount() {
    if (!mounted) return;
    mounted = false;
    state.open = false;
    state.loading = false;
    state.loaded = false;
    state.results = null;
    state.errors = [];
    document.documentElement.style.overflow = "";
    const root = document.getElementById(ROOT_ID);
    if (root) root.remove();
  }

  function checkRoute() {
    if (isTargetPage()) {
      if (!mounted) mount();
    } else if (mounted) {
      unmount();
    }
  }
  window.__kakSispemaCheckRoute = checkRoute;

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.open) tutupPopup();
  });

  try {
    const origPush = history.pushState;
    history.pushState = function () {
      const res = origPush.apply(this, arguments);
      setTimeout(checkRoute, 60);
      return res;
    };
    const origReplace = history.replaceState;
    history.replaceState = function () {
      const res = origReplace.apply(this, arguments);
      setTimeout(checkRoute, 60);
      return res;
    };
    window.addEventListener("popstate", () => setTimeout(checkRoute, 60));
  } catch (_e) {}

  function start() {
    if (!isTargetPage()) return;
    mount();
    routeTimer = setInterval(checkRoute, 1000);
    // Pastikan root tetap ada bila SPA merender ulang body.
    const mo = new MutationObserver(() => {
      if (isTargetPage() && mounted && !document.getElementById(ROOT_ID)) render();
    });
    if (document.body) mo.observe(document.body, { childList: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
