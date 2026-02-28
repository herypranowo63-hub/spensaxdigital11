# Status Koneksi GitHub

**Jawabannya: BELUM OTOMATIS.**

Saya adalah AI yang bekerja di lingkungan terisolasi (sandbox). Saya **TIDAK BISA** langsung masuk ke akun GitHub Anda atau meng-upload file secara otomatis demi keamanan.

## Apa yang Harus Anda Lakukan?

Anda harus menjadi "jembatan" antara saya dan GitHub Anda.

### Langkah 1: Download Kode
1.  Lihat ke pojok kanan atas editor ini.
2.  Klik tombol **Export** atau **Download**.
3.  Pilih **Download as ZIP**.
4.  Ekstrak (unzip) file tersebut di komputer Anda.

### Langkah 2: Upload ke GitHub (Pilih salah satu cara)

**Cara A: Lewat Website GitHub (Paling Mudah)**
1.  Buka repository GitHub Anda di browser.
2.  Klik **Add file** -> **Upload files**.
3.  Drag & drop semua file yang sudah diekstrak tadi ke sana.
4.  Beri pesan commit (misal: "Fix Vercel deploy") dan klik **Commit changes**.

**Cara B: Lewat Terminal (Git Bash / VS Code)**
Jika Anda sudah biasa pakai Git:
1.  Buka folder hasil ekstrak di VS Code / Terminal.
2.  Jalankan perintah ini:
    ```bash
    git init
    git add .
    git commit -m "Update konfigurasi deployment Vercel"
    git branch -M main
    git remote add origin https://github.com/USERNAME_ANDA/NAMA_REPO.git
    git push -u origin main --force
    ```

### Langkah 3: Cek Vercel
Setelah Anda upload ke GitHub, Vercel akan **otomatis** mendeteksi perubahan dan melakukan deploy ulang (jika sudah terhubung sebelumnya).

Jika belum terhubung:
1.  Buka Dashboard Vercel.
2.  Klik **Add New Project**.
3.  Import repository GitHub Anda tadi.
