/* ═══════════════════════════════════════════════════════════════
   Kamus Pajak Digital — D3 Administrasi Pajak UNTIRTA 2026
   main.js — Navigation, Glossary Search & Interactive Logic
   Referensi: UU HPP · PP No. 20/2026 · PMK 172/2023
═══════════════════════════════════════════════════════════════ */

document.getElementById('menuBtn').onclick=()=>document.body.classList.toggle('sb-open');
function closeSB(){document.body.classList.remove('sb-open');}
document.getElementById('overlay').onclick=closeSB;

// ─── SECTION SWITCHER ─────────────────────────────────────
function show(id,el){
  document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.sb-link').forEach(l=>l.classList.remove('active'));
  const sec=document.getElementById('s-'+id);
  if(sec){sec.classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
  if(el) el.classList.add('active');
  if(window.innerWidth<900) closeSB();
}

// ─── QUICK SEARCH (nav) ───────────────────────────────────
function quickSearch(v){
  if(!v.trim()) return;
  // navigate to glossary and filter
  show('glosarium', document.querySelector('.sb-link:last-of-type'));
  document.getElementById('gsearch').value=v;
  filterGlosarium(v);
}

// ─── GLOSSARY DATA ────────────────────────────────────────
const gData=[
  {term:'Advance Pricing Agreement',abbr:'APA',def:'Semacam "kesepakatan harga" antara perusahaan dan kantor pajak untuk menentukan cara menghitung harga jual barang/jasa antar perusahaan satu grup sebelum transaksi terjadi, supaya tidak ada sengketa pajak di kemudian hari.',ref:'PMK No. 172 Tahun 2023'},
  {term:'AEoI Pertukaran Informasi Otomatis',abbr:'AEoI',def:'Sistem di mana negara-negara saling berbagi data rekening bank dan keuangan warganya secara otomatis setiap tahun. Tujuannya agar orang yang menyimpan uang di luar negeri untuk kabur dari pajak bisa terdeteksi.',ref:'PMK No. 70/PMK.03/2017'},
  {term:'Akuntansi Fiskal',abbr:'',def:'Cara mencatat keuangan perusahaan yang mengikuti aturan pajak, bukan aturan akuntansi biasa. Hasilnya dipakai untuk menghitung berapa pajak yang harus dibayar ke negara.',ref:'UU No. 36 Tahun 2008'},
  {term:'Amortisasi Fiskal',abbr:'',def:'Pengurangan nilai aset tidak berwujud (seperti hak paten atau merek dagang) secara bertahap sesuai aturan pajak. Mirip seperti penyusutan, tapi untuk barang yang tidak bisa dipegang.',ref:'Pasal 11A UU PPh'},
  {term:'Angka Pengenal Importir',abbr:'API',def:'Semacam "izin resmi" yang harus dimiliki perusahaan kalau mau mengimpor barang dari luar negeri. Perusahaan yang punya API dikenai pajak impor lebih rendah (2,5%) daripada yang tidak punya API (7,5%).',ref:'PMK No. 34/PMK.010/2017'},
  {term:'Angsuran PPh Pasal 25',abbr:'',def:'Cicilan pajak penghasilan yang dibayar setiap bulan selama satu tahun. Tujuannya agar pajak tidak terasa berat kalau dibayar sekaligus di akhir tahun. Seperti nyicil utang, tapi ke negara.',ref:'Pasal 25 UU PPh'},
  {term:'Arm Length Principle',abbr:'ALP',def:'Aturan yang menyatakan bahwa harga jual antara perusahaan yang masih satu grup harus sama wajarnya dengan harga jual antara dua perusahaan yang tidak ada hubungannya sama sekali. Supaya pajak tidak bisa dikecilkan dengan cara rekayasa harga.',ref:'PMK No. 172 Tahun 2023'},
  {term:'Base Erosion and Profit Shifting',abbr:'BEPS',def:'Istilah untuk strategi perusahaan besar multinasional yang memindahkan keuntungannya ke negara yang pajaknya rendah atau nol, sehingga negara tempat mereka sebenarnya beroperasi kehilangan penerimaan pajak.',ref:'OECD BEPS Action Plans 2015'},
  {term:'Bea Masuk',abbr:'BM',def:'Biaya yang harus dibayar ketika memasukkan barang dari luar negeri ke Indonesia. Dipungut di pelabuhan/bandara oleh petugas Bea Cukai (DJBC). Besarnya tergantung jenis barangnya.',ref:'UU No. 17 Tahun 2006'},
  {term:'Bea Meterai',abbr:'',def:'Pajak atas dokumen penting seperti surat perjanjian, kuitansi besar, atau akta notaris. Tarifnya sekarang satu harga saja: Rp 10.000 untuk semua jenis dokumen, termasuk dokumen digital (e-Meterai).',ref:'UU No. 10 Tahun 2020'},
  {term:'Beneficial Owner',abbr:'',def:'Orang yang benar-benar menerima keuntungan dari suatu transaksi keuangan, bukan sekadar nama yang tercantum di dokumen. Penting untuk mencegah penyalahgunaan perjanjian pajak antarnegara.',ref:'OECD Model Tax Convention'},
  {term:'BEPS Pillar 2 Global Minimum Tax',abbr:'GMT',def:'Aturan internasional yang menetapkan bahwa perusahaan besar multinasional harus membayar pajak minimal 15% di mana pun mereka beroperasi. Kalau sebuah negara tidak mengenakan cukup pajak, negara lain berhak memungut kekurangannya.',ref:'OECD/G20 Inclusive Framework 2021'},
  {term:'BKP Barang Kena Pajak',abbr:'BKP',def:'Barang yang dikenai PPN (Pajak Pertambahan Nilai). Hampir semua barang yang diperjualbelikan termasuk BKP, kecuali beberapa jenis seperti bahan pokok (beras, sayur, telur) yang dikecualikan.',ref:'Pasal 4A UU PPN'},
  {term:'BPHTB',abbr:'BPHTB',def:'Pajak yang harus dibayar saat seseorang mendapatkan hak atas tanah atau bangunan, misalnya saat beli rumah, dapat warisan tanah, atau dapat hibah properti. Tarifnya 5% dari harga perolehan setelah dikurangi batas tidak kena pajak.',ref:'UU HKPD No. 1 Tahun 2022'},
  {term:'Bukti Pemotongan',abbr:'Bupot',def:'Surat resmi yang diberikan oleh pihak yang memotong pajak kepada penerima penghasilan, sebagai bukti bahwa pajak sudah dipotong. Surat ini penting karena bisa dipakai untuk mengurangi pajak yang harus dibayar di akhir tahun.',ref:'PER-2/PJ/2024'},
  {term:'CFC Controlled Foreign Corporation',abbr:'CFC',def:'Aturan yang berlaku saat seseorang di Indonesia memiliki perusahaan di luar negeri yang keuntungannya sengaja tidak dibagikan supaya tidak kena pajak. Negara berhak menganggap keuntungan itu sudah diterima dan langsung mengenakan pajak.',ref:'PMK No. 107/PMK.03/2017'},
  {term:'Coretax DJP',abbr:'Coretax',def:'Sistem digital terbaru kantor pajak Indonesia (DJP) yang mengumpulkan semua layanan pajak dalam satu aplikasi. Lewat Coretax, wajib pajak bisa lapor pajak, bayar pajak, lihat riwayat, dan mengurus berbagai keperluan perpajakan tanpa harus datang ke kantor.',ref:'PSIAP DJP 2024-2025'},
  {term:'Country by Country Report',abbr:'CbCR',def:'Laporan yang wajib dibuat oleh perusahaan multinasional besar yang merinci berapa keuntungan, karyawan, dan pajak yang dibayarnya di setiap negara tempat mereka beroperasi. Dipakai kantor pajak untuk mengawasi apakah mereka curang atau tidak.',ref:'PMK No. 172 Tahun 2023'},
  {term:'Deductible Expense',abbr:'',def:'Biaya-biaya yang boleh dikurangkan dari penghasilan sebelum dihitung pajaknya. Contohnya: gaji karyawan, biaya sewa kantor, biaya perjalanan dinas. Biaya yang bisa dikurangi ini akan memperkecil pajak yang harus dibayar.',ref:'Pasal 6 UU PPh'},
  {term:'Deferred Tax Asset Liability',abbr:'DTA/DTL',def:'Pajak yang belum saatnya dibayar atau sudah terlanjur dicatat lebih awal, karena ada perbedaan antara cara pencatatan akuntansi dan aturan pajak. DTA artinya ada hemat pajak di masa depan; DTL artinya ada pajak tambahan yang harus dibayar nanti.',ref:'PSAK 46'},
  {term:'DPP Dasar Pengenaan Pajak',abbr:'DPP',def:'Angka yang dijadikan patokan untuk menghitung berapa pajak yang harus dibayar. Misalnya, DPP untuk PPN adalah harga jual barang/jasa. Dari angka itulah tarif pajak dikalikan.',ref:'Berbagai UU Perpajakan'},
  {term:'e-Faktur',abbr:'',def:'Faktur pajak (bukti pemungutan PPN) yang dibuat secara digital melalui sistem online DJP. Wajib digunakan oleh pengusaha yang sudah dikukuhkan sebagai PKP. Faktur yang tidak dibuat secara digital tidak bisa dipakai sebagai pengurang pajak.',ref:'PER-03/PJ/2022'},
  {term:'e-Meterai',abbr:'',def:'Bea Meterai versi digital yang ditempel pada dokumen elektronik. Nilainya sama, Rp 10.000, dan memiliki kode unik yang bisa dicek kebenarannya secara online. Berlaku sejak tahun 2021.',ref:'UU No. 10 Tahun 2020'},
  {term:'Exchange of Information',abbr:'EOI',def:'Kerja sama antarnegara untuk saling berbagi informasi keuangan wajib pajaknya. Gunanya agar orang yang menyembunyikan uang di luar negeri bisa terdeteksi dan dikenai pajak yang seharusnya.',ref:'PMK No. 70/PMK.03/2017'},
  {term:'Faktur Pajak',abbr:'FP',def:'Bukti resmi bahwa PPN sudah dipungut saat terjadi transaksi jual beli barang atau jasa kena pajak. Seperti kuitansi, tapi khusus untuk pajak. Faktur pajak yang sah bisa dipakai pembeli untuk mengurangi PPN yang mereka bayar.',ref:'Pasal 13 UU PPN'},
  {term:'Foreign Tax Credit',abbr:'FTC',def:'Keringanan pajak untuk orang atau perusahaan Indonesia yang sudah membayar pajak di luar negeri atas penghasilan dari sana. Pajak yang sudah dibayar di LN bisa dikurangkan dari pajak yang harus dibayar di Indonesia, jadi tidak bayar dua kali.',ref:'Pasal 24 UU PPh'},
  {term:'GAAR General Anti Avoidance Rule',abbr:'GAAR',def:'Aturan umum yang memberi wewenang kantor pajak untuk membatalkan atau mengabaikan transaksi-transaksi yang dibuat-buat hanya untuk menghindari pajak, meskipun secara hukum formal tidak melanggar aturan.',ref:'Pasal 18 UU PPh'},
  {term:'Hubungan Istimewa',abbr:'',def:'Kondisi di mana dua pihak yang bertransaksi saling berkaitan, misalnya perusahaan induk dengan anak perusahaannya. Transaksi antara pihak yang punya hubungan istimewa harus dilakukan dengan harga yang wajar supaya tidak terjadi manipulasi pajak.',ref:'Pasal 18 ayat 4 UU PPh'},
  {term:'JKP Jasa Kena Pajak',abbr:'JKP',def:'Jasa yang dikenai PPN saat diberikan kepada pelanggan. Hampir semua jasa termasuk JKP, kecuali beberapa jenis seperti jasa dokter, jasa sekolah, dan jasa perbankan yang dikecualikan dari PPN.',ref:'Pasal 4A UU PPN'},
  {term:'Koreksi Fiskal',abbr:'',def:'Penyesuaian yang dilakukan perusahaan untuk mengubah laporan keuangan komersial menjadi laporan yang sesuai aturan pajak. Ada koreksi yang menambah laba (positif) dan ada yang mengurangi laba (negatif) sebelum dihitung pajaknya.',ref:'UU No. 36 Tahun 2008'},
  {term:'Kredit Pajak',abbr:'',def:'Jumlah pajak yang sudah dibayar atau dipotong pihak lain, yang boleh dikurangkan dari total pajak yang harus dibayar di akhir tahun. Contohnya: PPh 21 yang dipotong kantor tiap bulan bisa jadi kredit pajak saat lapor SPT.',ref:'Berbagai Pasal UU PPh'},
  {term:'Natura dan Kenikmatan',abbr:'',def:'Pemberian dari perusahaan kepada karyawan dalam bentuk barang atau fasilitas, bukan uang. Contohnya: kendaraan dinas, mess karyawan, makanan gratis. Sejak UU HPP, natura tertentu boleh menjadi pengurang penghasilan perusahaan.',ref:'UU No. 7 Tahun 2021 (UU HPP)'},
  {term:'NJOP Nilai Jual Objek Pajak',abbr:'NJOP',def:'Harga rata-rata tanah atau bangunan yang ditetapkan pemerintah sebagai patokan untuk menghitung PBB. Nilainya ditetapkan berdasarkan harga pasar di wilayah tersebut dan ditinjau secara berkala.',ref:'UU HKPD'},
  {term:'NPWP Nomor Pokok Wajib Pajak',abbr:'NPWP',def:'Nomor identitas pajak yang diberikan kepada setiap orang atau badan yang punya kewajiban pajak. Sejak UU HPP, bagi orang pribadi, NIK (nomor KTP) langsung bisa digunakan sebagai NPWP.',ref:'Pasal 2 UU KUP'},
  {term:'Objek Pajak',abbr:'',def:'Segala sesuatu yang menjadi dasar pengenaan pajak. Contohnya: penghasilan adalah objek PPh; barang dan jasa adalah objek PPN; tanah dan bangunan adalah objek PBB. Kalau sesuatu tidak termasuk objek pajak, maka tidak kena pajak.',ref:'Berbagai UU Perpajakan'},
  {term:'Pajak Berganda',abbr:'',def:'Kondisi di mana penghasilan atau harta yang sama dikenai pajak dua kali atau lebih. Bisa terjadi di dua negara berbeda atas penghasilan yang sama. Diatasi dengan tax treaty (P3B) antarnegara.',ref:'OECD Model Tax Convention'},
  {term:'Pajak Penghasilan',abbr:'PPh',def:'Pajak yang dikenakan atas penghasilan yang diterima atau diperoleh oleh orang pribadi atau badan dalam suatu tahun pajak. Penghasilan bisa berupa gaji, laba usaha, dividen, bunga, royalti, dan sebagainya.',ref:'UU No. 36 Tahun 2008'},
  {term:'Pajak Pertambahan Nilai',abbr:'PPN',def:'Pajak atas konsumsi barang dan jasa di dalam negeri, dipungut oleh PKP pada setiap tahap produksi dan distribusi. Tarif PPN saat ini 11% (2022-2024) dan naik menjadi 12% mulai 2025.',ref:'UU No. 8 Tahun 1983 jo. UU HPP'},
  {term:'Perencanaan Pajak',abbr:'Tax Planning',def:'Upaya legal untuk mengatur kewajiban pajak semaksimal mungkin dengan memanfaatkan fasilitas dan celah yang diizinkan undang-undang, sehingga pembayaran pajak menjadi efisien dan tidak berlebihan.',ref:'Berbagai Peraturan Pajak'},
  {term:'Permanent Establishment',abbr:'BUT',def:'Bentuk Usaha Tetap (BUT) adalah bentuk usaha yang digunakan perusahaan luar negeri untuk menjalankan kegiatan usaha di Indonesia. BUT dikenai pajak seperti WP Badan dalam negeri atas penghasilan yang bersumber dari Indonesia.',ref:'Pasal 2 ayat 5 UU PPh'},
  {term:'PKP Pengusaha Kena Pajak',abbr:'PKP',def:'Pengusaha yang telah memenuhi syarat dan dikukuhkan oleh DJP untuk memungut dan menyetorkan PPN. Pengusaha dengan omzet melebihi Rp 4,8 miliar per tahun wajib mendaftarkan diri sebagai PKP.',ref:'Pasal 3A UU PPN'},
  {term:'PTKP Penghasilan Tidak Kena Pajak',abbr:'PTKP',def:'Batas penghasilan minimum yang tidak dikenai pajak sebagai perlindungan untuk kebutuhan hidup dasar. Nilainya bergantung pada status pernikahan dan jumlah tanggungan. PTKP saat ini Rp 54 juta/tahun untuk TK/0.',ref:'Pasal 7 UU PPh'},
  {term:'Restitusi Pajak',abbr:'',def:'Pengembalian kelebihan pembayaran pajak kepada wajib pajak. Bisa terjadi karena lebih bayar, atau kegiatan ekspor yang tarif PPN-nya 0%. Wajib Pajak harus mengajukan permohonan ke DJP untuk mendapatkan restitusi.',ref:'Pasal 17 UU KUP'},
  {term:'SKP Surat Ketetapan Pajak',abbr:'SKP',def:'Surat resmi dari DJP yang menyatakan berapa pajak yang sebenarnya harus dibayar oleh wajib pajak, setelah dilakukan pemeriksaan atau penelitian. Ada empat jenis: SKPKB, SKPKBT, SKPN, dan SKPLB.',ref:'Pasal 13-15 UU KUP'},
  {term:'SPT Surat Pemberitahuan',abbr:'SPT',def:'Surat yang digunakan wajib pajak untuk melaporkan penghasilan, harta, kewajiban, dan pajak yang terutang atau lebih bayar. Ada SPT Tahunan (sekali setahun) dan SPT Masa (bulanan).',ref:'Pasal 3 UU KUP'},
  {term:'Subjek Pajak',abbr:'',def:'Pihak yang dituju undang-undang untuk dikenai pajak. Dibagi menjadi WP Dalam Negeri (seluruh penghasilan worldwide) dan WP Luar Negeri (hanya penghasilan dari Indonesia).',ref:'Pasal 2 UU PPh'},
  {term:'Tax Avoidance',abbr:'',def:'Penghindaran pajak secara legal, memanfaatkan celah atau ketentuan yang ada dalam undang-undang untuk memperkecil pajak terutang. Berbeda dari tax evasion yang ilegal.',ref:'Berbagai Regulasi Pajak'},
  {term:'Tax Evasion',abbr:'',def:'Penggelapan pajak secara ilegal, misalnya dengan memalsukan laporan keuangan, menyembunyikan penghasilan, atau menggunakan faktur fiktif. Merupakan tindak pidana perpajakan yang dapat dipidana.',ref:'Pasal 39 UU KUP'},
  {term:'TER Tarif Efektif Rata-Rata',abbr:'TER',def:'Tarif PPh 21 yang langsung dikalikan dengan penghasilan bruto bulanan untuk menyederhanakan penghitungan. Diperkenalkan melalui PER-2/PJ/2024 sebagai pengganti metode perhitungan yang lebih kompleks.',ref:'PER-2/PJ/2024'},
  {term:'Thin Capitalization',abbr:'',def:'Struktur modal perusahaan dengan porsi utang yang jauh lebih besar dari modal sendiri, biasanya untuk memaksimalkan biaya bunga yang bisa dikurangkan dari pajak. DJP membatasi biaya bunga yang dapat dikreditkan secara fiskal.',ref:'PMK No. 169/PMK.010/2015'},
  {term:'Transfer Pricing',abbr:'TP',def:'Penetapan harga dalam transaksi antara perusahaan dalam satu grup yang sama. Kalau dilakukan secara wajar tidak masalah, tapi kalau harganya direkayasa untuk menggeser keuntungan ke negara yang pajaknya lebih rendah, itu melanggar aturan pajak.',ref:'PMK No. 172 Tahun 2023'},
  {term:'UU HPP Harmonisasi Peraturan Perpajakan',abbr:'UU HPP',def:'Undang-undang besar yang diterbitkan tahun 2021 untuk memperbarui berbagai aturan pajak sekaligus. Perubahannya antara lain: tarif pajak orang kaya dinaikkan jadi 35%, tarif PPN naik dari 10% ke 11%, dan NIK bisa langsung dijadikan NPWP.',ref:'UU No. 7 Tahun 2021'},
  {term:'Wajib Pajak',abbr:'WP',def:'Setiap orang atau perusahaan yang menurut hukum harus membayar, memotong, atau memungut pajak. Singkatnya, siapa saja yang punya penghasilan atau kegiatan ekonomi tertentu di Indonesia memiliki kewajiban perpajakan.',ref:'Pasal 1 angka 2 UU KUP'},
  {term:'Withholding Tax',abbr:'',def:'Sistem di mana pajak langsung dipotong oleh pihak yang membayar, sebelum uangnya diterima oleh penerima. Contoh paling umum: perusahaan memotong PPh dari gaji karyawan setiap bulan, lalu menyetorkannya ke negara.',ref:'Berbagai Pasal UU PPh'},
  {term:'Worldwide Income Principle',abbr:'',def:'Prinsip bahwa orang Indonesia (sebagai wajib pajak dalam negeri) harus membayar pajak atas SEMUA penghasilannya, termasuk penghasilan dari luar negeri. Jadi, kalau kamu kerja di luar negeri dan tetap tinggal di Indonesia, penghasilan itu tetap kena pajak di sini.',ref:'Pasal 4 jo. Pasal 2 UU PPh'},
  {term:'Zona Ekonomi Khusus',abbr:'KEK',def:'Kawasan tertentu yang ditetapkan pemerintah dengan berbagai keistimewaan pajak untuk menarik investor. Perusahaan yang beroperasi di KEK bisa mendapat bebas pajak beberapa tahun, tidak kena bea masuk untuk mesin dan bahan baku, dan keringanan lainnya.',ref:'UU No. 39 Tahun 2009 / PP KEK'}
];

// ─── BUILD GLOSSARY ───────────────────────────────────────
function buildGlossary(data){
  const container=document.getElementById('g-container');
  const alphaBar=document.getElementById('g-alpha');
  if(!container||!alphaBar) return;
  container.innerHTML=''; alphaBar.innerHTML='';
  const groups={};
  data.forEach(item=>{
    const l=item.term[0].toUpperCase();
    if(!groups[l]) groups[l]=[];
    groups[l].push(item);
  });
  const letters=Object.keys(groups).sort();
  letters.forEach(letter=>{
    const btn=document.createElement('button');
    btn.className='abtn'; btn.textContent=letter;
    btn.onclick=()=>{
      document.querySelectorAll('.abtn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const el=document.getElementById('grp-'+letter);
      if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
    };
    alphaBar.appendChild(btn);
  });
  letters.forEach(letter=>{
    const g=document.createElement('div');
    g.className='g-group'; g.id='grp-'+letter;
    const h=document.createElement('div');
    h.className='g-letter';
    h.innerHTML=letter+'<span>'+groups[letter].length+' istilah</span>';
    g.appendChild(h);
    groups[letter].forEach(item=>{
      const e=document.createElement('div');
      e.className='g-entry';
      e.setAttribute('data-q',(item.term+' '+(item.abbr||'')+' '+item.def).toLowerCase());
      e.innerHTML='<div class="g-term">'+item.term+(item.abbr?'<span class="g-abbr">'+item.abbr+'</span>':'')+'</div>'
        +'<div class="g-def">'+item.def+'</div>'
        +(item.ref?'<div class="g-ref">Ref: '+item.ref+'</div>':'');
      g.appendChild(e);
    });
    container.appendChild(g);
  });
}

function filterGlosarium(q){
  const s=q.toLowerCase().trim();
  let any=false;
  document.querySelectorAll('.g-entry').forEach(e=>{
    const m=!s||e.dataset.q.includes(s);
    e.style.display=m?'':'none';
    if(m) any=true;
  });
  document.querySelectorAll('.g-group').forEach(g=>{
    const vis=Array.from(g.querySelectorAll('.g-entry')).some(e=>e.style.display!=='none');
    g.style.display=vis?'':'none';
  });
  document.getElementById('g-noresult').style.display=any?'none':'block';
  document.getElementById('g-alpha').style.display=s?'none':'';
}

buildGlossary(gData);

// ─── SYNC QUICK SEARCH WITH GLOSSARY SEARCH ───────────────
document.getElementById('qsearch').addEventListener('input',function(){
  const v=this.value.trim();
  if(!v) return;
  // go to glosarium section
  const gLink = document.querySelector('.sb-link:last-of-type');
  document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.sb-link').forEach(l=>l.classList.remove('active'));
  document.getElementById('s-glosarium').classList.add('active');
  if(gLink) gLink.classList.add('active');
  document.getElementById('gsearch').value=v;
  filterGlosarium(v);
  window.scrollTo({top:0,behavior:'smooth'});
});