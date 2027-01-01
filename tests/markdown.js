/** То же, что markdown-transformer.js для Metro: файл Markdown становится модулем со строкой. */
module.exports = {
  process: (text) => ({ code: `module.exports = { __esModule: true, default: ${JSON.stringify(text)} };` }),
};
