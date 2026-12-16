// Local v1.2.0, v1.3.0 and v1.4.0 → v1.4.1 updater. Never traverses the private inbox.
import {lstatSync,readFileSync,writeFileSync,renameSync,unlinkSync,mkdirSync,mkdtempSync,realpathSync} from 'node:fs';
import {dirname,resolve,join} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {strict as assert} from 'node:assert';

const source=dirname(fileURLToPath(import.meta.url));
const digest=bytes=>bytes===null?null:createHash('sha256').update(bytes).digest('hex');
const load=(dir,name)=>{
  const file=join(dir,name);
  // Refuse links in the managed path, including dangling links.
  assert.equal(realpathSync(dirname(file)),dirname(file),'Unexpected path for '+name);
  const status=lstatSync(file,{throwIfNoEntry:false});
  if(!status)return null;
  assert.ok(status.isFile(),'Expected a regular file for '+name);
  return readFileSync(file);
};
function replace(file,contents){
  if(contents===null){unlinkSync(file);return}
  const temp=file+'.tmp-'+randomUUID();
  try{
    writeFileSync(temp,contents,{flag:'wx'});
    renameSync(temp,file);
  }finally{
    if(lstatSync(temp,{throwIfNoEntry:false}))unlinkSync(temp);
  }
}
function main(){
  const args=process.argv.slice(2);
  const mode=args[0]?.startsWith('--')?args.shift():'--install';
  assert.ok(['--install','--verify','--check','--restore'].includes(mode),'Use --verify, --check, --restore BACKUP or no flag.');
  const restore=mode==='--restore'?realpathSync(args.shift()):null;
  const target=resolve(args.shift()||(mode==='--verify'?source:'/home/yora/projects/ayurveda'));
  assert.equal(args.length,0,'Unexpected additional arguments');
  assert.equal(realpathSync(target),target,'Use the real path of the project');
  const manifest=load(source,'release.json');
  const {files,previous,version,baseline}=JSON.parse(manifest);
  assert.ok(version==='1.4.1'&&baseline==='1.4.0','Expected the AYURA 1.4.1 release.');
  for(const [name,hash] of Object.entries(files)){
    assert.ok(/^(?:dist\/|src\/|tests\/|[.a-zA-Z0-9_-]+$)/.test(name)&&!name.split('/').includes('..'));
    assert.equal(digest(load(source,name)),hash,'Release file changed or missing — '+name);
  }
  if(mode==='--verify'){
    for(const [name,hash] of Object.entries(files)){
      assert.equal(digest(load(target,name)),hash,'Mismatch — '+name);
    }
    assert.equal(digest(load(target,'release.json')),digest(manifest),'Release record differs');
    console.log('Verified '+Object.keys(files).length+' files for AYURA v'+version+'.');
    return;
  }
  assert.notEqual(target,source,'Run the updater from the separate release folder.');
  assert.equal(JSON.parse(load(target,'package.json')).name,'ayura-colombo','Expected an AYURA installation');
  const allowed=new Set([
    ".gitignore",
    "dist/assets/roots-2720.jpg",
    "dist/assets/roots.png",
    "dist/assets/abhyanga-2048.webp",
    "dist/assets/shirodhara-2048.webp",
    "dist/assets/pinda-sweda-2048.webp",
    "dist/assets/scalp-massage-2048.webp",
    "dist/assets/steamed-poultices-2048.webp",
    "dist/assets/steam-and-facial.png",
    "QUALITY.md",
    "README.md",
    "SUPPORTIVE-PROCESSES.md",
    "build.mjs",
    "dist/404.html",
    "dist/assets/ScrollTrigger.min.js",
    "dist/assets/ayura-forest.webp",
    "dist/assets/gsap.min.js",
    "dist/assets/lotus-still.svg",
    "dist/assets/lotus-turn.svg",
    "dist/assets/main.js",
    "dist/assets/styles.css",
    "dist/assets/transitions.js",
    "dist/contact/index.html",
    "dist/index.html",
    "dist/our-story/index.html",
    "dist/treatments/abhyanga-oil-massage/index.html",
    "dist/treatments/mukha-lepa-herbal-facial/index.html",
    "dist/treatments/pinda-sweda-poultice/index.html",
    "dist/treatments/shirodhara-therapy/index.html",
    "dist/treatments/swedana-herbal-steam-bath/index.html",
    "package-lock.json",
    "package.json",
    "preview.mjs",
    "release.json",
    "server.mjs",
    "src/gsap-3.15.1-browser.tgz",
    "src/sections.mjs",
    "tests/browser.cjs",
    "tests/homepage.test.mjs",
    "tests/transitions.test.mjs",
    "update.mjs"
  ]);
  assert.equal(Object.keys(previous).length,allowed.size,'Incomplete change list.');
  files['release.json']=digest(manifest);
  const changed=[];
  const originals=restore?JSON.parse(load(restore,'before.json')):null;
  if(restore){
    assert.equal(originals.version,version,'Backup from another update');
    assert.equal(originals.target,target,'Backup belongs to another installation');
  }
  // Compare file by file so a partially applied official release can be repaired.
  // Unrecognised changes are never overwritten. The clinic file and inbox are unmanaged.
  for(const [name,known] of Object.entries(previous)){
    assert.ok(allowed.has(name)&&files[name],'Unexpected update entry — '+name);
    if(restore&&!Object.hasOwn(originals.files,name))continue;
    const before=load(target,name),have=digest(before);
    const to=restore?originals.files[name]:files[name];
    if(have===to)continue;
    if(restore)assert.ok(known.includes(to),'Unexpected backup file — '+name);
    assert.ok(restore?have===files[name]:known.includes(have),
      'Local changes detected in '+name+'. Stopped before writing. Keep this copy and compare your edits.');
    const after=to===null?null:load(restore||source,name);
    assert.equal(digest(after),to,'Incomplete backup or release — '+name);
    changed.push({name,before,after});
  }
  if(!changed.length){console.log('The requested version is already in place.');return}
  if(mode==='--check'){console.log('Ready to apply '+changed.length+' files. No changes made.');return}
  const backup=mkdtempSync(join(dirname(target),'ayura-backup-'));
  for(const {name,before} of changed)if(before!==null){
    const path=join(backup,name);
    mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path,before,{flag:'wx'});
  }
  const beforeFiles=Object.fromEntries(changed.map(({name,before})=>[name,digest(before)]));
  writeFileSync(join(backup,'before.json'),JSON.stringify({version,target,files:beforeFiles},null,2),{flag:'wx'});
  console.log('Backup saved in '+backup);
  const applied=[];
  try{
    for(const item of changed){
      const {name,before,after}=item;
      assert.equal(digest(load(target,name)),digest(before),'Local file changed during update — '+name);
      replace(join(target,name),after);
      applied.push(item);
      assert.equal(digest(load(target,name)),digest(after));
    }
  }catch(error){
    for(const {name,before} of applied.reverse())replace(join(target,name),before);
    throw error;
  }
  console.log(restore?'Restored the previous AYURA files.':'Installed AYURA v'+version+'. Restart the Node server to register the new assets.');
}
try{main()}catch(error){console.error(error.message);process.exitCode=1}
