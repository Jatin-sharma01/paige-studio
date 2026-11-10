import {readFileSync,existsSync} from 'node:fs';
import {projectDir} from './project';
import {leasePath,recoverProjectWrite} from './projectWrite';
const [project,action='status']=process.argv.slice(2);
if(!project || !/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(project) || !['status','recover'].includes(action))throw new Error('Usage: npm run projectlock -- <project> [status|recover]');
const dir=projectDir(project);
if(action==='recover'){recoverProjectWrite(dir);console.log('Recovered a lease whose owner process has exited. No project data removed.');}
else console.log(existsSync(leasePath(dir))?readFileSync(leasePath(dir),'utf8'):'No active project write lease');
