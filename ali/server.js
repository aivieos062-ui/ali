// خادم ويب بسيط لتجربة النظام محلياً
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
    // تحديد الملف المطلوب
    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './index.html';
    }

    // جلب امتداد الملف
    const extname = path.extname(filePath);
    let contentType = 'text/html';

    // تحديد نوع المحتوى
    switch (extname) {
        case '.js':
            contentType = 'text/javascript';
            break;
        case '.css':
            contentType = 'text/css';
            break;
        case '.json':
            contentType = 'application/json';
            break;
        case '.png':
            contentType = 'image/png';
            break;
        case '.jpg':
            contentType = 'image/jpg';
            break;
        case '.svg':
            contentType = 'image/svg+xml';
            break;
    }

    // قراءة الملف
    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                // ملف غير موجود
                fs.readFile('./404.html', (error, content) => {
                    res.writeHead(404, { 'Content-Type': 'text/html' });
                    res.end(content, 'utf-8');
                });
            } else {
                // خطأ في الخادم
                res.writeHead(500);
                res.end('خطأ في الخادم: ' + error.code);
            }
        } else {
            // نجاح
            res.writeHead(200, { 
                'Content-Type': contentType,
                'Access-Control-Allow-Origin': '*'
            });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`✅ الخادم يعمل على http://localhost:${PORT}`);
    console.log(`📱 افتح هذا الرابط في متصفحك`);
    console.log(`💻 يعمل على جميع الأجهزة`);
});