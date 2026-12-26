// Run from the new repo: node tests/helpers/compare-presentation.cjs /path/to/previous/checkout
// This is for refactoring equivalence, not for enforcing historical HTML in redesigns.
const {snapshots}=require('./presentation-scenarios.cjs'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 if(!process.argv[2])throw Error('Provide a previous checkout path');
 const before=await snapshots(path.resolve(process.argv[2])),after=await snapshots('.');
 for(const name of Object.keys(before)){assert.deepEqual(after[name],before[name],name);console.log('PASS',name)}
 console.log('Matched',Object.keys(before).length,'synthetic controller snapshots');
})().catch(e=>{console.error(e);process.exitCode=1});
