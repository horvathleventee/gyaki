self.onmessage=async({data:{task,code}})=>{
 try {
  let actual;
  if(task.kind==="sql"){
   const {PGlite}=await import("https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.6.3/dist/index.js");
   const db=new PGlite();
   try {
    await db.exec("CREATE TABLE accounts(id text,name text,balance integer); INSERT INTO accounts VALUES ('A','Anna',150),('B','bela',50),('C','ANITA',0);");
    actual=[(await db.query(code)).rows];
   } finally {await db.close();}
  } else if(task.kind==="graphql"){
   self.window=self;
   importScripts("graphql-browser.js");
   const schema=gql.buildSchema("type Account{id:ID!,balance:Int!} type Query{account(id:ID!):Account,accounts:[Account!]!}");
   const accounts=[{id:"A",balance:150},{id:"B",balance:50},{id:"C",balance:0}];
   const result=await gql.graphql({schema,source:code,rootValue:{accounts,account:({id})=>accounts.find(a=>a.id===id)}});
   if(result.errors)throw Error(result.errors.map(e=>e.message).join("\n"));
   actual=[result.data];
  } else {
   const Fn=Object.getPrototypeOf(async function(){}).constructor;
   const fn=new Fn("input","read","double",'"use strict";\n'+code);
   actual=[];
   for(const [input] of task.tests){
    actual.push(await fn(structuredClone(input),async()=>{
     if(input<0)throw Error("Negatív érték");
     return input;
    },async n=>n*2));
   }
  }
  self.postMessage({actual:JSON.parse(JSON.stringify(actual,(_,v)=>v===undefined?"(undefined)":v))});
 } catch(e){self.postMessage({error:e.message});}
};
