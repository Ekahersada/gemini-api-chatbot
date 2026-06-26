import 'dotenv/config';
import express, { json } from 'express';
import multer from 'multer';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const identity = readFileSync(join(__dirname, 'IDENTITY.md'), 'utf-8');
const catalog = JSON.parse(readFileSync(join(__dirname, 'CATALOG.json'), 'utf-8'));

const catalogText = catalog.map(p =>
  `[${p.id}] ${p.nama} | Kategori: ${p.kategori} | Harga: Rp${p.harga.toLocaleString('id-ID')} | Stok: ${p.stok ? 'Tersedia' : 'Habis'} | Keunggulan: ${p.keunggulan.join(', ')} | Cocok untuk: ${p.cocok_untuk}`
).join('\n');

const systemInstruction = `${identity}

---
DATA KATALOG PRODUK (gunakan HANYA data di bawah ini untuk rekomendasi):

${catalogText}
---`;


const app = express();
const upload = multer();
const ai = new GoogleGenAI({apiKey:process.env.GEMINI_API_KEY})

const GEMINI_MODEL = "gemini-2.5-flash";


app.use(cors());
app.use(express.json());
app.use(express.static(join(__dirname, './public')));


const PORT = 3000;
app.listen(PORT, ()=> console.log(`Server listen on http://localhost:${PORT}`));


app.get('/api/catalog', (req, res) => {
  res.json(catalog);
});

app.post('/api/chat', async(req,res)=>{
    const { conversation } = req.body;
    try{
        if(!Array.isArray(conversation)) throw new Error('Message must be array!');

        const contents = conversation.map(({role,text})=>({
            role,
            parts:[{ text }]
        }))

        const response = await ai.models.generateContent({
            model:GEMINI_MODEL,
            contents,
            config:{
                temperature: 0.8,
                systemInstruction
            },
        });

        res.status(200).json({ result: response.text });

    } catch (e) {
        res.status(500).json({ error: e.message });
    }
})