const fs = require('fs');
const path = require('path');

const root = __dirname;
const template = fs.readFileSync(path.join(root, 'src', 'index.template.html'), 'utf8');
const sections = ['profile', 'threads', 'playlist', 'cd', 'navigation'];
const replacements = {};

sections.forEach(function (name) {
  replacements[name] = fs.readFileSync(path.join(root, 'pages', name + '.html'), 'utf8').trim();
});

const output = template.replace(/\{\{([a-z]+)\}\}/g, function (placeholder, name) {
  if (!Object.prototype.hasOwnProperty.call(replacements, name)) {
    throw new Error('No source file configured for placeholder: ' + placeholder);
  }
  return replacements[name];
});

if (/\{\{[a-z]+\}\}/.test(output)) {
  throw new Error('Unresolved placeholder remains in generated index.html');
}

fs.writeFileSync(path.join(root, 'index.html'), output, 'utf8');
console.log('Built index.html from pages/, styles.css, and js/.');
