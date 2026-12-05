/* TIME TO PDF — client-side PDF utilities */
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const $ = id => document.getElementById(id);
const state = {tool:null, files:[]};
const toolInfo = {
 merge:["Merge PDF","Combine two or more PDF files into one.","Select at least two PDF files."],
 split:["Split PDF","Save a selected page range as a new PDF.","Enter page numbers or a range, for example 1-3,5."],
 compress:["Compress PDF","Create a smaller, image-based PDF. Text may no longer be selectable.","Compression rasterizes pages and may reduce quality."],
 rotate:["Rotate PDF","Rotate every page or selected pages.","Choose a rotation angle and optional page selection."],
 delete:["Delete PDF pages","Remove pages you do not need.","Enter page numbers to remove, for example 2,4."],
 images:["Images to PDF","Convert JPG and PNG images into one PDF.","Select one or more JPG or PNG images."],
 jpg:["PDF to JPG","Export each PDF page as a JPG image in a ZIP file.","Choose image quality and scale."],
 extract:["Extract pages","Save selected pages as a separate PDF.","Enter page numbers or a range, for example 1-3,5."],
 watermark:["Add watermark","Place a text watermark on every page.","Enter the watermark text."],
 numbers:["Page numbers","Add page numbers to the bottom of each page.","Choose the starting page number."],
 reorder:["Reorder pages","Change the order of pages in your PDF.","Enter the new order, for example 3,1,2,4."],
 office:["Word / Excel to PDF","Save an Office document as PDF using your installed app.","Open the file in Word or Excel, then choose Export or Print → Save as PDF."]
};
function optionMarkup(tool){
 const pages='<label>Pages <input id="pageSpec" type="text" placeholder="e.g. 1-3,5"></label>';
 if(["split","extract","delete","rotate"].includes(tool)) return pages+(tool==="rotate"?'<label>Rotation <select id="angle"><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">270° clockwise</option></select></label>':'');
 if(tool==="watermark") return '<label>Watermark text <input id="watermarkText" type="text" placeholder="CONFIDENTIAL"></label>';
 if(tool==="numbers") return '<label>Starting number <input id="startNumber" type="number" value="1" min="1"></label>';
 if(tool==="reorder") return '<label>New page order <input id="pageOrder" type="text" placeholder="3,1,2,4"></label>';
 if(tool==="compress") return '<label>Image quality <select id="quality"><option value=".65">Smaller file</option><option value=".8" selected>Balanced</option><option value=".92">Higher quality</option></select></label><label>Scale <select id="scale"><option value="1">Normal</option><option value="1.5" selected>Sharper</option><option value="2">High</option></select></label>';
 if(tool==="jpg") return '<label>JPG quality <select id="jpgQuality"><option value=".7">70%</option><option value=".85" selected>85%</option><option value=".95">95%</option></select></label><label>Scale <select id="jpgScale"><option value="1">1×</option><option value="1.5" selected>1.5×</option><option value="2">2×</option></select></label>';
 return "";
}
function parsePages(spec,total){
 if(!spec || !spec.trim()) throw Error("Please enter page numbers.");
 const set=new Set();
 spec.split(",").forEach(part=>{part=part.trim();if(!part)return;const m=part.match(/^(\d+)\s*-\s*(\d+)$/);if(m){let a=+m[1],b=+m[2];if(a>b)[a,b]=[b,a];for(let n=a;n<=b;n++)set.add(n-1);}else if(/^\d+$/.test(part))set.add(+part-1);else throw Error("Use a format such as 1-3,5.");});
 const arr=[...set].sort((a,b)=>a-b);if(!arr.length||arr.some(n=>n<0||n>=total))throw Error(`Page numbers must be between 1 and ${total}.`);return arr;
}
function safeName(name){return name.replace(/\.pdf$/i,"").replace(/[^\w.-]+/g,"_");}
function download(bytes,name,type="application/pdf"){const blob=new Blob([bytes],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
function selectedFiles(){return state.files;}
function renderFiles(){ $("fileList").innerHTML=state.files.map((f,i)=>`<div class="file-row"><span>📄 ${escapeHtml(f.name)} · ${formatSize(f.size)}</span><button data-remove="${i}" aria-label="Remove ${escapeHtml(f.name)}">Remove</button></div>`).join("");$("fileList").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{state.files.splice(+b.dataset.remove,1);renderFiles();});$("runBtn").disabled=!state.files.length;}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function formatSize(n){return n<1024?`${n} B`:n<1048576?`${(n/1024).toFixed(1)} KB`:`${(n/1048576).toFixed(2)} MB`;}
function openTool(tool){state.tool=tool;state.files=[];$("toolTitle").textContent=toolInfo[tool][0];$("toolDescription").textContent=toolInfo[tool][1];$("fileHint").textContent=toolInfo[tool][2];$("options").innerHTML=optionMarkup(tool);$("fileInput").accept=tool==="images"?"image/jpeg,image/png":".pdf,application/pdf";$("fileInput").multiple=["merge","images"].includes(tool);$("fileInput").value="";$("status").textContent="Your files are processed in this browser.";$("downloadLink").hidden=true;$("downloadLink").removeAttribute("href");renderFiles();$("workspace").hidden=false;$("workspace").scrollIntoView({behavior:"smooth",block:"start"});}
$("toolGrid").addEventListener("click",e=>{const card=e.target.closest("[data-tool]");if(card)openTool(card.dataset.tool);});
$("closeWorkspace").onclick=()=>{$("workspace").hidden=true;};
$("browseBtn").onclick=()=> $("fileInput").click();
$("fileInput").onchange=e=>addFiles([...e.target.files]);
function addFiles(files){if(!files.length)return;const allowed=state.tool==="images"?files.filter(f=>/^image\/(jpeg|png)$/.test(f.type)):files.filter(f=>f.type==="application/pdf"||f.name.toLowerCase().endsWith(".pdf"));if(allowed.length!==files.length)$("status").textContent="Some unsupported files were skipped.";state.files.push(...allowed);renderFiles();}
const dz=$("dropzone");["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.style.borderColor="#315efb";}));["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.style.borderColor="#b9c8ed";}));dz.addEventListener("drop",e=>addFiles([...e.dataTransfer.files]));
$("runBtn").onclick=async()=>{const btn=$("runBtn");btn.disabled=true;$("downloadLink").hidden=true;$("status").textContent="Working…";try{await processTool();$("status").textContent="Done! Your file is ready."; }catch(err){console.error(err);$("status").textContent=err.message||"Something went wrong. Please try another file.";}finally{btn.disabled=!state.files.length;}};
async function loadPdf(file){return PDFLib.PDFDocument.load(await file.arrayBuffer());}
async function processTool(){
 const t=state.tool,files=state.files;
 if(t==="office"){alert("Open your Word or Excel file in its app, then choose File → Export or Print → Save as PDF.");return;}
 if(t==="images"){const out=await PDFLib.PDFDocument.create();for(const f of files){const bytes=await f.arrayBuffer(),img=f.type==="image/png"?await out.embedPng(bytes):await out.embedJpg(bytes);const page=out.addPage([img.width,img.height]);page.drawImage(img,{x:0,y:0,width:img.width,height:img.height});}download(await out.save(),"time-to-pdf-images.pdf");return;}
 if(t==="merge"){if(files.length<2)throw Error("Choose at least two PDF files.");const out=await PDFLib.PDFDocument.create();for(const f of files){const src=await loadPdf(f),copied=await out.copyPages(src,src.getPageIndices());copied.forEach(p=>out.addPage(p));}download(await out.save(),"time-to-pdf-merged.pdf");return;}
 if(files.length!==1)throw Error("Choose exactly one PDF file for this tool.");
 const file=files[0],pdf=await loadPdf(file),count=pdf.getPageCount(),name=safeName(file.name);
 if(t==="split"||t==="extract"||t==="delete"||t==="rotate"||t==="reorder"){
   let indices=Array.from({length:count},(_,i)=>i);
   if(t==="split"||t==="extract"){indices=parsePages($("pageSpec").value,count);}
   if(t==="delete"){const remove=new Set(parsePages($("pageSpec").value,count));indices=indices.filter(i=>!remove.has(i));if(!indices.length)throw Error("You cannot delete every page.");}
   if(t==="reorder"){const raw=$("pageOrder").value.split(",").map(x=>Number(x.trim())-1);if(raw.length!==count||raw.some(n=>!Number.isInteger(n)||n<0||n>=count)||new Set(raw).size!==count)throw Error(`Enter all ${count} page numbers exactly once, e.g. 3,1,2.`);indices=raw;}
   if(t==="rotate"){const chosen=$("pageSpec").value.trim()?parsePages($("pageSpec").value,count):indices,angle=+ $("angle").value;chosen.forEach(i=>{const p=pdf.getPages()[i];p.setRotation(PDFLib.degrees((p.getRotation().angle+angle)%360));});}
   else {const out=await PDFLib.PDFDocument.create(),copied=await out.copyPages(pdf,indices);copied.forEach(p=>out.addPage(p));download(await out.save(),`${name}-${t}.pdf`);return;}
   download(await pdf.save(),`${name}-rotated.pdf`);return;
 }
 if(t==="watermark"){const text=$("watermarkText").value.trim();if(!text)throw Error("Enter watermark text.");pdf.getPages().forEach(p=>{const {width,height}=p.getSize();p.drawText(text,{x:width*.12,y:height*.48,size:34,color:PDFLib.rgb(.72,.74,.78),opacity:.35,rotate:PDFLib.degrees(-35)});});download(await pdf.save(),`${name}-watermarked.pdf`);return;}
 if(t==="numbers"){let n=+$("startNumber").value||1;pdf.getPages().forEach(p=>{const {width}=p.getSize();p.drawText(String(n++),{x:width/2-5,y:18,size:10,color:PDFLib.rgb(.35,.38,.43)});});download(await pdf.save(),`${name}-numbered.pdf`);return;}
 if(t==="compress"){const quality=+$("quality").value,scale=+$("scale").value,src=await file.arrayBuffer(),doc=await pdfjsLib.getDocument({data:src}).promise,out=await PDFLib.PDFDocument.create();for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i),vp=pg.getViewport({scale}),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);await pg.render({canvasContext:ctx,viewport:vp}).promise;const blob=await new Promise(r=>canvas.toBlob(r,"image/jpeg",quality)),bytes=await blob.arrayBuffer(),img=await out.embedJpg(bytes),page=out.addPage([img.width/scale,img.height/scale]);page.drawImage(img,{x:0,y:0,width:img.width/scale,height:img.height/scale});canvas.width=canvas.height=1;}download(await out.save(),`${name}-compressed.pdf`);return;}
 if(t==="jpg"){const src=await file.arrayBuffer(),doc=await pdfjsLib.getDocument({data:src}).promise,zip=new JSZip(),quality=+$("jpgQuality").value,scale=+$("jpgScale").value;for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i),vp=pg.getViewport({scale}),canvas=document.createElement("canvas");canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);await pg.render({canvasContext:canvas.getContext("2d"),viewport:vp}).promise;const blob=await new Promise(r=>canvas.toBlob(r,"image/jpeg",quality));zip.file(`page-${i}.jpg`,await blob.arrayBuffer());canvas.width=canvas.height=1;}const bytes=await zip.generateAsync({type:"blob"});const url=URL.createObjectURL(bytes),a=document.createElement("a");a.href=url;a.download=`${name}-jpg-pages.zip`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);return;}
 throw Error("This tool is not available yet.");
}
$("toolSearch").addEventListener("input",e=>{const q=e.target.value.toLowerCase();document.querySelectorAll(".tool-card").forEach(c=>c.hidden=!c.innerText.toLowerCase().includes(q));});
$("year").textContent=new Date().getFullYear();
