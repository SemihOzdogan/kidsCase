module.exports = {
  preset: '@react-native/jest-preset',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@brand/(.*)$': '<rootDir>/brands/kliq/$1',
    '^@brand$': '<rootDir>/brands/kliq',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native[^/]*|@react-native[^/]*|@react-navigation|@react-native-masked-view|immer|zustand|i18next|react-i18next)/)',
  ],
};
