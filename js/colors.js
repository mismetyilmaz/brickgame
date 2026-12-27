export const palette={'Mercan':'#ef775d','Bal':'#ffbd42','Vanilya':'#fff3d7','Fıstık':'#9dcc65','Çam':'#35836a','Deniz':'#47bcb8','Gökyüzü':'#78bce7','Yaban mersini':'#5265a3','Leylak':'#b298de','Gül':'#f598ae','Kakao':'#935844','Kömür':'#43424a'}
export const modelColors={
 '#ef9849':['Mandalina','✸'], '#ffd9a0':['Kum','◇'], '#304163':['Lacivert','♠'],
 '#b5653e':['Tarçın','♦'], '#b8ebe1':['Nane','△'], '#247e99':['Petrol mavisi','⬟'],
 '#ed5643':['Kırmızı','○'],
 '#236b78':['Fiyort','⬢'],
 '#23736f':['Yeşim','◈'],
 '#24736a':['Zümrüt','◆'],
 '#283449':['Gece mavisi','■'],
 '#293757':['Çivit','♠'],
 '#394677':['Safir','♞'],
 '#479555':['Yonca','✚'],
 '#505567':['Arduvaz','▰'],
 '#639247':['Zeytin','♣'],
 '#659947':['Yosun','♧'],
 '#70caba':['Turkuaz','●'],
 '#72c9d2':['Buz mavisi','☃'],
 '#79c8da':['Göl mavisi','☁'],
 '#844735':['Kestane','♦'],
 '#874735':['Ceviz','▲'],
 '#88bb48':['Filiz','✤'],
 '#95a3ac':['Gümüş','✧'],
 '#c34e36':['Kiremit','♥'],
 '#e85752':['Gelincik','✱'],
 '#e99768':['Şeftali','☀'],
 '#ed8032':['Balkabağı','✸'],
 '#edbc89':['Bisküvi','◇'],
 '#f28b99':['Kiraz çiçeği','❀'],
 '#f69c97':['Somon','✦'],
 '#f991ae':['Sakız pembesi','♡'],
 '#ffb633':['Kehribar','★'],
 '#ffb637':['Altın','✪'],
 '#fff0cc':['Krem','☾']
}
const marks='●▲★◆✚■☀♥☾♣✿✦'
const colors=new Map(Object.entries(palette).map(([name,hex],i)=>[hex,[name,marks[i]]]))
for(const [hex,entry] of Object.entries(modelColors))colors.set(hex,entry)

// Imported models may introduce new shades. Keep their original paint and
// use the closest named swatch only for labels and accessibility symbols.
function swatch(color){
 const hex=color.toLowerCase()
 if(colors.has(hex))return colors.get(hex)
 const rgb=parseInt(hex.slice(1),16)
 let closest=colors.get('#43424a'),best=Infinity
 for(const [code,entry] of colors){
  const other=parseInt(code.slice(1),16)
  let distance=0
  for(const shift of [0,8,16])distance+=((rgb>>shift&255)-(other>>shift&255))**2
  if(distance<best){best=distance;closest=entry}
 }
 return closest
}
export const colorName=color=>swatch(color)[0]
export const mark=color=>swatch(color)[1]
