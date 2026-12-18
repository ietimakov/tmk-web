const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3000);
const quoteDir = path.join(require('os').homedir(), 'Documents', 'TMK-Quotes');
const maxFile = 10 * 1024 * 1024;

async function saveQuote(req, res) {
    const fail = code => res.writeHead(code).end();
    if (req.headers.origin !== 'http://localhost:' + PORT) return fail(403);
    if (!req.headers['content-type']?.startsWith('multipart/form-data')) return fail(400);
    try {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
            size += chunk.length;
            if (size > maxFile + 65536) return fail(413);
            chunks.push(chunk);
        }
        const data = await new Response(Buffer.concat(chunks), {
            headers: { 'Content-Type': req.headers['content-type'] }
        }).formData();
        const phone = String(data.get('phone')).replace(/\D/g, '');
        const file = data.get('quote');
        if (!/^7\d{10}$/.test(phone) || !file?.size || file.size > maxFile ||
            !/\.(pdf|docx?|xlsx?|jpe?g|png)$/i.test(file.name)) return fail(400);
        await fs.promises.mkdir(quoteDir, { recursive: true, mode: 0o700 });
        const name = Date.now() + '-' + phone + path.extname(file.name);
        await fs.promises.writeFile(path.join(quoteDir, name), Buffer.from(await file.arrayBuffer()),
            { flag: 'wx', mode: 0o600 });
        res.writeHead(201, { 'Content-Type': 'application/json' }).end('{"saved":true}');
    } catch {
        fail(500);
    }
}
const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.woff2': 'font/woff2',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/quotes') return saveQuote(req, res);
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const filePath = path.join(__dirname, pathname === '/' ? 'index.html' : pathname);
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end('<h1>404 Not Found</h1>', 'utf-8');
            } else {
                res.writeHead(500);
                res.end('Sorry, check with the site admin for error: ' + error.code + '..\n');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, 'localhost', () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
