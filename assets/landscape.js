// Project a mesh in strips, back to front, so each ridge hides lines behind it.
(() => {
  const svg = document.querySelector('#landscape');
  function point(u,v) {
    const hill = (a,b,w,d) => Math.exp(-(((u-a)/w)**2 + ((v-b)/d)**2));
    const height = 114*hill(.51,.28,.145,.28) + 70*hill(.77,.71,.16,.25)
      + 45*hill(.18,.50,.165,.30) - 40*hill(.46,.74,.17,.29)
      + 8*Math.sin(10*u+v*4) + 8*Math.cos(8*v+u*4);
    return [(22+460*u+154*v).toFixed(1),(123+67*v+10*u-height).toFixed(1)];
  }
  let mesh = '';
  const rows = 36, cols = 78;
  for (let j=0;j<rows;j++) {
    const back=[],front=[],edges=[];
    for (let i=0;i<=cols;i++) {
      back.push(point(i/cols,j/rows));
      front.push(point(i/cols,(j+1)/rows));
      edges.push('M'+back[i]+'L'+front[i]);
    }
    mesh += '<path fill="var(--paper)" stroke="none" d="M'+back.join('L')+'L'+[...front].reverse().join('L')+'Z"/>';
    mesh += '<path d="M'+back.join('L')+edges.join('')+(j===rows-1?'M'+front.join('L'):'')+'"/>';
  }
  const marks = [[.18,.5,'θ₀',-23,-12],[.51,.28,'ℒ(θ)',14,-4],[.48,.75,'θ*',8,35],[.77,.71,'',0,0]];
  let guides='', dots='';
  for (const [u,v,label,dx,dy] of marks) {
    const [x,y] = point(u,v);
    guides+='<path d="M'+x+' 16V236"/>';
    dots+='<g transform="translate('+x+' '+y+')"><circle r="7" fill-opacity=".13"/><circle r="3.4" stroke="var(--paper)" stroke-width="1.3"/><text x="'+dx+'" y="'+dy+'" font-size="15" font-style="italic" font-family="Georgia,serif">'+label+'</text></g>';
  }
  svg.innerHTML = '<g stroke="currentColor" opacity=".4" stroke-dasharray="3 4" fill="none">'+guides+'<path d="M34 88H617M80 188H650"/></g>'+
    '<g stroke="currentColor" opacity=".65"><path d="M50 45h10m-5-5v10 M582 48h10m-5-5v10 M80 210h10m-5-5v10 M615 126h10m-5-5v10"/></g>'+
    '<g stroke="currentColor" stroke-width=".78" stroke-linejoin="round" fill="none">'+mesh+'</g><g fill="currentColor">'+dots+'</g>';
})();
