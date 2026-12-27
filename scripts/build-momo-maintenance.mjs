import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
const root=process.cwd(),output=path.resolve(".maintenance"),seen=new Set();
// Transpile the runtime dependency graph using our direct compiler dependency.
// Preserve JSON import attributes and copy only referenced local files.
function compile(source){
 if(seen.has(source))return;seen.add(source);
 if(!source.startsWith(root+path.sep)||source.includes(`${path.sep}node_modules${path.sep}`))throw Error("MAINTENANCE_LOCAL_SOURCE_REQUIRED");
 const relative=path.relative(root,source),target=path.join(output,relative.replace(/\.tsx?$/,".js"));fs.mkdirSync(path.dirname(target),{recursive:true});
 if(!/\.tsx?$/.test(source)){fs.copyFileSync(source,target);return;}
 let code=ts.transpileModule(fs.readFileSync(source,"utf8"),{fileName:source,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,verbatimModuleSyntax:true}}).outputText;
 code=code.replace(/((?:from\s*|import\s*\(\s*|import\s*)["'])(\.[^"']+)(["'])/g,(all,prefix,spec,suffix)=>{
  const base=path.resolve(path.dirname(source),spec),dependency=[base,base+".ts",base+".tsx"].find(p=>fs.existsSync(p)&&fs.statSync(p).isFile());if(!dependency)throw Error(`MAINTENANCE_IMPORT_MISSING:${spec}`);compile(dependency);
  return prefix+spec.replace(/\.tsx?$/,".js")+(!path.extname(spec)?".js":"")+suffix;
 });fs.writeFileSync(target,code);
}
compile(path.resolve("database/momo-startup.ts"));fs.writeFileSync(path.join(output,"package.json"),'{"type":"module"}\n');console.log(JSON.stringify({maintenanceFiles:seen.size}));
