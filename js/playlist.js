// Eighth-note patterns. Each bar has its own bass root and chord voicing.
export const tracks=[
 ['İlk tuğla',73, 'C A F G', 'khshkhsh','-3--2-4-',.026],
 ['Pencere kenarı',64,'D G C A','k-sh-ksh','3--2-14-',.041],
 ['Tarçınlı latte',82,'F E A C','kh-sk-sh','-12-43-2',.017],
 ['Kedi uykusu',58,'B F D A','k-hs-h','2--31-',.008],
 ['Gece vapuru',69,'A D E G','k-hks-h-','--4-32-1',.055],
 ['Sakura yolu',88,'G E F C','khsh-hsk','1-24-3-2',.012],
 ['Sakin pazar',76,'C E D G','k-h-shk-h-sh','3--4-2-1--2-',.022],
 ['Ay ışığı',62,'E A D B','k--hsk-h','4--23--1',.035]
].map(([name,bpm,changes,drums,keys,swing])=>({name,bpm,changes:changes.split(' '),drums,keys,swing}))
const chords={
 C:[48,52,55,59],A:[45,48,52,55],F:[41,48,52,57],G:[43,50,53,57],
 D:[50,53,57,60],E:[40,47,50,55],B:[47,50,53,57]
}
const hz=n=>440*2**((n-69)/12)
export function step(track,beat,play,noise){
 const {bpm,changes,drums,keys,swing}=track
 const i=beat%drums.length,bar=Math.floor(beat/drums.length)
 const chord=chords[changes[bar%changes.length]]
 const delay=i%2?swing:0
 if(!i)chord.forEach((n,j)=>play(hz(n),.093,4.2,j*.042,hz(n)*.998,.09))
 if(drums[i]==='k')play(112,.13,.34,delay,48)
 if(drums[i]==='s')noise('bandpass',1400,.22,.075,delay)
 if(drums[i]==='h')noise('highpass',5600,.075,.029,delay)
 const index=Number(keys[i])-1
 if(index>=0){
  const n=chord[bar%8===7?(index+1)%4:index]
  const f=hz(n+12)
  play(f,.057,95/bpm,delay+.025,f,.025)
  if(bar%4===2)play(f/2,.024,1.6,delay+.025+30/bpm,f/2,.055)
 }
}
