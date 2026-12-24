export function draw(canvas, data, frame, opts) {
  const w = canvas.clientWidth, scale = devicePixelRatio
  canvas.width = w * scale
  canvas.height = canvas.clientHeight * scale
  const c = canvas.getContext('2d')
  c.scale(scale, scale)
  const ink = '#15494b', heat = '#a33e1b'
  function line(x,y,end,bottom,color,width=1) {
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(end,bottom)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function label(text,x,y,color=ink) {
    c.fillStyle = color
    c.fillText(text,x,y)
  }
  const { nodeAt, frames, x, state } = data
  const left = 38, right = w - 14
  const pos = i => left + (right-left)*(x[i]-x[nodeAt[7]])/(x[nodeAt[14]]-x[nodeAt[7]])
  const y = v => 103 - (v+80)*.71
  c.font = '12px system-ui'
  c.textAlign = 'right'
  for (const v of [0,-80]) {
    label(String(v),left-9,y(v)+4)
    line(left,y(v),right,y(v),'#c5d4cf')
  }
  label('mV',left-9,20)
  c.textAlign = 'center'
  const mid = 155
  line(0,mid,w,mid,ink,16)
  line(0,mid,w,mid,'#a9cac1',14)
  for (let n=7;n<=14;n++) {
    const a = pos(nodeAt[n])
    line(a,23,a,mid-9,'#d9e2de')
    label(String(n),a,202)
    if (n===14) break
    const b = pos(nodeAt[n+1])
    const gap = Math.min(7,(b-a)*.08)
    const bare = n===10 && opts.bare ? (b-a)*(.08+.16*opts.bare/49) : 0
    if (bare) {
      line(a+gap,mid,a+gap+bare,mid,heat,16)
      line(b-gap-bare,mid,b-gap,mid,heat,16)
    }
    const layers = n===10 ? Math.ceil(6*Math.sqrt(opts.myelin)) : 6
    for (let j=layers;j>0;j--) {
      const h = 8+j*3, inset = gap+bare+j*.55
      c.beginPath()
      c.roundRect(a+inset,mid-h,b-a-2*inset,2*h,Math.min(12,h,(b-a)*.14))
      c.fillStyle = j===1 ? '#b9d9cd' : '#d6e8df'
      c.fill()
      c.lineWidth = 1
      c.strokeStyle = '#37746f'
      c.stroke()
    }
  }
  label('Node',16,202)
  // Highest voltage reached at each point, so the place where the signal dies shows in a still picture too.
  if (!data.top) data.top = frames[0].v.map((_, i) => Math.max(...frames.map(f => f.v[i])))
  c.beginPath()
  for (let i=nodeAt[7];i<=nodeAt[14];i++) c.lineTo(pos(i),y(data.top[i]))
  c.strokeStyle = '#7d9a94'
  c.lineWidth = 1.5
  c.setLineDash([4,4])
  c.stroke()
  c.setLineDash([])
  const {v} = frames[frame]
  c.beginPath()
  for (let i=nodeAt[7];i<=nodeAt[14];i++) c.lineTo(pos(i),y(v[i]))
  c.strokeStyle = heat
  c.lineWidth = 2.5
  c.lineJoin = 'round'
  c.stroke()
  if (state==='lost') {
    const center = (left+right)/2
    line(center,168,center,204,heat,2)
    c.font = 'bold 14px system-ui'
    label('lost here',center,218,heat)
  }
}
