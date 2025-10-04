const fs = require('fs');
const path = require('path');

// Função para criar um ícone PNG simples usando Canvas (se disponível) ou SVG
function createIcon(size, outputPath) {
  // SVG base para o ícone
  const svgContent = `
    <svg width="${size}" height="${size}" viewBox="0 0 192 192" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#4F46E5;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#7C3AED;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="192" height="192" rx="24" fill="url(#grad)"/>
      <rect x="48" y="48" width="96" height="96" rx="12" fill="white" opacity="0.9"/>
      <rect x="60" y="72" width="72" height="8" rx="4" fill="#4F46E5"/>
      <rect x="60" y="88" width="48" height="8" rx="4" fill="#4F46E5"/>
      <rect x="60" y="104" width="60" height="8" rx="4" fill="#4F46E5"/>
      <circle cx="120" cy="72" r="8" fill="#10B981"/>
      <rect x="116" y="68" width="8" height="8" fill="white"/>
      <rect x="118" y="66" width="4" height="12" fill="white"/>
    </svg>
  `;

  // Para este exemplo, vamos criar um arquivo SVG que pode ser convertido
  const svgPath = outputPath.replace('.png', '.svg');
  fs.writeFileSync(svgPath, svgContent);
  
  console.log(`Ícone SVG criado: ${svgPath}`);
  return svgPath;
}

// Tamanhos necessários para PWA
const iconSizes = [
  { size: 72, name: 'icon-72x72.png' },
  { size: 96, name: 'icon-96x96.png' },
  { size: 128, name: 'icon-128x128.png' },
  { size: 144, name: 'icon-144x144.png' },
  { size: 152, name: 'icon-152x152.png' },
  { size: 192, name: 'icon-192x192.png' },
  { size: 384, name: 'icon-384x384.png' },
  { size: 512, name: 'icon-512x512.png' }
];

// Criar diretório de ícones se não existir
const iconsDir = path.join(__dirname);
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Gerar todos os ícones
iconSizes.forEach(({ size, name }) => {
  const outputPath = path.join(iconsDir, name);
  createIcon(size, outputPath);
});

console.log('Todos os ícones SVG foram gerados!');
console.log('Para converter para PNG, use uma ferramenta como ImageMagick ou um conversor online.');