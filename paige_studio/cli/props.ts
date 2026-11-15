// npx tsx cli/props.ts <name>: writes out/<name>/props.json and prints its path.
import {writeProps} from './project';

console.log(writeProps(process.argv[2]));
