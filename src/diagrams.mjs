// The gallery and the sketch paper use one diagram. Nothing is painted
// into the original image or the visitor's ink canvas.
export function overlay(d){
  const [x,y]=d.focus||[]
  const [width,height]=d.box||[100,100]
  return `<div class="diagram" aria-hidden="true" hidden>
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" focusable="false">
      ${d.focus?`<path class="horizon" d="M0 ${y}H100"/>
        ${d.lines.map(([sx,sy])=>`<path d="M${sx} ${sy}L${x} ${y}"/>`).join('')}`:
        `<path d="${d.main}"/><path class="horizon" d="${d.other}"/>`}
    </svg>
    ${d.focus?`<i style="left:${x}%;top:${y}%"></i>`:''}
  </div>`
}
