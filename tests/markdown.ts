/** То же, что markdown-transformer.js для Metro: файл Markdown становится модулем со строкой. */
export default {
  process: (text: string) => ({
    code: `module.exports = { __esModule: true, default: ${JSON.stringify(text)} };`,
  }),
};
