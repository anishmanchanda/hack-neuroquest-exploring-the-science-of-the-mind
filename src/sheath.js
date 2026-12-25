// Exaggerated cutaway for comparing the two simulated injuries. The copper
// core spans the whole diagram. Only the middle sheath retracts.
export function sheath(bare) {
  const id = 'gap' + bare
  const paint = name => 'url(#' + id + name + ')'
  const shade = (name, colors) => `<linearGradient id="${id+name}" x2="0" y2="1">
    ${colors.map(([at,c])=>`<stop offset="${at}%" stop-color="${c}"/>`).join('')}
  </linearGradient>`
  function wrap(a,b,r) {
    const rings = Array.from({length:Math.floor((r-12)/3)},(_,j) => {
      const h = 13 + j*3
      return `<ellipse cx="${a}" rx="${h*.42}" ry="${h}" fill="none" stroke="#357268" stroke-width=".8"/>`
    }).join('')
    return `<g transform="translate(0 49)">
      <path d="M ${a},${-r} H ${b} a ${r*.42} ${r} 0 0 1 0 ${2*r} H ${a}Z" fill="${paint('teal')}" stroke="#2c7368"/>
      <path d="M${a} ${-r*.58} Q${(a+b)/2} ${-r*.67} ${b} ${-r*.58}" stroke="#f2fff0" stroke-width="2" opacity=".64" fill="none"/>
      ${[4,9,14].map(d=>`<path d="M ${b-d},${-r+.4} a ${r*.42} ${r-.4} 0 0 1 0 ${2*r-.8}" fill="none" stroke="#214c43" opacity=".4"/>`).join('')}
      <ellipse cx="${a}" rx="${r*.42}" ry="${r}" fill="${paint('rim')}" stroke="#25645e"/>
      ${rings}
      <ellipse cx="${a}" rx="5.2" ry="12.5" fill="#584731"/>
      <path d="M${a-21} -11 H${a} a4.6 11 0 0 1 0 22 H${a-21}" fill="${paint('axon')}"/>
    </g>`
  }
  const inset = 116 + bare*2.55
  return `<svg viewBox="0 0 500 98" width="100%" aria-hidden="true"><defs>
    ${shade('teal',[[0,'#388176'],[15,'#96d1ba'],[32,'#cce9cf'],[57,'#6bb29f'],[85,'#338678'],[100,'#135752']])}
    ${shade('rim',[[0,'#d9f0d5'],[100,'#81b9a5']])}
    ${shade('axon',[[0,'#bc5e29'],[26,'#ffcd85'],[49,'#f9a559'],[83,'#d3682d'],[100,'#9f491f']])}
    </defs><path d="M0 38 H500 V60 H0Z" fill="${paint('axon')}"/>
    ${wrap(-35,85,34)}${wrap(inset,500-inset,26)}${wrap(415,535,34)}</svg>`
}
