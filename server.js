const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const ok = (res, data) => res.json({ success: true, data });
const fail = (res, code, msg) => res.status(code).json({ success: false, error: msg });

// ==========================================
// ENDPOINT: QUOTE MAKER (Via API Eksternal)
// ==========================================
app.get('/api/quote', async (req, res) => {
    const { text, username, displayName, style, layout, watermark } = req.query;

    if (!text) return fail(res, 400, 'Parameter text wajib diisi');

    try {
        // Kita pakai API publik yang ringan, tidak butuh binary native
        // API ini mengembalikan langsung gambar PNG
        const apiUrl = `https://api.siputzx.my.id/api/canvas/quote?text=${encodeURIComponent(text)}&username=${encodeURIComponent(username || 'trove_user')}&displayName=${encodeURIComponent(displayName || username || 'Trove User')}`;
        
        // Karena API ini mengembalikan binary gambar, kita redirect saja
        // Frontend akan menerima gambar langsung
        res.redirect(apiUrl);

    } catch (error) {
        console.error('Quote Error:', error.message);
        fail(res, 500, 'Gagal membuat quote');
    }
});

// ==========================================
// ROOT: Info API
// ==========================================
app.get('/', (req, res) => {
    res.json({
        success: true,
        name: 'Quote Maker API',
        endpoints: [
            { path: '/api/quote', param: '?text=&username=&displayName=', desc: 'Generate gambar quote' }
        ]
    });
});

// 404 handler
app.use((req, res) => fail(res, 404, 'Endpoint tidak ditemukan'));

// Run (localhost)
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`✅ Quote API berjalan di http://localhost:${PORT}`);
    });
}

module.exports = app;
