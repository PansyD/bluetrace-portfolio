const icons={
 box:'<path d="M4 14 24 5l20 9-20 10zM4 14v21l20 10 20-10V14M24 24v21M15 10l20 10v8"/>',
 people:'<circle cx="21" cy="16" r="6.2"/><path d="M8 40v-4a13 13 0 0 1 26 0v4zM33 11a5 5 0 0 1 0 10m4 5c4 1 7 5 7 10v2h-6"/>',
 scan:'<path d="M6 17V9a3 3 0 0 1 3-3h8m14 0h8a3 3 0 0 1 3 3v8m0 14v8a3 3 0 0 1-3 3h-8m-14 0H9a3 3 0 0 1-3-3v-8"/><path d="M15 24l6 6 13-14"/>',
 files:'<path d="M14 8V6h14l9 9v20h-4M8 13h16l8 8v21H8zM24 13v9h8M13 28h12m-12 6h9"/>',
 calendar:'<rect x="5" y="10" width="38" height="32" rx="5"/><path d="M14 5v10m20-10v10M5 21h38m-28 8h4m7 0h5m-16 7h4"/>',
 globe:'<circle cx="24" cy="24" r="17"/><ellipse cx="24" cy="24" rx="7" ry="17"/><path d="M7 24h34"/>',
 menu:'<path d="M7 16h34M7 31h34"/>',close:'<path d="m12 12 24 24m0-24L12 36"/>',
 prev:'<path d="m29 11-13 13 13 13"/>',next:'<path d="m19 11 13 13-13 13"/>',down:'<path d="m12 18 12 12 12-12"/>',
 mail:'<rect x="4" y="10" width="40" height="28" rx="4"/><path d="m6 13 18 13 18-13"/>',
 export:'<path d="M24 5v24m-10-9 10 10 10-10M6 30v9a3 3 0 0 0 3 3h30a3 3 0 0 0 3-3v-9"/>',
 tick:'<path d="m10 24 9 9 19-20"/>',print:'<path d="M13 18V6h22v12M13 35H6V18h36v17h-7M13 29h22v13H13z"/>',
 source:'<path d="M27 7h14v14m0-14L21 27M22 11H8v29h29V26"/>',arrow:'<path d="m12 10 14 14-14 14"/>',chat:'<path d="M40 25c0 8-7 14-16 14-3 0-5 0-8-2l-8 4 2-8a13 13 0 0 1-3-9c0-8 7-15 17-15s16 7 16 16Z"/>',shield:'<path d="m24 4 16 6v12c0 10-8 17-16 21-8-4-16-11-16-21V10z"/><path d="m16 23 6 6 11-13"/>'
};
export const icon=(name,cls="")=>'<svg class="icon '+cls+'" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||'')+'</svg>';
