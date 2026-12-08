import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
// Require a dedicated database, never the default application database.
try{
 const url=new URL(process.env.CF_TEST_DATABASE_URL??'');
 if(!['postgresql:','postgres:'].includes(url.protocol)||url.pathname!=='/contentforge_test')throw new Error('Dedicated test database required');
 const root=fileURLToPath(new URL('../',import.meta.url));
 const tests=readdirSync(new URL('../tests/',import.meta.url)).filter(n=>n.endsWith('.test.mjs')).map(n=>'tests/'+n);
 const result=spawnSync(process.execPath,['--experimental-strip-types','--import','./tests/local-storage-env.mjs','--test',...tests],{cwd:root,stdio:'inherit',env:process.env});
 process.exitCode=result.status??1;
}catch{console.error('Set CF_TEST_DATABASE_URL to a dedicated contentforge_test database. See docs/staging-deployment.md.');process.exitCode=1;}
