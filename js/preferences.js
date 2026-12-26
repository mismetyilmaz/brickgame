export const prefs={lang:'tr',quality:'auto',env:0,effects:.65,music:.34,ambient:.32,rain:false,fire:false,lofi:false,track:0,repeat:false,haptics:true,speed:1,symbols:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
try{
 const data=JSON.parse(localStorage.getItem('pitpit:settings'))
 for(const key in prefs)if(typeof data?.[key]===typeof prefs[key])prefs[key]=data[key]
}catch{}
export function store(){
 try{localStorage.setItem('pitpit:settings',JSON.stringify(prefs))}catch{}
}
