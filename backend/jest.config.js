module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/test/**/*.test.js'],
  // Silencia los console.log del backend durante los tests (salida limpia).
  silent: true,
  testTimeout: 10000,
}
