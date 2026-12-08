const express = require('express');
const cors = require('cors');
const { MiQ } = require('makeitaquote');

const app = express();
app.use(cors());
app.use(express.json());

const ok = (res, data) => res.json({ success: true, data });
const fail = (res, code, msg) => res.status(code).json({ success: false, error: msg });

app.get('/api/quote', async (req, res) => {
    const { text, username, displayName, style, layout, watermark } = req.query;

    if (!text) return fail(res, 400, 'Parameter text wajib diisi');

    try {
        const miq = new MiQ()
            .setText(text)
            .setUsername(username || 'trove_user')
            .setDisplayName(displayName || username || 'Trove User')
            // Layout: 'side' (avatar di samping) atau 'new' (avatar di atas)
            .setTheme({ layout: layout === 'new' ? 'new' : 'side' })
            // Style: 'dark', 'light', 'color' (mirip Discord)
            .setTheme({ name: style === 'light' ? 'light' : style === 'color' ? 'color' : 'dark' });

        if (watermark) miq.setWatermark(watermark);

        const pngBuffer = await miq.toBuffer('png');
        const base64Image = pngBuffer.toString('base64');
        
        ok(res, {
            image_base64: `data:image/png;base64,${base64Image}`,
            format: 'png',
            style: style || 'dark',
            layout: layout || 'side'
        });
    } catch (error) {
        console.error('Quote Error:', error);
        fail(res, 500, error.message || 'Gagal membuat quote');
    }
});

app.get('/', (req, res) => {
    res.json({
        success: true,
        name: 'Quote Maker API',
        endpoints: [{ path: '/api/quote', param: '?text=&username=&displayName=&style=dark|light|color&layout=side|new&watermark=' }]
    });
});

app.use((req, res) => fail(res, 404, 'Endpoint tidak ditemukan'));

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => console.log(`Quote API on ${PORT}`));
}
module.exports = app;
