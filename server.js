const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { orderedProjects, projectHeading } = require('./projects');

const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript',
  '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml', '.pdf':'application/pdf'
};
const searchFiles = new Map([
  ['/robots.txt','text/plain; charset=utf-8'],
  ['/sitemap.xml','application/xml; charset=utf-8']
]);

// Send useful project links even before the animated previews have loaded.
const headings = orderedProjects.map(({p,i},position) => projectHeading(p,i,position)).join('\n');
const homepage = fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
  .replace('<!-- project links -->', () => headings)
  .replace(/id="count">\d+/, 'id="count">'+String(orderedProjects.length).padStart(2,'0'));

http.createServer((req,res) => {
  let url;
  try {
    url = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  } catch {
    res.writeHead(400);
    return res.end();
  }
  if (url === '/' || url === '/index.html') {
    res.writeHead(200,{'Content-Type': types['.html']});
    return res.end(homepage);
  }
  const file = path.resolve(__dirname,'.'+url);
  const type = searchFiles.get(url) || types[path.extname(file)];
  if (!file.startsWith(__dirname+path.sep) || !type) {
    res.writeHead(404);
    return res.end('Not found');
  }
  fs.readFile(file,(err,data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200,{'Content-Type':type});
    res.end(data);
  });
}).listen(process.env.PORT||3000,'0.0.0.0');
