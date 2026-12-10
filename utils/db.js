const fs = require('fs');
const path = require('path');

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2));
    return fallback;
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

const PATHS = {
  contact: path.join(__dirname, '..', 'config', 'contact.json'),
  projects: path.join(__dirname, '..', 'data', 'projects.json'),
  inquiries: path.join(__dirname, '..', 'data', 'inquiries.json')
};

module.exports = { readJson, writeJson, PATHS };
