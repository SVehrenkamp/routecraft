import { readdir,readFile,copyFile,mkdir,mkdtemp,rm,rename } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { join,dirname } from 'node:path'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../',import.meta.url)),lab=join(root,'retail-lab'),archive=join(root,'dist/retail-lab.zip')
const check=process.argv.includes('--check'),contract=await readFile(join(lab,'migration/course-contract.cjs'))
if(check)assert((await readFile(join(root,'dist/migration.js'))).equals(contract),'Run npm run package:lab to sync the workshop contract.')
else await copyFile(join(lab,'migration/course-contract.cjs'),join(root,'dist/migration.js'))
async function files(directory,prefix=''){
 const result=[]
 for(const entry of await readdir(directory,{withFileTypes:true})){
  if(entry.name.startsWith('.')||['node_modules','evidence','backups','test-results'].includes(entry.name))continue
  const relative=prefix+entry.name
  if(entry.isDirectory())result.push(...await files(join(directory,entry.name),relative+'/'))
  else if(entry.isFile())result.push(relative)
 }
 return result.sort()
}
const entries=await files(lab),temporary=await mkdtemp(join(tmpdir(),'routecraft-package-'))
try{
 if(check){
  const names=execFileSync('unzip',['-Z1',archive],{encoding:'utf8'}).trim().split('\n').filter(name=>!name.endsWith('/')).sort()
  assert.deepEqual(names,entries.map(name=>'retail-lab/'+name),'The downloadable lab file list is stale. Run npm run package:lab.')
  execFileSync('unzip',['-q',archive,'-d',temporary])
  for(const name of entries)assert((await readFile(join(lab,name))).equals(await readFile(join(temporary,'retail-lab',name))),name+' differs from the downloadable lab. Run npm run package:lab.')
  console.log('Standalone archive and shared course contract match all '+entries.length+' source files.')
 }else{
  for(const name of entries){const target=join(temporary,'retail-lab',name);await mkdir(dirname(target),{recursive:true});await copyFile(join(lab,name),target)}
  const output=join(temporary,'retail-lab.zip')
  execFileSync('zip',['-q','-r',output,'retail-lab'],{cwd:temporary})
  await rename(output,archive)
  console.log('Packaged '+entries.length+' standalone lab files into dist/retail-lab.zip.')
 }
}finally{await rm(temporary,{recursive:true,force:true})}
