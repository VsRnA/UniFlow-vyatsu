import sharp from 'sharp';

const root = new URL('../public/design-system/', import.meta.url);
for (const name of ['news/seminar', 'news/library', 'account/avatar']) {
  const input = new URL(name + '.png', root);
  for (const width of name.startsWith('news/') ? [480, 960] : [192]) {
    const output = new URL(name + '-' + width + '.webp', root);
    await sharp(decodeURIComponent(input.pathname)).resize({ width, withoutEnlargement: true })
      .webp({ quality: 81 }).toFile(decodeURIComponent(output.pathname));
  }
}
