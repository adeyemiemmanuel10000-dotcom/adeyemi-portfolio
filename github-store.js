'use strict';
// Persist only published public portfolio content and media to the existing repository.
// Credentials never enter the Git tree, browser responses, source, or logs.
const REPOSITORY='adeyemiemmanuel10000-dotcom/adeyemi-portfolio';
const BRANCH='main';
const CONTENT_FILE='portfolio-content.json';
const MEDIA_DIR='portfolio-media';
const MAX_MEDIA_BYTES=150*1024*1024;
const RAW_BASE='https://raw.githubusercontent.com/'+REPOSITORY+'/'+BRANCH+'/';
async function readPublicFile(file,{max=6*1024*1024,fetcher=globalThis.fetch,base=RAW_BASE,missingOk=false}={}){
  if(file!==CONTENT_FILE&&!/^portfolio-media\/[a-f0-9]{32}\.(?:jpg|png|webp)$/.test(file))throw Error('Invalid public content path.');
  const response=await fetcher(base+file+'?v='+Math.floor(Date.now()/60000),{headers:{'Cache-Control':'no-cache','User-Agent':'adeyemi-portfolio'},signal:AbortSignal.timeout(12000),redirect:'error'});
  if(response.status===404&&missingOk)return null;
  if(!response.ok)throw Error('GitHub public content could not be read.');
  if(Number(response.headers.get('content-length'))>max)throw Error('Public content exceeds the allowed size.');
  const chunks=[];let size=0;
  for await(const part of response.body){size+=part.length;if(size>max)throw Error('Public content exceeds the allowed size.');chunks.push(Buffer.from(part))}
  return Buffer.concat(chunks);
}

function createGitHubStore({token,fetcher=globalThis.fetch,apiBase='https://api.github.com'}){
  if(typeof token!=='string'||!/^github_pat_[A-Za-z0-9_]{15,240}$/.test(token))throw Error('GitHub connection is not configured.');
  const prefix=apiBase+'/repos/'+REPOSITORY;
  async function request(route,method='GET',body,{allowMissing=false,account=false}={}){
    let response;
    try{
      response=await fetcher((account?apiBase:prefix)+route,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'adeyemi-portfolio-admin',...(body!==undefined?{'Content-Type':'application/json'}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(25000),redirect:'error'});
    }catch{throw Error('GitHub connection interrupted. Check the connection and try again.')}
    if(response.status===404&&allowMissing)return null;
    if(!response.ok){
      if(response.status===401||response.status===403||response.status===404)throw Error('GitHub access is unavailable. Check the repository-only token and Contents read/write permission.');
      if(response.status===409||response.status===422)throw Error('The repository changed while publishing. Reload after Railway redeploys and try again.');
      if(response.status===429)throw Error('GitHub is rate limiting requests. Please try again later.');
      throw Error('GitHub could not save the update ('+response.status+'). Try again.');
    }
    try{return await response.json()}catch{throw Error('GitHub returned an unexpected response.')}
  }
  async function head(){
    const obj=await request('/git/ref/heads/'+BRANCH);
    if(!/^[a-f0-9]{40}$/.test(obj.object?.sha))throw Error('Could not verify the repository branch.');
    return obj.object.sha;
  }
  async function verifyOwner(){
    const user=await request('/user','GET',undefined,{account:true});
    if(user.id!==294165078||String(user.login).toLowerCase()!=='adeyemiemmanuel10000-dotcom')throw Error('Use an access token from the portfolio owner’s GitHub account.');
    await head();
    return true;
  }
  async function remoteState(sha){
    const value=await request('/contents/'+CONTENT_FILE+'?ref='+sha,'GET',undefined,{allowMissing:true});
    if(!value)return null;
    if(value.encoding!=='base64'||typeof value.content!=='string')throw Error('Could not read the latest saved portfolio.');
    let parsed;try{parsed=JSON.parse(Buffer.from(value.content,'base64').toString('utf8'))}catch{throw Error('Saved portfolio data is invalid.')}
    if(!Number.isSafeInteger(parsed.version)||parsed.version<1)throw Error('Saved portfolio version is invalid.');
    return parsed;
  }
  async function blob(contents){
    const obj=await request('/git/blobs','POST',{encoding:'base64',content:contents.toString('base64')});
    if(!/^[a-f0-9]{40}$/.test(obj.sha))throw Error('Failed to verify uploaded GitHub file.');
    return obj.sha;
  }
  async function publish({next,expectedVersion,media}){
    const base=await head();
    const latest=await remoteState(base);
    if((latest?.version??0)!==expectedVersion)throw Error('A newer portfolio version exists. Wait for the website to redeploy, then sign in again before editing.');
    const parent=await request('/git/commits/'+base);
    if(!/^[a-f0-9]{40}$/.test(parent.tree?.sha))throw Error('Could not verify the current repository tree.');
    const files=[{path:CONTENT_FILE,mode:'100644',type:'blob',sha:await blob(Buffer.from(JSON.stringify(next,null,2)+'\n'))}];
    let mediaBytes=0;
    for(const entry of media){
      if(!/^[a-f0-9]{32}\.(webp|png|jpg)$/.test(entry.name)||!Buffer.isBuffer(entry.bytes))throw Error('Invalid media file.');
      mediaBytes+=entry.bytes.length;
      if(mediaBytes>MAX_MEDIA_BYTES)throw Error('Media upload limit exceeded.');
      files.push({path:MEDIA_DIR+'/'+entry.name,mode:'100644',type:'blob',sha:await blob(entry.bytes)});
    }
    const tree=await request('/git/trees','POST',{base_tree:parent.tree.sha,tree:files});
    if(!/^[a-f0-9]{40}$/.test(tree.sha))throw Error('GitHub could not prepare the update.');
    const commit=await request('/git/commits','POST',{message:'Publish portfolio content (version '+next.version+')',tree:tree.sha,parents:[base]});
    if(!/^[a-f0-9]{40}$/.test(commit.sha))throw Error('GitHub could not prepare the commit.');
    // Never force an update. This protects work published through the site or directly in GitHub.
    try{
      const updated=await request('/git/refs/heads/'+BRANCH,'PATCH',{sha:commit.sha,force:false});
      if(updated.object?.sha!==commit.sha)throw Error('GitHub commit was not confirmed.');
    }catch(error){
      // A transport failure can occur after GitHub accepted the update. Verify before returning an error.
      try{if(await head()===commit.sha)return commit.sha}catch{}
      throw error;
    }
    return commit.sha;
  }
  return {publish,verifyOwner};
}
module.exports={createGitHubStore,readPublicFile,CONTENT_FILE,MEDIA_DIR,MAX_MEDIA_BYTES};
