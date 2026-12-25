const produk = [
  {
    nama: "AMD Ryzen 5 900 Series Processor",
    merek: "AMD",
    kat: "Processor",
    gambar: "assets/amd.webp",
    harga: 4599000
  },
  {
    nama: "ASUS ROG Strix B650-F Gaming WiFi II",
    merek: "ASUS",
    kat: "Motherboard",
    gambar: "assets/mother.webp",
    harga: 4899000
  },
  {
    nama: "MSI MAG A750GL PCIE5 Power Supply",
    merek: "MSI",
    kat: "Power Supply",
    gambar: "assets/power.webp",
    harga: 1799000
  },
  {
    nama: "Corsair Vengeance LPX DDR4 RAM",
    merek: "Corsair",
    kat: "RAM",
    gambar: "assets/ram.webp",
    harga: 1150000
  },
  {
    nama: "ASUS TUF Gaming GeForce RTX 5060 Ti",
    merek: "ASUS",
    kat: "GPU",
    gambar: "assets/rtx.webp",
    harga: 8499000
  },
  {
    nama: "CORSAIR 3500X LX RGB LINK Panoramic Mid-Tower PC Case – Black",
    merek: "Custom",
    kat: "PC",
    gambar: "assets/pc.webp",
    harga: 12999000
  }
].map((produkItem, id) => ({
  id,
  ...produkItem,
  lama: 0,
  label: "",
  tanggalKirim: tanggalPengirimanAcak()
}));

const $ = id => document.getElementById(id);
const rupiah = nilai => "Rp" + nilai.toLocaleString("id-ID");
const keranjang = {};

function tanggalPengirimanAcak() {
  const tanggal = new Date();
  tanggal.setDate(tanggal.getDate() + Math.floor(Math.random() * 30) + 1);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long"
  }).format(tanggal);
}

function tampil() {
  const kata = $("kata").value.trim().toLowerCase();
  const merek = [...document.querySelectorAll("#merek input:checked")]
    .map(checkbox => checkbox.value);

  const daftar = produk.filter(produkItem =>
    produkItem.nama.toLowerCase().includes(kata) &&
    (!$("kategori").value || produkItem.kat === $("kategori").value) &&
    (!merek.length || merek.includes(produkItem.merek)) &&
    (!$("diskon").checked || produkItem.lama)
  );

  const urut = $("urut").value;
  if (urut === "murah") daftar.sort((a, b) => a.harga - b.harga);
  if (urut === "mahal") daftar.sort((a, b) => b.harga - a.harga);

  $("hasil").textContent = daftar.length + " produk ditemukan";
  $("grid").innerHTML = daftar.map(produkItem => `
    <article class="kartu">
      <div class="gambar">
        ${produkItem.label
          ? `<span class="label ${produkItem.label === "Terlaris" ? "" : "pilih"}">${produkItem.label}</span>`
          : ""}
        <img class="gambar-produk" src="${produkItem.gambar}" alt="${produkItem.nama}">
      </div>
      <div class="info">
        <h4>${produkItem.nama}</h4>
        <div class="harga"><sup>Rp</sup>${produkItem.harga.toLocaleString("id-ID")}</div>
        ${produkItem.lama ? `<s class="kecil">${rupiah(produkItem.lama)}</s>` : ""}
        <div>
          Pengiriman <b>${produkItem.tanggalKirim}</b><br>
          <span class="kecil">Dikirim ke Indonesia</span>
        </div>
        <button class="beli" data-id="${produkItem.id}">Add to cart</button>
      </div>
    </article>
  `).join("") || "<p>Tidak ada produk yang cocok. Coba hapus filter atau ganti kata pencarian.</p>";
}

function tampilKeranjang() {
  const item = Object.entries(keranjang)
    .map(([id, jumlah]) => ({ ...produk[id], jumlah }));

  $("jumlah").textContent = item.reduce((total, produkItem) => total + produkItem.jumlah, 0);
  $("isi").innerHTML = item.map(produkItem => `
    <div class="item">
      <span>
        ${produkItem.nama}<br>
        <small>${produkItem.jumlah} × ${rupiah(produkItem.harga)}</small>
      </span>
      <span>
        <button data-id="${produkItem.id}" data-ubah="-1" aria-label="Kurangi">−</button>
        <button data-id="${produkItem.id}" data-ubah="1" aria-label="Tambah">+</button>
      </span>
    </div>
  `).join("") || "<p>Keranjang masih kosong.</p>";

  const total = item.reduce(
    (jumlah, produkItem) => jumlah + produkItem.jumlah * produkItem.harga,
    0
  );
  $("total").textContent = "Total: " + rupiah(total);
}

function ubah(id, perubahan) {
  keranjang[id] = (keranjang[id] || 0) + perubahan;

  if (keranjang[id] <= 0) {
    delete keranjang[id];
  }

  tampilKeranjang();
}

const filterMerek = $("merek");
if (filterMerek) {
  filterMerek.innerHTML = [...new Set(produk.map(produkItem => produkItem.merek))]
    .map(merek => `<label><input type="checkbox" value="${merek}"> ${merek}</label>`)
    .join("");
  filterMerek.onchange = tampil;
}

$("menu").innerHTML = ["All", "Processor", "Motherboard", "Power Supply", "RAM", "GPU", "PC"]
  .map(kategori => `<button>${kategori}</button>`)
  .join("");

$("menu").onclick = event => {
  if (event.target.tagName === "BUTTON") {
    const kategori = event.target.textContent;
    $("kategori").value = kategori === "All" ? "" : kategori;
    tampil();
  }
};

$("togglePopular").onclick = event => {
  const tombol = event.currentTarget;
  const expanded = tombol.getAttribute("aria-expanded") === "true";

  tombol.setAttribute("aria-expanded", String(!expanded));
  $("popularList").hidden = expanded;
  tombol.innerHTML = expanded
    ? '<span aria-hidden="true">⌄</span> See More'
    : '<span aria-hidden="true">⌃</span> See Less';
};

$("formCari").onsubmit = event => {
  event.preventDefault();
  tampil();
};

$("kata").oninput = tampil;
$("kategori").onchange = tampil;
$("urut").onchange = tampil;
$("diskon").onchange = tampil;

$("grid").onclick = event => {
  const tombol = event.target.closest(".beli");
  if (tombol) ubah(tombol.dataset.id, 1);
};

$("isi").onclick = event => {
  const tombol = event.target.closest("button");
  if (tombol) ubah(tombol.dataset.id, Number(tombol.dataset.ubah));
};

$("tombolKeranjang").onclick = () => $("keranjang").showModal();
$("tutup").onclick = () => $("keranjang").close();

tampil();
tampilKeranjang();
