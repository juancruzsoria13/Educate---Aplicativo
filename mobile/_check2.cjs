const babel=require('@babel/core');
const files=['App.js','src/screens/LoginScreen.jsx','src/screens/RegisterScreen.jsx','src/services/userServices.js'];
let ok=true;
for(const f of files){
  try{babel.transformFileSync(f,{presets:['babel-preset-expo'],configFile:false,babelrc:false});console.log('OK  '+f)}
  catch(e){ok=false;console.log('ERR '+f+' -> '+e.message.split('\n')[0])}
}
process.exit(ok?0:2);
