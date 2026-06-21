const p=require('@babel/parser');
const fs=require('fs');
const files=['App.js','src/screens/LoginScreen.jsx','src/screens/RegisterScreen.jsx','src/services/userServices.js'];
for(const f of files){
  try{p.parse(fs.readFileSync(f,'utf8'),{sourceType:'module',plugins:['jsx']});console.log('OK  '+f)}
  catch(e){
    const src=fs.readFileSync(f,'utf8').split('\n');
    console.log('ERR '+f+' -> '+e.message);
    if(e.loc){console.log('   >> '+src[e.loc.line-1])}
  }
}
