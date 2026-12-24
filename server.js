const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { orderedProjects, projectHeading } = require('./projects');

const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.webp':'image/webp',
  '.png':'image/png', '.svg':'image/svg+xml', '.pdf':'application/pdf'
};
const searchFiles = new Map([
  ['/robots.txt','text/plain; charset=utf-8'],
  ['/sitemap.xml','application/xml; charset=utf-8']
]);

// Send useful project links even before the animated previews have loaded.
const headings = orderedProjects.map(({p,i},position) => projectHeading(p,i,position)).join('\n');
const homepage = Buffer.from(fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
  .replace('<!-- project links -->', () => headings)
  .replace(/id="count">\d+/, 'id="count">'+String(orderedProjects.length).padStart(2,'0')));

// Revalidate cached files on repeat visits, without keeping outdated versions.
// Compress text responses for faster initial downloads on slower connections.
function acceptsGzip(req) {
  const values = String(req.headers['accept-encoding'] || '').split(',').map(value => value.trim());
  let explicit, wildcard;
  for (const value of values) {
    const [encoding, ...params] = value.split(';').map(part => part.trim());
    const qParam = params.find(part => /^q=/i.test(part));
    const q = qParam ? Number(qParam.slice(2)) : 1;
    if (encoding.toLowerCase() === 'gzip') explicit = q;
    else if (encoding === '*') wildcard = q;
  }
  return (explicit ?? wildcard ?? 0) > 0;
}
function prepare(data,type) {
  const text = /^(text\/|application\/(?:xml|javascript)|image\/svg\+xml)/i.test(type);
  return {
    data, type,
    etag: 'W/"'+crypto.createHash('sha256').update(data).digest('hex')+'"',
    compressible:text && data.length >= 512,
    gzip:null
  };
}
function send(req,res,file) {
  const headers = {
    'Content-Type':file.type,
    'Cache-Control':'public, max-age=0, must-revalidate',
    'ETag':file.etag
  };
  if (file.compressible) headers.Vary='Accept-Encoding';
  if (String(req.headers['if-none-match'] || '').split(',').some(tag => {
    const candidate=tag.trim();
    return candidate==='*' || candidate.replace(/^W\//,'')===file.etag.replace(/^W\//,'');
  })) {
    res.writeHead(304,headers);
    return res.end();
  }
  let body=file.data;
  if (file.compressible && acceptsGzip(req)) {
    file.gzip ??= zlib.gzipSync(body,{level:6});
    body=file.gzip;
    headers['Content-Encoding']='gzip';
  }
  headers['Content-Length']=body.length;
  res.writeHead(200,headers);
  return res.end(req.method==='HEAD' ? undefined : body);
}
const homeResponse=prepare(homepage,types['.html']);

http.createServer((req,res) => {
  let parsed,url;
  try {
    parsed=new URL(req.url,'http://localhost');
    url=decodeURIComponent(parsed.pathname);
  } catch {
    res.writeHead(400);
    return res.end();
  }
  // Serve a single canonical homepage, retaining any query parameters.
  if (url === '/index.html') {
    res.writeHead(301,{'Location':'/'+parsed.search,'Cache-Control':'public, max-age=3600'});
    return res.end();
  }
  if (url === '/') return send(req,res,homeResponse);
  const file=path.resolve(__dirname,'.'+url);
  const type=searchFiles.get(url) || types[path.extname(file)];
  if (!file.startsWith(__dirname+path.sep) || !type) {
    res.writeHead(404);
    return res.end('Not found');
  }
  fs.readFile(file,(err,data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    return send(req,res,prepare(data,type));
  });
}).listen(process.env.PORT||3000,'0.0.0.0');
