// Exe'ye simge ve sürüm bilgisi ekler: node simge.mjs giriş.exe çıkış.exe
import fs from 'fs';import {createRequire} from 'module';const rq=createRequire(process.env.RESEDIT_DIR||import.meta.url);const PE=rq('pe-library'),R=rq('resedit');
const [,,a,b]=process.argv,x=PE.NtExecutable.from(fs.readFileSync(a)),r=PE.NtExecutableResource.from(x),i=R.Data.IconFile.from(fs.readFileSync(new URL('simge.ico',import.meta.url)));
R.Resource.IconGroupEntry.replaceIconsForResource(r.entries,1,1033,i.icons.map(q=>q.data));
const v=R.Resource.VersionInfo.createEmpty();v.setFileVersion(6,0,0,0,1055);v.setProductVersion(6,0,0,0,1055);v.setStringValues({lang:1055,codepage:1200},{ProductName:'Kor Diyar',FileDescription:'Kor Diyar',CompanyName:'Kor Diyar',OriginalFilename:'KorDiyar.exe'});v.outputToResourceEntries(r.entries);r.outputResource(x);fs.writeFileSync(b,Buffer.from(x.generate()));
