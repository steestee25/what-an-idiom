const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const hljs = require('highlight.js');

marked.setOptions({
  breaks: true,
  highlight: function (code, lang) {
    return hljs.highlightAuto(code).value;
  }
});

const folderPath = './spikes';

const convertToHtml = (file) => {
  const inputFilePath = path.join(folderPath, file);
  const outputFilePath = path.join(folderPath, file.replace('.md', '.html'));

  fs.readFile(inputFilePath, 'utf8', (err, data) => {
    if (err) {
      console.error(`Error reading ${file}:`, err);
      return;
    }

    const htmlContent = marked.parse(data);

    const fullHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${path.basename(file, '.md')}</title>
      <!-- GitHub Markdown CSS -->
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.2.0/github-markdown.min.css">
      <!-- highlight.js CSS for code blocks -->
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.7.0/styles/default.min.css">
      <style>
        body {
          box-sizing: border-box;
          min-width: 200px;
          max-width: 980px;
          margin: 0 auto;
          padding: 45px;
        }
      </style>
    </head>
    <body class="markdown-body">
      ${htmlContent}
    </body>
    </html>
    `;

    fs.writeFile(outputFilePath, fullHtml, (err) => {
      if (err) {
        console.error(`Error writing ${outputFilePath}:`, err);
        return;
      }
      console.log(`HTML file generated: ${outputFilePath}`);
    });
  });
};

fs.readdir(folderPath, (err, files) => {
  if (err) {
    console.error('Error reading the directory:', err);
    return;
  }

  const mdFiles = files.filter(file => path.extname(file).toLowerCase() === '.md');

  mdFiles.forEach(convertToHtml);
});