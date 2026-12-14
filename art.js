const paths = {
  book:'<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  users:'<circle cx="9" cy="7.5" r="3.75"/><path d="M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1m0-16q6 3 0 7m2 3q4 1 4 6"/>',
  time:'<circle cx="12" cy="12" r="9.4"/><path d="M12 6.5v6l3.5 2"/>',
  chat:'<path d="M21.5 11c0 5-4.1 8-9.5 8a12 12 0 0 1-3-.4L3.5 21l.9-5.1a7 7 0 0 1-2-5c0-4.5 4.4-8 9.6-8s9.5 3.5 9.5 8Z"/><path d="M8 11h.1m4 0h.1m4 0h.1" stroke-width="2.8"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  join:'<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M2 12h13m-5-5 5 5-5 5"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6"/>',
  mute:'<path d="M9 5a3 3 0 0 1 6 0v5m-6 0v2a3 3 0 0 0 4 2.8M5 11a7 7 0 0 0 11.6 5.3M19 11l-.3 2M12 18v4m-3 0h6M2 2l20 20"/>',
  video:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4.5 16Q3 16 3 14V6q0-3 3-3h8q2 0 2 2"/>',
  back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10v.2"/>',
  crown:'<path d="M5 17 2 6l6 4 4-7 4 7 6-4-3 11Z" fill="#ffcf44"/><path d="M6 21h12"/>',
  eye:'<path d="M2 12Q12-4 22 12 12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
  edit:'<path d="m3 21 1-6L17 2l5 5L9 20Z M14 5l5 5"/>'
};
function icon(k,size=21){
 return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[k]}</svg>`
}
function avatar(num){
 const colors=['#c1acf8','#ffab8c','#a3daba','#ffd250','#91ccfb','#ffb3c9'];
 const ink='#191814', light='#fff7e1', dark=num%2===0;
 const eyes=dark?light:ink;
 return `<svg class="avatar" viewBox="0 0 48 48" aria-hidden="true" style="background:${colors[num]}">
  <g stroke="${ink}" stroke-linejoin="round" stroke-width="2" transform="rotate(${num%3*9-8} 24 28)">
   <path d="M7 32 9 12l10 7q5-1 10 0l10-7 2 20q1 12-17 12T7 32Z" fill="${dark?ink:light}"/>
   ${num===1?'<path d="M8 27l14 1 4-1h14q-1 15-13 9l-3-5q-12 12-16-4Z" fill="#191814"/>':
   `<g stroke="none" fill="${eyes}"><ellipse cx="17" cy="30" rx="4.5" ry="5"/><ellipse cx="31" cy="30" rx="4.5" ry="5"/></g>
   <path d="M18 28v3m14-3v3" stroke-linecap="round" stroke-width="3" stroke="${dark?ink:light}"/>`}
   <path d="m22 36 2 2 2-2z" fill="#fc7855" stroke="#fc7855"/>
   ${num===4?'<path fill="#ffce47" d="M12 20q0-12 12-12t12 12H12Zm16 0h15"/><path stroke="#fff8d0" d="M14 36q3 3 6 0m8 0q3 3 6 0"/>':''}
   ${num===2||num===5?'<path fill="#ef563d" d="m16 20 2-9 8 4 9-5v10l-8-2Z"/>':''}
  </g></svg>`
}
// Spot illustrations for the three seating arrangements
function deviceArt(index){
 const black='#191814', ivory='#fff9ea';
 const star=(x,y,s=1,c=ivory)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0-12Q1-2 10 0Q1 1 0 12Q-1 1-10 0Q-1-2 0-12Z"/>`
 const face=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-5-4v2m10-2v2M-5 3q5 7 10 0" fill="none" stroke-width="2.6"/></g>`
 const phone=(x,y,a,c)=>`<g transform="translate(${x} ${y}) rotate(${a})">
   <rect x="-15" y="-28" width="34" height="59" rx="6" fill="${black}"/>
   <rect x="-17" y="-29" width="34" height="58" rx="6" fill="${ivory}"/>
   <rect x="-13" y="-25" width="26" height="46" rx="3" fill="${c}" stroke-width="1.6"/>
   <path d="M-4-24h8q0 2-4 2t-4-2ZM-3 25h6"/>${face(0,-1)}</g>`;
 const art=[
  phone(36,48,-16,'#7aa5ff')+phone(80,46,13,'#ff7956')+star(55,14,.73,'#ffdb55')+'<path d="m7 26 6 4M13 17l4 6m86 4 5-5m-3 14 8-3"/>',
  phone(59,46,10,'#ffce47')+star(19,63,.76,'#ff7448')+star(98,24,.84,'#ad94ff')+'<path d="M36 13Q11 17 14 42m-7-8 7 9 7-10M81 78q25-3 23-28m-7 9 7-10 8 10" stroke-width="3.5"/>',
  `<g transform="rotate(-7 49 49)"><rect x="11" y="22" width="70" height="48" rx="6" fill="${ivory}"/><rect x="16" y="27" width="60" height="37" rx="2" fill="#b79af6"/>${face(46,46)}<path fill="${ivory}" d="M4 67h86l-4 7q-1 2-5 2H13q-4 0-5-2Z"/><path d="M37 70h19"/></g>`+ '<g transform="translate(22 11) scale(.82)">'+phone(83,56,14,'#86daba')+'</g>'+star(84,12,.78,'#ffcf43')+'<path d="m22 15-5-7m14 5-1-8m76 28 5-5"/>'
 ];
 return `<svg class="devices" viewBox="0 0 118 88" fill="none" stroke="${black}" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${art[index]}</svg>`
}
