import { memo, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

const duration = 120
const chapters = [
  { name: 'The approach', start: 0, description: 'Vale follows the torchlit path and spots two armored players.', status: 'APPROACH' },
  { name: 'The ambush', start: 12, description: 'Rune draws first while Ash circles the fight.', status: 'DUEL' },
  { name: 'Across the river', start: 27, description: 'Low on health, Vale falls back across a narrow bridge.', status: 'RETREAT' },
  { name: 'The stone gate', start: 42, description: 'Vale eats a golden apple behind a pillar, then meets Ash at the gate.', status: 'REGROUP' },
  { name: 'The rematch', start: 56, description: 'Vale and Ash trade blows in the clearing as Rune rejoins the fight.', status: 'DUEL' },
  { name: 'Look up', start: 76, description: 'A red streak overhead brings the fight to a standstill.', status: 'WARNING' },
  { name: 'Orbital strike', start: 88, description: 'Three waves of TNT split the clearing. The rivals run together.', status: 'IMPACT' },
  { name: 'After the dust', start: 105, description: 'The survivors lower their swords and look back at the crater.', status: 'AFTERMATH' },
]
const subtitles: [number,number,string][] = [
  [4,8,'Vale: Those torches weren’t here yesterday.'],[9,13,'Rune: Keep walking.'],
  [15,19,'Vale: Two against one?'],[23,27,'Ash: Don’t let them reach the bridge!'],
  [31,35,'Vale: Half my hearts. I need cover.'],[38,42,'Rune: Ash, take the gate!'],
  [45,49,'Vale: One golden apple left.'],[51,55,'Ash: Found you.'],
  [58,62,'Vale: Just you and me, then.'],[70,74,'Rune: Not quite.'],
  [77,81,'Ash: What’s that above the trees?'],[83,88,'Vale: That’s TNT.'],
  [89,93,'Rune: Forget the fight. Run!'],[99,104,'Ash: Stay on the path!'],
  [108,113,'Vale: We can finish this another day.'],[113,117,'Rune: Agreed.'],
]

const pad = (n: number) => String(n).padStart(2, '0')
const clock = (t: number) => `${pad(Math.floor(t/60))}:${pad(Math.floor(t)%60)}`
const random = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    orbit: <><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(-42 12 12)"/><circle cx="19.7" cy="4.8" r="1.2" fill="currentColor"/></>,
    play: <path d="m8 5 12 7-12 7z" fill="currentColor" strokeLinejoin="round"/>,
    pause: <><path d="M8 5v14M16 5v14" strokeWidth="3"/></>,
    reset: <><path d="M4 11a8 8 0 1 1 1.8 6M4 5v6h6"/></>,
    expand: <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>,
    collapse: <path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>,
    target: <><circle cx="12" cy="12" r="6"/><path d="M12 2v6m0 8v6M2 12h6m8 0h6"/></>,
    layers: <><path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
    box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/></>,
    arrow: <path d="m10 6 6 6-6 6"/>,
    pulse: <path d="M2 12h5l3-7 4 14 3-7h5"/>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

type Point = [number, number]
type Project = (x: number, z: number, h: number) => Point
const iso = (cx: number, cy: number, s: number): Project => (x, z, h) => [cx + (x - z) * s, cy + (x + z) * s * .49 - h * s]
const ground: Project = (x, z, h) => [460 + x*520/(20-z), 181 + (2.3-h)*565/(20-z)]
const surface = (points: Point[]) => points.map((p) => p.join(',')).join(' ')
const tnt = ['#ee7775', '#b6404e', '#792839']

function Block({ p, x, z, h = 0, w = 1, d = 1, height = 1, colors, detail }: {
  p: Project; x: number; z: number; h?: number; w?: number; d?: number; height?: number; colors: string[]; detail?: 'tnt' | 'tile'
}) {
  const a = p(x, z, h), b = p(x + w, z, h), c = p(x + w, z + d, h), e = p(x, z + d, h)
  const lowB = p(x + w, z, h - height), lowC = p(x + w, z + d, h - height), lowE = p(x, z + d, h - height)
  return <g strokeLinejoin="round">
    <polygon points={surface([a,b,c,e])} fill={colors[0]} stroke="#0a1828" strokeWidth=".8"/>
    <polygon points={surface([e,c,lowC,lowE])} fill={colors[1]} stroke="#0a1828" strokeWidth=".8"/>
    <polygon points={surface([b,c,lowC,lowB])} fill={colors[2]} stroke="#0a1828" strokeWidth=".8"/>
    {detail === 'tile' && <polygon points={surface([p(x+.12,z+.12,h),p(x+w-.12,z+.12,h),p(x+w-.12,z+d-.12,h),p(x+.12,z+d-.12,h)])} fill="none" stroke="#a6deee" strokeWidth=".65" opacity=".42"/>}
    {detail === 'tnt' && <>
      <polygon points={surface([p(x,z+d,h-.32),p(x+w,z+d,h-.32),p(x+w,z+d,h-.67),p(x,z+d,h-.67)])} fill="#ffe5ce"/>
      <polygon points={surface([p(x+w,z,h-.32),p(x+w,z+d,h-.32),p(x+w,z+d,h-.67),p(x+w,z,h-.67)])} fill="#d9acaa"/>
      <polygon points={surface([p(x+.36,z+.33,h),p(x+.68,z+.33,h),p(x+.68,z+.65,h),p(x+.36,z+.65,h)])} fill="#6d3443"/>
      <text x={e[0]+2.5} y={e[1]+6.2} transform={`skewY(26) translate(0 ${-Math.tan(26*Math.PI/180)*(e[0]+2.5)})`} fill="#48232e" fontSize="4.2" fontFamily="monospace" fontWeight="bold">TNT</text>
    </>}
  </g>
}

const cells = (xs: number, xe: number, zs: number, ze: number) =>
  Array.from({ length: (xe-xs)*(ze-zs) }, (_, i) => [xs + i % (xe-xs), zs + Math.floor(i/(xe-xs))])
    .sort(([x,z], [a,b]) => x+z-a-b)
const landscape = cells(-15,16,-21,17).filter(([x,z]) => Math.abs(x) < (20-z)*.96+2).sort(([,z],[,b]) => z-b)
const stars = Array.from({length: 67}, (_, i) => ({x: random(i)*940, y: random(i+190)*174, r: i%13 === 0 ? 1.25 : .65, o: .22+random(i+700)*.53}))
const trees = [[-17,-15],[-15,-17],[-11,-13],[-7,-16],[-3,-19],[3,-20],[7,-15],[12,-14],[16,-14],[-9,-5],[-7,1],[-5,6],[-4,11],[8,-5],[7,1],[5,7],[4,11]].sort(([,z],[,b]) => z-b)
const terrainHeight = (x: number,z: number) => Math.abs(x)<4 ? 0 : Math.max(-.36,Math.round(Math.sin(x*.37)*Math.cos(z*.41)*2)*.22)

const Landscape = memo(function Landscape({ hit, river }: { hit: boolean; river: boolean }) {
  const tops = ['#4d6b48','#506f48','#5a784e','#496744','#53744d','#5e7850']
  return <g>
    {landscape.map(([x,z],i) => {
      const h = terrainHeight(x,z)
      const path = Math.abs(x-Math.sin(z*.23)*1.6)<1.25
      const crater = hit && Math.hypot((x+.5)*.82,z+4.5)<3.2
      const bridge = river && z>=2 && z<6 && Math.abs(x+.5)<1.5
      const water = river && z>=2 && z<6 && !bridge
      const depth = crater ? (Math.hypot(x+.5,z+4.5)<1.45 ? 1.05 : .57) : water ? .36 : 0
      const top = crater ? ['#3b322f','#504039','#614a3b'][i%3] : bridge ? ['#8e6a4c','#a1825c'][i%2] : water ? ['#376784','#42738b','#3c7185'][i%3] : path ? ['#867456','#8d795a','#79684d'][i%3] : tops[Math.floor(random(i+49)*tops.length)]
      const [px,py] = ground(x+.46,z+.5,h-depth)
      return <g key={`${x}/${z}`}>
        <Block p={ground} x={x} z={z} h={h-depth} height={1.1} colors={[top,'#55453b','#38382f']}/>
        {i%4!==0 && <path d={`M${px-7} ${py}h4v1.6h-4z m9 2h5v1.4h-5z m2 -6h2v2h-2z`} fill={i%3===0 ? '#d4cc94' : '#192b23'} opacity=".21"/>}
      </g>
    })}
    {trees.map(([x,z],i) => {
      const h = terrainHeight(x,z)
      const tall = 2.25+random(i+731)*.8
      return <g key={i}>
        <Block p={ground} x={x+.3} z={z+.3} h={h+tall} w={.38} d={.38} height={tall} colors={['#786450','#5c493a','#40382e']}/>
        <Block p={ground} x={x-.5} z={z-.45} h={h+tall+.05} w={2} d={1.9} height={.72} colors={['#537853','#395c49','#2f4e43']}/>
        <Block p={ground} x={x-.22} z={z-.2} h={h+tall+.6} w={1.45} d={1.42} height={.57} colors={['#69835a','#4b6c4d','#355446']}/>
        <Block p={ground} x={x+.03} z={z+.06} h={h+tall+1.02} w={.93} d={.9} height={.46} colors={['#7c8b60','#577454','#45624d']}/>
      </g>
    })}
  </g>
})

const StoneGate = memo(function StoneGate() {
  const stone = ['#8b9594','#677776','#485855']
  return <g>
    {[-2.8,2.0].flatMap((x) => Array.from({length:6},(_,i) =>
      <Block key={`${x}/${i}`} p={ground} x={x} z={6.5} h={(i+1)*.53} w={.8} d={.9} height={.53} colors={i%3===0 ? ['#969e95','#77847a','#4f6258'] : stone} detail="tile"/>
    ))}
    {[-2.8,-2,-1.2,-.4,.4,1.2,2].map((x) => <Block key={x} p={ground} x={x} z={6.5} h={3.67} w={.8} d={.9} height={.49} colors={stone} detail="tile"/>)}
    {[-1.5,1.32].flatMap((x) => [2,4.8].map((z) => <Block key={`${x}/${z}`} p={ground} x={x} z={z} h={.62} w={.18} d={.22} height={.62} colors={['#b19168','#75553d','#523d36']}/>))}
  </g>
})

const players = [
  { name: 'Rune', side: -1, colors: ['#87919a','#dee1d8','#566473','#d6a281','#394855'], blade: ['#e5ece7','#94acb2','#394e55'] },
  { name: 'Ash', side: 1, colors: ['#71569a','#c5a5e4','#423c67','#b77d64','#34314f'], blade: ['#c9b2f3','#9174cd','#433162'] },
]

const diamond = ['#bbfff2','#4dcac5','#14575c']
const hits = [
  { at: 13.9, rival: 0, damage: 1 },{ at: 15.6, rival: 0 },{ at: 18.2, rival: 0, damage: 1 },
  { at: 21.4, rival: 1 },{ at: 23.1, rival: 1, damage: 2 },{ at: 25.7, rival: 0, damage: 1 },
  { at: 35.6, rival: 0, damage: 1 },{ at: 50.3, rival: 1 },{ at: 52.1, rival: 1 },
  { at: 57.4, rival: 1 },{ at: 59.1, rival: 1, damage: 1 },{ at: 62.8, rival: 1 },
  { at: 65.2, rival: 1, damage: 1 },{ at: 67, rival: 1 },{ at: 70.6, rival: 0 },
  { at: 72.2, rival: 0, damage: 1 },{ at: 74.3, rival: 1 },
]
const clamp = (n: number) => Math.min(1,Math.max(0,n))
const ease = (n: number) => { const t = clamp(n); return t*t*(3-2*t) }
const pulse = (time: number, at: number, width: number) => clamp(1-Math.abs(time-at)/width)

const tracks: [number,number,number][][] = [
  [[0,-4.4,1],[6,-2.5,5],[11,-1.5,8],[14,-.6,11.9],[17,-1.8,9.8],[20,-.9,11.8],[23,-1.9,9.7],[26,-.55,12],[27,-2.4,4],[32,-.8,6],[36,-.65,12],[41,-2.3,5],[48,-4.8,2],[55,-2.8,6],[56,-2.9,6],[65,-2.8,8],[71,-.8,12.5],[74,-1.4,10],[80,-2.5,8],[88,-1.8,8],[95,-4.3,5],[103,-5.1,1],[105,-1.55,8],[111,-1.3,10],[120,-1.5,10]],
  [[0,4.8,0],[9,3.1,5],[13,2.7,8],[19,2.6,9],[22,.9,11.4],[24,1.25,12.2],[27,2.8,5],[35,4.2,3],[42,3.3,6],[47,1.9,8.7],[51,.8,12.2],[55,1.5,9],[56,1.5,10],[60,.55,12.4],[63,1.4,11],[66,.55,12.1],[69,1.2,10.8],[74,.7,12.4],[80,1.65,9],[87,2.1,9],[93,3.9,7],[104,5.1,2],[105,1.8,7],[112,1.65,9],[120,1.8,9]],
]

function actorAt(index: number,time: number): Point {
  const keys = tracks[index]
  const next = keys.findIndex(([at]) => at>time)
  const [,x,z] = keys[next<0 ? keys.length-1 : next-1]
  if (next<0) return [x,z]
  const [end,ex,ez] = keys[next]
  const mix = ease((time-keys[next-1][0])/(end-keys[next-1][0]))
  return [x+(ex-x)*mix,z+(ez-z)*mix]
}

function Sword({ colors }: { colors: string[] }) {
  return <g strokeLinejoin="miter" shapeRendering="crispEdges">
    <path d="M-2 8H2V4H5V1H8V-3H5V-6H3V-29L0-34H-3V-30H-6V-26H-7V-6H-9V-3H-6V1H-3V4H-5V8Z" fill="#131d29"/>
    <path d="M-5-26H-3V-30H0V-32L2-28V-5H-5Z" fill={colors[1]}/>
    <path d="M-5-26H-3V-30H0V-32H1V-27H-1V-24H-3V-8H-5Z" fill={colors[0]}/>
    <path d="M0-25H2V-5H0Z" fill={colors[2]}/>
    <path d="M-7-4H5V-2H2V0H-4V-2H-7Z" fill={colors[0]}/>
    <path d="M-3 0H0V5H-3Z" fill="#885b48"/><path d="M-4 5H1V7H-4Z" fill={colors[1]}/>
  </g>
}

function Player({ player, time, reduced }: { player: typeof players[number]; time: number; reduced: boolean }) {
  const rune = player.side < 0
  const index = rune ? 0 : 1
  const strikes = hits.filter(({rival}) => rival===index)
  const swing = Math.max(...strikes.map(({at}) => pulse(time,at-.12,.42)))
  const stagger = Math.max(...strikes.map(({at}) => pulse(time,at+.09,.31)))
  const [wx,wz] = actorAt(index,time)
  const [nx,nz] = actorAt(index,time+.08)
  const stride = reduced ? 0 : Math.sin(time*15)*Math.min(2.4,.22+Math.hypot(nx-wx,nz-wz)*18)
  const z = wz-stagger*.7
  const [x,y] = ground(wx,z,0)
  const fleeing = ease((time-88)/3)*(1-ease((time-103)/2))
  const lookingUp = ease((time-76)/2)*(1-ease((time-87)/2))
  const lowered = ease((time-105)/4)
  const scale = 38/(20-z)
  const [coat, bright, shade, skin, pants] = player.colors
  return <g transform={`translate(${x} ${y})`}>
    <ellipse rx={9*scale} ry={2.5*scale} fill="#151f1c" opacity=".55"/>
    <g transform={`translate(0 ${-Math.abs(stride)}) scale(${-player.side*scale} ${scale}) rotate(${player.side*(stagger*13+fleeing*12)})`} stroke="#19252e" strokeWidth=".55">
      <g transform={`translate(${stride*.6} ${-Math.max(0,stride)*.55})`}>
        <path d="M-5-12H0V0H-5Z" fill={pants}/><path d="M-6-5H0V0H-6Z" fill={coat}/><path d="M-6-5H-2V-3H-6Z" fill={bright}/>
      </g>
      <g transform={`translate(${-stride*.5} ${Math.min(0,stride)*.55})`}>
        <path d="M0-12H5V0H0Z" fill={pants}/><path d="M0-5H6V0H0Z" fill={shade}/><path d="M0-5H4V-3H0Z" fill={coat}/>
      </g>
      <path d="M-7-23H5L8-20V-11H-7Z" fill={coat}/>
      <path d="M4-22 8-20V-11H4Z" fill={shade}/>
      <path d="M-6-22H3V-19H1V-17H-3V-19H-6Z" fill={bright} stroke="none"/>
      <path d="M-6-14H4V-12H-6Z" fill={shade} stroke="none"/>
      <g transform={`rotate(${stride*-10} -6 -20)`}>
        <path d="M-10-22H-6V-11H-10Z" fill={coat}/><path d="M-10-22H-6V-19H-10Z" fill={bright}/><path d="M-10-13H-6V-10H-10Z" fill={skin}/>
      </g>
      <g transform={`rotate(${-28-swing*99+fleeing*24+lowered*24+stride*7} 6 -20)`}>
        <path d="M5-22H10V-10H5Z" fill={shade}/><path d="M5-22H10V-19H5Z" fill={bright}/><path d="M5-13H10V-10H5Z" fill={skin}/>
        <g transform="translate(9 -11) rotate(78) scale(.58)"><Sword colors={player.blade}/></g>
      </g>
      <g transform={`rotate(${18*fleeing-lookingUp*21-stagger*9} 0 -23)`}>
        <path d="M-7-33-3-36H6L9-33V-24L5-22H-7Z" fill={shade}/>
        <path d="M-7-33H5V-23H-7Z" fill={coat}/>
        <path d="M-7-33-3-36H6L5-33Z" fill={bright}/>
        <path d="M-5-29H4V-24H-5Z" fill={skin}/>
        <path d="M-4-28H-2V-26H-4ZM1-28H3V-26H1Z" fill="#1c2834" stroke="none"/>
        <path d="M-5-32H3V-30H-5Z" fill={bright} stroke="none"/>
      </g>
    </g>
    <g transform={`translate(0 ${-scale*36-7})`}>
      <rect x="-25" y="-17" width="50" height="19" rx="2" fill="#111b23" opacity=".94"/>
      <text x="0" y="-3" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontWeight="600" fontSize="13" fill="#f3f5ea">{player.name}</text>
    </g>
  </g>
}

function FirstPerson({ time, reduced }: { time: number; reduced: boolean }) {
  const swing = Math.max(...hits.map(({at,damage}) => pulse(time,at-(damage ? .12 : 0),.39)))
  const ready = ease(time/1.5)*(1-ease((time-108)/4))
  const sprint = Math.max(ease((time-27)/2)*(1-ease((time-39)/2)),ease((time-88)/2)*(1-ease((time-104)/2)))
  const apple = time>=45 && time<49
  const eat = apple && !reduced ? (Math.sin((time-45)*10)+1)*11 : 0
  const bob = reduced ? 0 : Math.sin(time*9)*(3+5*sprint)
  const gripX = 602-swing*183+sprint*40-(apple ? 49+eat : 0)
  const gripY = 377-swing*54+(1-ready)*27+sprint*36+bob-(apple ? 14+eat : 0)
  const damage = hits.reduce((total,hit) => total+(time>=hit.at+.11 ? hit.damage ?? 0 : 0),0)
  const hearts = Math.min(10,10-damage+Math.floor(clamp((time-46)/4)*5)-(time>=103.2 ? 1 : 0))
  return <g>
    <path d="M452 237h16m-8-8v16" fill="none" stroke="#142229" strokeWidth="3" opacity=".65"/>
    <path d="M452 237h16m-8-8v16" fill="none" stroke="#eff8ec" strokeWidth="1.3" opacity=".9"/>
    {swing>.15 && <path d="M304 267Q420 313 599 204Q550 274 431 294Q347 307 304 267Z" fill="#b7f5e0" opacity={swing*.49}/>}
    <g transform={`translate(${gripX} ${gripY}) rotate(${31-swing*112+sprint*15}) scale(4.2)`}>
      <path d="M-6 3H6L13 24 19 56H-1L-7 23Z" fill="#25565d" stroke="#10272e" strokeWidth="1"/>
      <path d="M-6 8H4L12 26 17 53H9L3 28-5 18Z" fill="#4bb0ab"/>
      <path d="M-6 15H4V19H-5ZM-3 23H7V27H-1Z" fill="#88d6c5"/>
      {apple ? <g transform="translate(-1 -3) rotate(-31)">
        <path d="M-9-15h5v2h7v-2h5v4h3v7H8v4H4v2h-8V0h-4v-4h-3v-7h2z" fill="#e9b84e" stroke="#59412d" strokeWidth="1"/>
        <path d="M-7-11h4v6h-4z" fill="#fff2a6"/><path d="M-1-14v-6h4v3h4" stroke="#809c4f" strokeWidth="2" fill="none"/>
      </g> : <Sword colors={diamond}/>}
      <path d="M-6 1H-2V6H4V10H-6L-8 7V3Z" fill="#bc9075" stroke="#38292d" strokeWidth=".5"/>
      <path d="M-6 2H-3V5H-6Z" fill="#f0bd92"/>
    </g>
    <g transform="translate(388 396)" shapeRendering="crispEdges">
      <rect x="-7" y="-14" width="158" height="69" rx="3" fill="#101b25" opacity=".81"/>
      {Array.from({length:10},(_,i) => <g key={i} transform={`translate(${i*14.5} 0)`}>
        <path d="M0-10H4V-8H8V-10H12V-4H10V-1H2V-4H0Z" fill={i<8 ? '#c3e2de' : '#4b656b'}/>
        <path d="M0 4H4V6H7V4H12V10H10V12H8V14H5V12H2V10H0Z" fill={i<hearts ? '#fc756e' : '#594956'} stroke="#231b27" strokeWidth="1"/>
        {i<hearts && <path d="M1 6H3V8H1Z" fill="#ffd0b6"/>}
      </g>)}
      {Array.from({length:5},(_,i) => <rect key={i} x={4+i*28} y="21" width="25" height="25" fill={i===(apple ? 1 : 0) ? '#294f59' : '#182633'} stroke={i===(apple ? 1 : 0) ? '#bbfff2' : '#596a72'} strokeWidth={i===(apple ? 1 : 0) ? 1.5 : 1}/>)}
      <g transform="translate(16 38) rotate(38) scale(.49)"><Sword colors={diamond}/></g>
      {time<49 && <path d="M43 28h6v2h3v8h-3v3h-6v-3h-3v-8h3z" fill="#dcae55"/>}
      <path d="M73 29h9v3h2v8H72v-8h1z" fill="#a88259"/>
    </g>
  </g>
}

function Scene({ time, reduced }: { time: number; reduced: boolean }) {
  const river = time>=27 && time<56
  const hit = time >= 103
  const waves = [{ at:94, x:582 },{ at:98.5,x:347 },{ at:103,x:460 }]
  const lastWave = waves.filter(({at})=>at<=time).at(-1)
  const impact = lastWave ? time-lastWave.at : 99
  const contact = Math.max(...hits.map(({at}) => pulse(time,at,.23)))
  const lastClash = hits.filter(({at}) => at<=time).at(-1)
  const sparkAge = time - (lastClash?.at ?? -1)
  const escape = ease((time-88)/2)*(1-ease((time-104)/1))
  const scan = ease((time-76)/5)*(1-ease((time-89)/3))
  const camera = reduced ? 0 : Math.sin(time*2)*5 + contact*8 + (impact < .9 ? Math.sin(impact*34)*(1-impact/.9)*12 : 0)
  const pan = time<27 ? -30+34*ease(time/9)+26*ease((time-19)/5) : river ? -44+72*ease((time-28)/12)-48*ease((time-46)/8) : 30*ease((time-56)/4)-53*ease((time-68)/5)+52*scan+escape*Math.sin(time*1.3)*19
  const lift = (reduced ? 0 : Math.sin(time*7)*(2+escape*4)) + 32*scan
  const zoom = 1+.13*ease(time/10)*(1-ease((time-26)/4))+.09*ease((time-56)/8)*(1-ease((time-77)/3))+.12*escape
  const cut = Math.max(...[27,56,105].map((t) => pulse(time,t-.32,.32)))
  return <svg viewBox="0 0 920 476" preserveAspectRatio="xMidYMid slice" role="img" aria-label="First-person Minecraft sword fight against two armored players, interrupted by falling TNT" className="absolute inset-0 h-full w-full">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#253052"/><stop offset=".43" stopColor="#947b98"/><stop offset=".64" stopColor="#edb987"/></linearGradient>
      <linearGradient id="bottom" x2="0" y2="1"><stop offset=".68" stopColor="#081322" stopOpacity="0"/><stop offset="1" stopColor="#081322" stopOpacity=".88"/></linearGradient>
      <radialGradient id="ember"><stop stopColor="#fff1c6"/><stop offset=".3" stopColor="#ffc187" stopOpacity=".9"/><stop offset="1" stopColor="#f47658" stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="920" height="476" fill="url(#sky)"/>
    {stars.map(({x,y,r,o},i) => <rect key={i} x={x} y={y} width={r*1.6} height={r*1.6} opacity={o} fill="#f7e8d9"/>)}
    <g shapeRendering="crispEdges">
      <path d="M-10 97h87v6h114v6h-48v5H-10zm537-19h103v4h57v6h-86v-3h-74zm178 56h105v-5h123v10H705zM220 152h115v4h37v5H220z" fill="#f1bec4" opacity=".28"/>
      <path d="M560 98h25v25h-25z" fill="#f8d4ad"/><path d="M560 98h25v5h-25zM579 109h6v14h-6z" fill="#ffedd0" opacity=".63"/>
      <path d="M0 198h56v-12h42v-17h29v-14h38v8h16v15h44v12h39v-10h27v-15h26v-12h30v17h36v13h45v15h55v-13h33v-16h40v-14h43v13h32v18h54v-12h33v-16h54v-14h46v15h24v15h44v17h38v96H0z" fill="#566075"/>
      <path d="M0 214h90v-13h17v-10h24v10h29v-14h23v15h49v14h55v-13h23v-8h15v8h34v16h123v-12h30v-11h35v10h44v10h80v-12h51v-12h32v-12h20v13h24v11h66v9h56v77H0z" fill="#415663"/>
    </g>
    <path d="M0 214h920v262H0z" fill="#435941"/>
    <g transform={`translate(${camera-pan+460*(1-zoom)} ${lift+237*(1-zoom)}) scale(${zoom})`}>
      <Landscape hit={hit} river={river}/>
      {river && <StoneGate/>}
      {[[-6,-1],[-3,4],[4,-1],[4,7],[-2.8,12]].map(([x,z],i) => {
        const [px,py] = ground(x,z,terrainHeight(x,z))
        return <g key={i} transform={`translate(${px} ${py})`}>
          <ellipse rx="19" ry="8" fill="#eeb272" opacity=".17"/>
          <path d="M-2 0v-17h4V0z" fill="#4b322a"/>
          <circle cy="-16" r="15" fill="url(#ember)" opacity=".54"/>
          <path d="M-3-20h6v7h-6z" fill="#ffab5f"/><path d="M-1-21h3v5h-3z" fill="#fff1a9"/>
        </g>
      })}
      {waves.flatMap(({at,x: center},wave) => [0,1,2,3,4,5,6].map((i) => {
        const progress = (time-at+4+i*.12)/(4+i*.12)
        if (time >= at || progress < 0) return null
        const endX = center+(i===0 ? 0 : (random(i+30)-.5)*130)
        const y = -42 + progress ** 1.45 * (271+(random(i+2)-.5)*31)
        const x = endX+(1-progress)*(random(i+65)-.22)*140
        return <g key={`${wave}/${i}`}>
          <ellipse cx={x} cy={y-4} rx="18" ry="26" fill="url(#ember)" opacity=".74"/>
          {Array.from({length:7},(_,j) => <rect key={j} x={x-5+random(j+i*12)*13} y={y-12-j*7} width={2+j%4} height={2+j%3} fill={j%2 ? '#ff9875' : '#ffe2a0'} opacity={.9-j*.1}/>)}
          <Block p={iso(x,y,i===0 ? 14 : 8+i%3)} x={-.5} z={-.5} h={.5} colors={tnt} detail="tnt"/>
        </g>
      }))}
      {time>=79 && time<88 && [0,1,2].map((i) => {
        const trail=clamp((time-79-i*.8)/7)
        return <path key={i} d={`M${567-i*19-trail*46} ${15+trail*94}l-15 37`} stroke="#ffb994" strokeWidth={i===0 ? 2.4 : 1.5} opacity={trail*.9}/>
      })}
      {lastWave && impact < 4 && <g opacity={1-impact/4}>
        <ellipse cx={lastWave.x} cy="234" rx={18+impact*77} ry={8+impact*17} fill="none" stroke="#ffd7a1" strokeWidth={2}/>
        <ellipse cx={lastWave.x} cy={226-impact*13} rx={65+impact*24} ry={54+impact*13} fill="url(#ember)"/>
        {Array.from({length:40},(_,i) => {
          const a = random(i+98)*Math.PI*2, v = 16+random(i+31)*60
          return <rect key={i} x={lastWave.x+Math.cos(a)*v*impact} y={234+Math.sin(a)*v*impact*.48-Math.sin(Math.min(impact/4,1)*Math.PI)*v} width={3+i%11} height={3+i%9} fill={['#ffd5a3','#ee936a','#8d6252','#675042'][i%4]}/>
        })}
      </g>}
      {players.map((player,index) => ({player,z:actorAt(index,time)[1]})).sort((a,b)=>a.z-b.z).map(({player}) => <Player key={player.name} player={player} time={time} reduced={reduced}/>)}
      {sparkAge<.42 && <g opacity={1-sparkAge/.42}>
        {Array.from({length:16},(_,i) => {
          const a = random(i+41)*Math.PI*2
          const dist = sparkAge*(90+random(i+71)*210)
          return <rect key={i} x={(lastClash?.rival===0 ? 429 : 499)+Math.cos(a)*dist} y={251+Math.sin(a)*dist} width={3+i%5} height={3+i%4} fill={i%3 ? '#ffce87' : '#fbfbe1'}/>
        })}
      </g>}
    </g>
    <rect width="920" height="476" fill="url(#bottom)" pointerEvents="none"/>
    {time>=56 && <rect width="920" height="476" fill="#1f2549" opacity={.23*ease((time-56)/39)}/>}
    <FirstPerson time={time} reduced={reduced}/>
    <rect width="920" height="476" fill="#080e19" opacity={Math.max(cut*.9,ease((time-116)/4)*.93)}/>
    <path d="M18 59V18h41m802 0h41v41M18 417v41h41m802 0h41v-41" fill="none" stroke="#d0d6d7" opacity=".63"/>
  </svg>
}

const buttonClass = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-[4px] border border-line bg-[#101e2f] text-[#d5e5f6] hover:border-signal hover:text-signal focus-visible:outline-signal'

export default function App() {
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [expanded, setExpanded] = useState(false)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const phase = chapters.reduce((active,chapter,i) => time>=chapter.start ? i : active,0)
  const subtitle = subtitles.find(([start,end]) => time>=start && time<end)?.[2]

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    if (!playing) return
    let previous = performance.now()
    let frame = 0
    const tick = (now: number) => {
      if (!reduced || now-previous >= 250) {
        const delta = (now-previous)/1000 * speed
        previous = now
        setTime((t) => Math.min(duration,t+delta))
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, speed, reduced])

  useEffect(() => { if (time >= duration && playing) setPlaying(false) }, [time, playing])

  const toggle = () => {
    if (time >= duration) setTime(0)
    setPlaying(!playing)
  }

  const fullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else if (expanded) {
      setExpanded(false)
    } else {
      try { await document.getElementById('viewport')?.requestFullscreen() }
      catch { setExpanded(true) }
    }
  }

  useEffect(() => {
    const sync = () => setExpanded(Boolean(document.fullscreenElement))
    const exit = (e: KeyboardEvent) => { if (e.key === 'Escape') setExpanded(false) }
    document.addEventListener('fullscreenchange', sync)
    window.addEventListener('keydown', exit)
    return () => { document.removeEventListener('fullscreenchange', sync); window.removeEventListener('keydown', exit) }
  }, [])

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_48%_0%,#101f32_0%,#080f1b_68%)]">
      <header className="border-b border-line bg-[#0a1220]">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-9 xl:px-14">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded border border-[#315675] bg-[#12263a] text-signal"><Icon name="orbit" size={22}/></span>
            <div className="text-[16px] font-bold tracking-[.15em]">BLOCK<span className="text-signal">/</span>ORBIT</div>
          </div>
          <div className="hidden items-center gap-2 font-mono text-[12px] tracking-[.13em] text-muted sm:flex"><span className="size-1.5 bg-signal shadow-[0_0_9px_#73e6ff]"/> ANIMATION LAB <span className="mx-2 text-[#6c8199]">/</span> SIMULATION 01</div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 pt-8 sm:px-9 sm:pt-10 xl:px-14">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2.5 font-mono text-[12px] font-semibold tracking-[.19em] text-signal"><span className="h-px w-6 bg-signal"/> UNSTABLE SMP–INSPIRED</p>
            <h1 className="text-[clamp(2.4rem,5vw,4.4rem)] leading-[.99] font-bold tracking-[-.064em]">Orbital TNT Cannon<span className="text-signal">.</span></h1>
            <p className="mt-3 text-[16px] text-muted">A first-person sword fight in the Overworld, interrupted by TNT from above.</p>
          </div>
          <div className="mb-0.5 flex items-center gap-2 rounded-[3px] border border-line bg-[#0f1c2c] px-3 py-2 font-mono text-[12px] tracking-[.1em] text-[#c0d5ea]"><Icon name="box" size={15}/> PVP SHORT FILM <span className="text-signal">/ {clock(duration)}</span></div>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_308px] xl:grid-cols-[minmax(0,1fr)_324px]">
          <section aria-label="Animation player" className="min-w-0 overflow-hidden rounded-[7px] border border-line bg-panel">
            <div className="flex h-11 items-center justify-between border-b border-line px-3 sm:px-4">
              <h2 className="flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[.12em] text-[#d4e6f7]"><Icon name="target" size={16}/> VALE’S POV</h2>
              <span className="font-mono text-[12px] tracking-[.1em] text-muted">CAM 01 <span className="hidden sm:inline">/ FIRST PERSON</span></span>
            </div>
            <div id="viewport" className={`isolate overflow-hidden bg-[#0a1522] ${expanded ? 'fixed inset-0 z-30 flex size-full items-center justify-center' : 'relative h-[clamp(295px,34vw,476px)]'}`}>
              <Scene time={time} reduced={reduced}/>
              <div className="absolute top-5 left-5 flex items-center gap-2 rounded-[3px] border border-[#477187] bg-[#0b1a2a]/95 px-2 py-1 font-mono text-[12px] tracking-[.09em] text-signal sm:top-7 sm:left-7"><span className={`size-1.5 ${playing ? 'bg-signal shadow-[0_0_8px_#73e6ff]' : 'border border-signal'}`}/>{playing ? 'PLAYING' : time >= duration ? 'COMPLETE' : time > 0 ? 'PAUSED' : 'STANDBY'}</div>
              {subtitle && <p className="pointer-events-none absolute inset-x-5 top-[20%] text-center sm:top-[12%]"><span className="inline-block rounded-[3px] bg-[#101a27]/95 px-3 py-1.5 font-mono text-[14px] font-medium text-[#f4ece0]">{subtitle}</span></p>}
              {time>=117 && <div className="pointer-events-none absolute inset-0 grid content-center gap-2 px-5 text-center"><p className="font-mono text-[12px] tracking-[.2em] text-signal">BLOCK/ORBIT</p><p className="text-[clamp(1.55rem,4vw,3rem)] font-bold tracking-tight">Orbital TNT Cannon</p><p className="font-mono text-[14px] text-muted">THE END</p></div>}
              <div className="absolute bottom-6 left-6 hidden font-mono text-[12px] tracking-[.11em] text-[#b4d0e3] sm:bottom-8 sm:left-8 sm:block">SECTOR 01 <span className="mx-1 text-signal">/</span> OVERWORLD</div>
              <button type="button" className={`${buttonClass} absolute right-5 bottom-5 bg-[#0b1a2a] sm:right-7 sm:bottom-7`} onClick={fullscreen} aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen'} title={expanded ? 'Exit fullscreen' : 'Fullscreen'}><Icon name={expanded ? 'collapse' : 'expand'}/></button>
            </div>
            <div className="border-t border-line p-3 sm:px-4 sm:py-3.5">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <button type="button" onClick={toggle} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[4px] bg-signal px-3 font-mono text-[13px] font-semibold text-[#081522] hover:bg-[#b0f2ff] sm:px-4" aria-label={playing ? 'Pause animation' : 'Play animation'}><Icon name={playing ? 'pause' : 'play'} size={16}/><span className="hidden sm:inline">{playing ? 'PAUSE' : time >= duration ? 'REPLAY' : 'PLAY'}</span></button>
                <button type="button" onClick={() => {setPlaying(false);setTime(0)}} className={buttonClass} aria-label="Reset animation" title="Reset animation"><Icon name="reset" size={17}/></button>
                <div className="relative flex min-h-11 min-w-0 flex-1 items-center">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 flex h-1 overflow-hidden rounded bg-[#32485f]"><div className="bg-signal" style={{width:`${time/duration*100}%`}}/></div>
                  {chapters.slice(1).map(({start}) => <span key={start} aria-hidden="true" className="pointer-events-none absolute h-2 w-px bg-[#a7bace]" style={{left:`${start/duration*100}%`}}/>)}
                  <input type="range" min="0" max={duration} step=".25" value={time} onChange={(e) => setTime(Number(e.target.value))} aria-label="Animation timeline" aria-valuetext={`${clock(time)} of ${clock(duration)}`} className="relative h-11 w-full min-w-0 cursor-pointer appearance-none bg-transparent focus-visible:outline-signal [&::-moz-range-thumb]:size-2.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-signal [&::-webkit-slider-thumb]:size-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-signal"/>
                </div>
                <span className="shrink-0 font-mono text-[12px] tabular-nums whitespace-nowrap text-muted sm:text-sm"><span className="text-[#e3f3ff]">{clock(time)}</span><span className="mx-1">/</span>{clock(duration)}</span>
                <select aria-label="Playback speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="min-h-11 max-w-[4rem] cursor-pointer rounded-[4px] border border-line bg-[#101e2f] px-1 font-mono text-[14px] text-[#d5e5f6] focus-visible:outline-signal sm:max-w-none sm:px-2">
                  <option value={.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option>
                </select>
              </div>
            </div>
          </section>

          <aside className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <section aria-labelledby="sequence-title" className="overflow-hidden rounded-[7px] border border-line bg-panel">
              <div className="flex h-11 items-center justify-between border-b border-line px-4">
                <h2 id="sequence-title" className="flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[.12em]"><span className="text-signal"><Icon name="layers" size={16}/></span> SCENE SEQUENCE</h2>
                <span className="font-mono text-[12px] text-muted">{pad(phase+1)} / {pad(chapters.length)}</span>
              </div>
              <ol className="grid gap-0.5 p-2.5 sm:grid-cols-1">
                {chapters.map((chapter,i) => <li key={chapter.name}>
                  <button type="button" aria-current={phase===i ? 'step' : undefined} onClick={() => setTime(chapter.start)} className={`group flex min-h-11 w-full items-center gap-2.5 rounded-[4px] border px-2 py-1.5 text-left hover:border-[#3c6c86] focus-visible:outline-signal ${phase===i ? 'border-[#315d75] bg-[#122c40]' : 'border-transparent'}`}>
                    <span className={`grid size-7 shrink-0 place-items-center rounded border font-mono text-[12px] ${phase===i ? 'border-[#4c9db8] bg-[#153d51] text-signal' : 'border-line bg-[#0f1c2c] text-muted'}`}>{pad(i+1)}</span>
                    <span className={`min-w-0 flex-1 text-[14px] leading-tight font-semibold ${phase===i ? 'text-[#e1f9ff]' : 'text-[#d2dfed]'}`}>{chapter.name}</span><span className="font-mono text-[12px] leading-tight text-muted">{clock(chapter.start)}</span>
                  </button>
                </li>)}
              </ol>
            </section>
            <section aria-labelledby="telemetry-title" className="overflow-hidden rounded-[7px] border border-line bg-panel">
              <div className="flex h-11 items-center justify-between border-b border-line px-4">
                <h2 id="telemetry-title" className="flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[.12em]"><span className="text-signal"><Icon name="pulse" size={16}/></span> FIELD NOTES</h2>
                <span className="size-1.5 rounded-full bg-signal shadow-[0_0_8px_#73e6ff]"/>
              </div>
              <dl className="divide-y divide-line px-4 font-mono text-[14px]">
                {[['Players',String(players.length+1)],['Equipped',time>=45 && time<49 ? 'Golden apple' : 'Diamond sword'],['Status',chapters[phase].status]].map(([label,value]) => <div key={label} className="flex min-h-10 items-center justify-between gap-2"><dt className="text-muted">{label}</dt><dd className={label==='Status' ? 'text-signal' : 'text-[#e0ebf7]'}>{value}</dd></div>)}
              </dl>
              <p className="min-h-14 border-t border-line px-4 py-2.5 text-[14px] leading-snug text-muted" aria-live="polite">{chapters[phase].description}</p>
            </section>
          </aside>
        </div>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line py-4 font-mono text-[12px] tracking-[.1em] text-muted">
          <span className="flex items-center gap-2"><span className="text-signal"><Icon name="orbit" size={15}/></span> BLOCK/ORBIT <span className="text-[#6f8aa4]">/</span> CINEMATIC SERIES</span>
          <span>01 <span className="text-[#6f8aa4]">/</span> ORBITAL TNT CANNON</span>
        </footer>
      </main>
    </div>
  )
}
