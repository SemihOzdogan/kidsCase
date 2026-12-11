const fs = require('fs');
const path = require('path');

function resolveBrandSlug() {
  if (process.env.APP_BRAND) {
    return process.env.APP_BRAND;
  }
  const marker = path.join(__dirname, '.brand');
  if (fs.existsSync(marker)) {
    return fs.readFileSync(marker, 'utf8').trim() || 'kliq';
  }
  return 'kliq';
}

const brandSlug = resolveBrandSlug();

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./'],
        alias: {
          '@': './src',
          '@brand': `./brands/${brandSlug}`,
        },
        extensions: ['.ios.js', '.android.js', '.js', '.jsx', '.ts', '.tsx', '.json'],
      },
    ],
  ],
};
