const fs=require("fs"),vm=require("vm"),assert=require("assert");
const read=n=>fs.readFileSync(__dirname+"/"+n+".js","utf8");
let result;
const ctx=vm.createContext({self:{},postMessage:r=>result=r,structuredClone,console});
const lessons=vm.runInContext(read("tasks")+"\nlessons",ctx);
vm.runInContext(vm.runInNewContext(read("engine")+"compilerSource")+read("runner")+"\nrunWorker()",ctx);
(async()=>{
assert.equal(lessons.length,30);
for(const [i,lesson] of lessons.entries()){
 await ctx.self.onmessage({data:{lesson,code:lesson.solution}});
 if(!result.ok)throw Error(i+1+" "+result.text);
 await ctx.self.onmessage({data:{lesson,code:lesson.start}});
 if(result.ok)throw Error("starter passed "+(i+1));
}
console.log("30 solutions passed, 30 starters rejected");
})().catch(err=>{console.error(err);process.exitCode=1});
