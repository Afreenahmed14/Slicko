// Products without sizes (bags, watches, accessories, beauty, home) show these details instead.
const NO_SIZE = /bag|luggage|watch|accessor|jewel|beauty|home/i;
const COLORS = ['black', 'white', 'brown', 'tan', 'beige', 'cream', 'grey', 'gray', 'silver', 'gold', 'rose gold', 'red', 'maroon', 'burgundy', 'pink', 'purple', 'blue', 'navy', 'green', 'olive', 'yellow', 'orange', 'multicolor', 'multicolour'];
const MATERIALS = [
  [/faux leather|vegan leather|pu leather/i, 'Faux leather'], [/leather/i, 'Leather'], [/canvas/i, 'Canvas'],
  [/nylon/i, 'Nylon'], [/polyester/i, 'Polyester'], [/cotton/i, 'Cotton'], [/denim/i, 'Denim'],
  [/stainless/i, 'Stainless steel'], [/metal|alloy/i, 'Metal'], [/gold|silver|brass/i, 'Metal'],
  [/silicone/i, 'Silicone'], [/rubber/i, 'Rubber'], [/glass/i, 'Glass'], [/wood/i, 'Wood'], [/cotton/i, 'Cotton'],
];
const cap = s => s.replace(/\b\w/g, c => c.toUpperCase());

export const hasSizes = p => !NO_SIZE.test(`${p.parentCategory || ''} ${p.category || ''}`);

export function productDetails(p) {
  const text = `${p.title || ''} ${p.description || ''}`;
  const colour = p.color || p.colors?.join(', ')
    || COLORS.find(c => new RegExp(`\\b${c}\\b`, 'i').test(text));
  const material = p.material || MATERIALS.find(([re]) => re.test(text))?.[1];
  const pack = text.match(/\b(?:set|pack) of (\d+)\b|\b(\d+)\s?(?:pcs|pieces|pack)\b/i);
  const count = p.netQuantity || (pack ? `${pack[1] || pack[2]} pieces` : '');
  // Only real values are shown: no placeholder text for missing details.
  return [
    ['Material', material],
    ['Net quantity', count],
    ['Color', colour && cap(String(colour))],
  ].filter(([, value]) => value);
}
