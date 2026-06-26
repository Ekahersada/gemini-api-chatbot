# Gemini Flash API — AI Product Recommendation Chatbot

Aplikasi chatbot berbasis web yang menggunakan **Google Gemini 2.5 Flash** untuk membantu pengguna menemukan produk yang sesuai dari katalog. AI akan memahami kebutuhan, budget, dan preferensi pengguna, lalu memberikan rekomendasi produk yang relevan.

---

## Cara Menjalankan

### 1. Clone & Install

```bash
git clone <repo-url>
cd gemini-flash-api
npm install
```

### 2. Buat file `.env`

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

> Dapatkan API key di [Google AI Studio](https://aistudio.google.com/app/apikey)

### 3. Jalankan server

```bash
node index.js
```

Server berjalan di `http://localhost:3000`

---

## Akses di Web

Buka browser dan akses:

```
http://localhost:3000
```

Antarmuka chat akan muncul. Ketik kebutuhan produk kamu, dan AI akan memberikan rekomendasi berdasarkan data katalog.

---

## API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/catalog` | Mengambil seluruh data katalog produk |
| `POST` | `/api/chat` | Mengirim percakapan dan mendapat respons AI |

### Contoh request `/api/chat`

```json
POST /api/chat
Content-Type: application/json

{
  "conversation": [
    { "role": "user", "text": "Saya cari headset untuk meeting online" }
  ]
}
```

---

## Tech Stack

- **Node.js** + **Express** — backend server
- **Google Gemini 2.5 Flash** (`@google/genai`) — AI model
- **CORS**, **Multer**, **dotenv** — middleware pendukung
- **Vanilla JS** — frontend UI di folder `public/`
