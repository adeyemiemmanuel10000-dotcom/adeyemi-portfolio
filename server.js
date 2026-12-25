const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { projectHeading } = require('./projects');
const admin = require('./admin-core');
const analytics = require('./analytics');

const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.webp':'image/webp',
  '.png':'image/png', '.svg':'image/svg+xml', '.pdf':'application/pdf'
};
const searchFiles = new Map([
  ['/robots.txt','text/plain; charset=utf-8'],
  ['/sitemap.xml','application/xml; charset=utf-8']
]);

// Preserve server-rendered search links and use the same content for the animated cards.
const pageTemplate=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const aboutTemplate=fs.readFileSync(path.join(__dirname,'about.html'),'utf8');
const projectTemplate=fs.readFileSync(path.join(__dirname,'projects.js'),'utf8');
const publicFiles=new Set(['style.css','app.js','projects.js','about.css','about.js','favicon.svg','splash.js','avatar-motion.css','profile-motion.css','profile-motion.js','booking.js','enquiry.js','enquiry.css','analytics-client.js','bincom-gallery.js','bincom-gallery.css','bincom-brand.html','bincom-brand.js','bincom-brand.css']);
function ordered(projects){return projects.map((p,i)=>({p,i,order:p.displayOrder??i+1})).filter(({p})=>!p.hidden).sort((a,b)=>a.order-b.order)}
function homepage(){
  const list=ordered(admin.liveProjects());
  const headings=list.map(({p,i},position)=>projectHeading(p,i,position)).join('\n');
  return prepare(Buffer.from(admin.renderHTML(pageTemplate).replace('<!-- project links -->',()=>headings).replace(/id="count">\d+/,'id="count">'+String(list.length).padStart(2,'0'))),types['.html']);
}
function projectScript(){
  const start=projectTemplate.indexOf('\n];');
  const json=JSON.stringify(admin.liveProjects()).replace(/</g,'\\u003c');
  return prepare(Buffer.from('const projects = '+json+';'+projectTemplate.slice(start+3)),types['.js']);
}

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

http.createServer(async (req,res) => {
  let parsed,url;
  try {
    parsed=new URL(req.url,'http://localhost');
    url=decodeURIComponent(parsed.pathname);
  } catch {
    res.writeHead(400);
    return res.end();
  }
  if(url==='/api/visitor-event')return analytics.handle(req,res,admin.isAuthenticated(req));
  if(await admin.handle(req,res,url))return;
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  // Serve a single canonical homepage, retaining any query parameters.
  if (url === '/index.html') {
    res.writeHead(301,{'Location':'/'+parsed.search,'Cache-Control':'public, max-age=3600'});
    return res.end();
  }
  if (url === '/') return send(req,res,homepage());
  if(url==='/about.html')return send(req,res,prepare(Buffer.from(admin.renderHTML(aboutTemplate)),types['.html']));
  if(url==='/projects.js')return send(req,res,projectScript());
  const file=path.resolve(__dirname,'.'+url);
  const type=searchFiles.get(url) || types[path.extname(file)];
  if (!file.startsWith(__dirname+path.sep) || !type || !(url.startsWith('/assets/') && file.startsWith(path.join(__dirname,'assets')+path.sep) || publicFiles.has(url.slice(1)) || searchFiles.has(url))) {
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
}).listen(process.env.PORT||3000,'0.0.0.0',()=>admin.startSync());
