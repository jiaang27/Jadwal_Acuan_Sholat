// Konfigurasi jadwal acuan WIB - Lubuklinggau
const jadwalAcuan = {
    subuh: '04:54',
    zuhur: '12:14',
    ashar: '15:24',
    maghrib: '18:17',
    isya: '19:25'
};

// Keterangan berdasarkan persentase
const keterangan = [
    { range: [0, 60], text: 'Perlu Ditingkatkan', color: '#ff6b6b' },
    { range: [60, 80], text: 'Cukup', color: '#ffa726' },
    { range: [80, 100], text: 'Sangat Baik', color: '#4caf50' }
];

let userData = {};

// Fungsi konversi waktu ke menit
function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

// Fungsi evaluasi ketepatan
function evaluasiKetepatan(userTime, acuanTime) {
    const userMin = timeToMinutes(userTime);
    const acuanMin = timeToMinutes(acuanTime);
    const selisih = userMin - acuanMin;
    
    if (selisih <= 10 && selisih >= -10) return 'tepat';
    if (selisih <= 30) return 'terlambat';
    return 'sangatTerlambat';
}

// Fungsi navigasi halaman
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Form identitas
    document.getElementById('identitasForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        userData.nama = document.getElementById('nama').value;
        userData.nim = document.getElementById('nim').value;
        userData.jenisKelamin = document.getElementById('jenisKelamin').value;
        
        if (!userData.nama || !userData.nim || !userData.jenisKelamin) {
            alert('Mohon lengkapi semua data!');
            return;
        }
        
        showPage('page2');
    });
    
    // Form survei
    document.getElementById('surveiForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const waktuSalat = ['subuh', 'zuhur', 'ashar', 'maghrib', 'isya'];
        let allFilled = true;
        
        waktuSalat.forEach(salat => {
            const value = document.getElementById(salat).value;
            if (!value) {
                allFilled = false;
                return;
            }
            userData[salat] = value;
        });
        
        if (!allFilled) {
            alert('Mohon isi semua waktu salat!');
            return;
        }
        
        // Hitung hasil
        const hasil = {
            tepat: 0,
            terlambat: 0,
            sangatTerlambat: 0
        };
        
        waktuSalat.forEach(salat => {
            const kategori = evaluasiKetepatan(userData[salat], jadwalAcuan[salat]);
            hasil[kategori]++;
        });
        
        userData.hasil = hasil;
        userData.persentase = Math.round((hasil.tepat / 5) * 100);
        
        tampilkanHasil();
        showPage('page3');
    });
    
    // Tombol ulangi
    document.getElementById('ulangiBtn').addEventListener('click', function() {
        document.getElementById('identitasForm').reset();
        document.getElementById('surveiForm').reset();
        userData = {};
        showPage('page1');
    });
    
    // Validasi real-time
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.required && !this.value) {
                this.style.borderColor = '#ff6b6b';
            } else {
                this.style.borderColor = '#e1e5e9';
            }
        });
    });
});

function tampilkanHasil() {
    const hasil = userData.hasil;
    const persentase = userData.persentase;
    
    document.getElementById('hasilTitle').textContent = `Hasil Survei ${userData.nama}`;
    document.getElementById('persentase').textContent = `${persentase}%`;
    
    // Tentukan keterangan
    let keteranganText = '';
    let keteranganColor = '#666';
    for (let ket of keterangan) {
        if (persentase >= ket.range[0] && persentase < ket.range[1]) {
            keteranganText = ket.text;
            keteranganColor = ket.color;
            break;
        }
    }
    if (persentase >= 100) {
        keteranganText = 'Sangat Baik';
        keteranganColor = '#4caf50';
    }
    
    document.getElementById('keterangan').textContent = keteranganText;
    document.getElementById('keterangan').style.background = keteranganColor;
    
    // Update stats
    document.getElementById('tepat').textContent = hasil.tepat;
    document.getElementById('terlambat').textContent = hasil.terlambat;
    document.getElementById('sangatTerlambat').textContent = hasil.sangatTerlambat;
    
    // Gambar pie chart
    gambarPieChart(hasil.tepat, hasil.terlambat, hasil.sangatTerlambat);
}

function gambarPieChart(tepat, terlambat, sangatTerlambat) {
    const canvas = document.getElementById('pieChart');
    const ctx = canvas.getContext('2d');
    const total = tepat + terlambat + sangatTerlambat;
    let startAngle = 0;
    
    // Warna untuk setiap kategori
    const colors = ['#4caf50', '#ffa726', '#ff6b6b'];
    const values = [tepat, terlambat, sangatTerlambat];
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    values.forEach((value, index) => {
        if (value === 0) return;
        
        const sliceAngle = (value / total) * 2 * Math.PI;
        ctx.beginPath();
        ctx.moveTo(150, 150);
        ctx.arc(150, 150, 130, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = colors[index];
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        startAngle += sliceAngle;
    });
    
    // Lingkaran tengah
    ctx.beginPath();
    ctx.arc(150, 150, 60, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.strokeStyle = '#e1e5e9';
    ctx.lineWidth = 2;
    ctx.stroke();
}
