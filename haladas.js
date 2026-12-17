{
  const keys = Array.from({length:15},(_,i)=>[key(i+1),"note"+key(i+1)]).flat();
  const snapshot = () => Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));
  document.addEventListener("click", e=>{
    if(e.target.id!=="backup") return;
    const data = JSON.stringify({format:"minibank-v1",values:snapshot()});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));
    a.download="minibank-haladas.json";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
  document.addEventListener("change",async e=>{
    if(e.target.id!=="restore" || !e.target.files.length)return;
    const before=snapshot();
    try {
      const {format,values}=JSON.parse(await e.target.files[0].text());
      if(format!=="minibank-v1"||!keys.every(k=>values[k]===null || (k.startsWith("note")?typeof values[k]==="string":values[k]==="1")))throw Error();
      if(!confirm("A fájlból beolvasott haladás és jegyzetek felülírják az itt tároltakat. Folytatod?"))return;
      const apply=data=>keys.forEach(k=>data[k]===null?localStorage.removeItem(k):localStorage.setItem(k,data[k]));
      try { apply(values); } catch(error) { apply(before); throw error; }
      render();
    }catch{alert("A mentés nem olvasható vagy nincs elég hely.")}
    finally{e.target.value="";}
  });
}
