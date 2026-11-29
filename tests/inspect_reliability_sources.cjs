// Read-only fingerprints. Never opens environment files, journals or credentials.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
const installed = process.argv[2];
const frozen = process.argv[3];
const sourceRoot = process.argv[4] || path.resolve(__dirname,'../bridge');
if (!installed || !frozen) throw Error('Supply installed source directory and original frozen package path');
const sources = fs.readdirSync(sourceRoot).filter(n=>n.endsWith('.py') && fs.existsSync(path.join(installed,n))).map(name=>{
  const repo = fs.readFileSync(path.join(sourceRoot,name));
  const local = fs.readFileSync(path.join(installed,name));
  const normalize = b => b.toString('utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
  return {name,repository_sha256:hash(repo),installed_sha256:hash(local),normalized_equal:normalize(repo)===normalize(local)};
});
console.log(JSON.stringify({sources,frozen:{name:path.basename(frozen),sha256:hash(fs.readFileSync(frozen))}},null,2));
