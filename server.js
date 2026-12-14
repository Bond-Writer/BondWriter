const path = require('path');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use('/fonts', express.static(path.join(__dirname, 'fonts'), {
  maxAge: '365d',
  immutable: true,
}));

app.get('/vendor/jspdf.umd.min.js', (req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(path.join(__dirname, 'node_modules', 'jspdf', 'dist', 'jspdf.umd.min.js'));
});

app.use('/vendor', express.static(path.join(__dirname, 'vendor'), {
  maxAge: '365d',
  immutable: true,
}));

app.use(express.static(__dirname, {
  dotfiles: 'ignore',
  index: ['index.html'],
}));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`BondWriter server listening at http://${HOST}:${PORT}`);
});
