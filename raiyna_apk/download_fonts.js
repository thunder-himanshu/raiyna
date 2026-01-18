const fs = require('fs');
const https = require('https');
const path = require('path');

const fonts = [
  // Playfair Display (Serif - Headings)
  {
    url: 'https://github.com/google/fonts/raw/main/ofl/playfairdisplay/PlayfairDisplay-Regular.ttf',
    filename: 'PlayfairDisplay-Regular.ttf'
  },
  {
    url: 'https://github.com/google/fonts/raw/main/ofl/playfairdisplay/PlayfairDisplay-Bold.ttf',
    filename: 'PlayfairDisplay-Bold.ttf'
  },
  // Lato (Sans-Serif - Body)
  {
    url: 'https://github.com/google/fonts/raw/main/ofl/lato/Lato-Regular.ttf',
    filename: 'Lato-Regular.ttf'
  },
  {
    url: 'https://github.com/google/fonts/raw/main/ofl/lato/Lato-Bold.ttf',
    filename: 'Lato-Bold.ttf'
  }
];

const downloadFont = (url, filename) => {
  const destDir = path.join(__dirname, 'src', 'assets', 'fonts');
  
  if (!fs.existsSync(destDir)){
      fs.mkdirSync(destDir, { recursive: true });
  }

  const file = fs.createWriteStream(path.join(destDir, filename));
  https.get(url, function(response) {
    response.pipe(file);
    file.on('finish', function() {
      file.close(() => console.log(`Downloaded: ${filename}`));
    });
  }).on('error', function(err) {
    fs.unlink(filename);
    console.error(`Error downloading ${filename}: ${err.message}`);
  });
};

fonts.forEach(font => downloadFont(font.url, font.filename));
