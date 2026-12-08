import { mkdir, copyFile, cp, readFile, writeFile } from 'node:fs/promises';
import { products, guides } from './data.js';

const origin = process.argv[2];
await mkdir('dist', { recursive: true });
for (const file of ['index.html', 'style.css', 'app.js', 'data.js', 'razorpay.js']) await copyFile(file, 'dist/' + file);
for (const directory of ['logo', 'web']) await cp(directory, 'dist/' + directory, { recursive: true });
if (origin) {
  const paths = ['', '?page=shop', '?page=story', '?page=electro', '?page=ingredients', '?page=blog', '?page=faq', '?page=contact', '?page=offers', '?page=privacy', '?page=terms', '?page=shipping', '?page=returns',
    ...products.map(product => '?page=product&id=' + product.id), ...guides.map(guide => '?page=blog&id=' + guide.id)];
  const urls = paths.map(path => '<url><loc>' + new URL(path, origin).href.replaceAll('&', '&amp;') + '</loc></url>');
  await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n');
  await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + new URL('sitemap.xml', origin) + '\n');
  const html = await readFile('index.html', 'utf8');
  await writeFile('dist/index.html', html.replace('content="web/herbamons-gift-box-with-soap-1920.webp"', 'content="' + new URL('web/herbamons-gift-box-with-soap-1920.webp', origin) + '"'));
}
