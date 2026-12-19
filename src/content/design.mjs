// The annotations describe the original illustration, never a historical costume attribution.
export function design(name,idea,outfit,material,color,alt,swatches,exercise){
  const palette=swatches.split(' ').map(s=>['#'+s.slice(0,6),s.slice(6)])
  return {name,idea,outfit,material,color,alt,palette,exercise}
}
