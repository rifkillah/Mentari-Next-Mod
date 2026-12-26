// Lewati halaman "Konfirmasi Redirect" SATU UNPAM untuk MyUNPAM.
// Halaman domain-confirm hanya muncul saat membuka aplikasi lewat SSO.
// Endpoint /api/app/:domain/redirect adalah aksi tombol "Lanjutkan ke ...".
(() => {
  const hosts = ["satu.unpam.ac.id", "satu.sasmitagroup.org"];
  if (!hosts.includes(location.hostname)) return;
  const path = location.pathname.replace(/\/+$/, "");
  if (path !== "/domain-confirm") return;

  const domain = (new URLSearchParams(location.search).get("domain") || "")
    .trim()
    .toLowerCase();
  if (domain !== "my.unpam.ac.id") return;

  if (window.__mentariSsoBypassStarted) return;
  window.__mentariSsoBypassStarted = true;
  location.replace("/api/app/my.unpam.ac.id/redirect");
})();
