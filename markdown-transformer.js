// Пакет @expo/metro-config вложен в expo, поэтому ищется от него.
const path = require.resolve('@expo/metro-config/babel-transformer', { paths: [require.resolve('expo/package.json')] });
const upstream = require(path);

/** Превращает файл Markdown в модуль со строкой, остальные файлы собирает как обычно. */
module.exports = {
  ...upstream,
  transform: (props) =>
    props.filename.endsWith('.md')
      ? upstream.transform({ ...props, src: `export default ${JSON.stringify(props.src)};` })
      : upstream.transform(props),
};
