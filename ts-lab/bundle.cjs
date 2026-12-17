const fs=require("fs"),path=require("path");
const lib=path.dirname(require.resolve("typescript"));
const files={};
function load(name){
 if(files[name])return;
 const src=files[name]=fs.readFileSync(path.join(lib,name),"utf8");
 for(const m of src.matchAll(/reference lib="([^"]+)"/g)) load("lib."+m[1]+".d.ts");
}
load("lib.es2020.d.ts");
const compiler=fs.readFileSync(path.join(lib,"typescript.js"),"utf8");
for(const name of ["LICENSE.txt","ThirdPartyNoticeText.txt"])fs.copyFileSync(path.join(lib,"..",name),path.join(__dirname,name));
fs.writeFileSync(path.join(__dirname,"engine.js"),"const compilerSource="+JSON.stringify(compiler+"\nconst libs="+JSON.stringify(files)+";")+";\n");

