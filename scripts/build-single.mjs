// Membuat SATU berkas HTML mandiri (dist/index.html): React, CSS, dan foto placeholder tertanam. Cocok untuk dibuka di HP.
import { build } from 'esbuild'
import fs from 'node:fs'
const r = await build({
  entryPoints: ['single/main.tsx'], bundle: true, minify: true, format: 'iife', write: false, jsx: 'automatic',
  target: ['chrome100', 'safari15'], define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error',
})
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script')
const css = fs.readFileSync('app/globals.css', 'utf8')
const photos = {}
for (const f of fs.readdirSync('public/photos').filter((n) => n.endsWith('.webp'))) photos[f.replace('.webp', '')] = 'data:image/webp;base64,' + fs.readFileSync('public/photos/' + f).toString('base64')
const music = fs.existsSync('public/music/track.m4a')
  ? '<script>window.__MUSIC__="data:audio/mp4;base64,' + fs.readFileSync('public/music/track.m4a').toString('base64') + '"</script>\n' : ''
const html = '<!DOCTYPE html>\n<html lang="id" data-mode="golden">\n<head>\n<meta charset="utf-8">\n' +
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>Untukmu</title>\n' +
  '<meta name="claude:search" content="Halaman kejutan ulang tahun berupa film pendek interaktif: foto, bunga yang mekar di layar, dan sebuah surat. Warna halaman mengikuti warna foto. Mirip situs cerita visual atau kartu ucapan digital.">\n' +
  '<meta name="robots" content="noindex">\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '<link href="https://fonts.googleapis.com/css2?family=DM+Mono&family=Hanken+Grotesk:wght@400;600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">\n' +
  '<style>' + css + '</style>\n</head>\n<body>\n<div id="root"></div>\n<script>window.__PHOTOS__=' + JSON.stringify(photos) + '</script>\n' + music + '<script>' + js + '</script>\n</body>\n</html>\n'
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', html)
console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB')
