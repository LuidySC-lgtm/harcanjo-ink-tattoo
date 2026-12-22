// Artes vetoriais originais com acabamento de esmalte e metal. Execute com Node.js.
const fs=require('node:fs'),path=require('node:path');
const destino=path.resolve(__dirname,'..');
const artes={
  pascoa:{cor:'#1b8989',luz:'#8ce1d4',forma:'M200 30 C149 30 103 117 103 185 C103 247 142 280 200 280 C258 280 297 247 297 185 C297 117 251 30 200 30Z',
    detalhe:'<path d="M111 145 Q133 123 155 145 T199 145 T243 145 T287 145 M107 185 Q130 164 153 185 T199 185 T245 185 T293 185 M122 230 Q145 210 168 230 T214 230 T260 230 T291 230"/><path d="m151 96 10-13 10 13-10 13z m40-20 10-13 10 13-10 13z m41 20 10-13 10 13-10 13z"/>'},
  carnaval:{cor:'#7750a3',luz:'#e0a4f7',forma:'M57 113 Q119 78 200 113 Q281 78 343 113 Q331 185 279 205 Q246 215 218 168 L200 151 182 168 Q154 215 121 205 Q69 185 57 113Z',
    detalhe:'<path d="M78 128 Q119 104 169 130 Q145 172 103 164Z M231 130 Q281 104 322 128 L297 164 Q255 172 231 130Z" fill="#101a1a"/><path d="M89 105 73 63 114 90 134 46 156 91 194 59 200 111 M311 105 327 63 286 90 266 46 244 91 206 59 200 111"/>'},
  maes:{cor:'#ae526c',luz:'#ffd0ce',forma:'M200 260 C169 235 94 188 94 123 C94 69 161 52 200 106 C239 52 306 69 306 123 C306 188 231 235 200 260Z',
    detalhe:'<path d="M200 235 C170 210 114 171 114 125 C114 88 161 79 200 125 C239 79 286 88 286 125 C286 171 230 210 200 235Z"/><path d="M200 196 C162 170 148 150 164 135 Q185 122 200 152 Q215 122 236 135 C252 150 238 170 200 196Z"/>'},
  namorados:{cor:'#a62f51',luz:'#ffadb5',forma:'M200 265 C171 240 88 188 88 119 C88 66 159 49 200 106 C241 49 312 66 312 119 C312 188 229 240 200 265Z',
    detalhe:'<path d="M113 117 Q127 84 155 92 M209 127 Q242 86 275 104 M120 176 Q151 209 200 241 Q250 207 280 172"/><path d="m200 138 8 13-8 13-8-13z"/>'},
  'sao-joao':{cor:'#ad5926',luz:'#ffcf75',forma:'M199 36 Q221 86 257 111 Q291 139 280 193 Q266 259 199 276 Q132 259 118 193 Q105 145 150 105 Q146 147 167 158 Q190 127 199 36Z',
    detalhe:'<path d="M201 247 Q145 221 153 177 Q161 193 176 196 Q198 174 206 135 Q235 170 248 196 Q257 225 201 247Z M200 233 Q176 214 192 191 Q202 203 211 199 Q227 217 200 233Z"/>'},
  pais:{cor:'#287b70',luz:'#92e0ca',forma:'M200 43 Q253 66 298 76 L292 164 Q283 232 200 278 Q117 232 108 164 L102 76 Q147 66 200 43Z',
    detalhe:'<path d="M200 62 Q246 83 279 90 L273 163 Q263 218 200 255 Q137 218 127 163 L121 90 Q154 83 200 62Z"/><path d="M146 153 Q163 132 184 150 Q194 163 200 167 Q206 163 216 150 Q237 132 254 153 Q238 187 216 185 Q203 184 200 173 Q197 184 184 185 Q162 187 146 153Z"/>'},
  halloween:{cor:'#a45320',luz:'#ffc36a',forma:'M190 63 Q187 43 211 33 L220 45 Q207 50 210 66 Q260 54 283 85 Q323 99 319 159 Q317 231 256 254 Q224 268 200 258 Q176 268 144 254 Q83 231 81 159 Q77 99 117 85 Q140 54 190 63Z',
    detalhe:'<path d="M151 75 Q105 149 151 246 M249 75 Q295 149 249 246 M184 69 Q163 155 185 255 M216 69 Q237 155 215 255"/><path d="m130 143 25-23 19 26z m96 3 19-26 25 23z M143 175 Q200 224 257 175 L242 206 Q200 239 158 206Z" fill="#14201c"/>'}
};
const ornamento='<path d="M24 176 Q45 131 80 155 Q98 169 76 181 Q60 187 58 173 Q58 160 72 163 M24 176 Q47 218 85 211 M376 176 Q355 131 320 155 Q302 169 324 181 Q340 187 342 173 Q342 160 328 163 M376 176 Q353 218 315 211"/>';
for(const [nome,a] of Object.entries(artes)) {
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 310"><defs>
  <linearGradient id="metal" x2=".85" y2="1"><stop stop-color="#fff3c3"/><stop offset=".22" stop-color="#bd8434"/><stop offset=".43" stop-color="#ffe7a3"/><stop offset=".56" stop-color="#9b6425"/><stop offset=".78" stop-color="#e4b65e"/><stop offset="1" stop-color="#754618"/></linearGradient>
  <radialGradient id="esmalte" cx=".32" cy=".23" r=".9"><stop stop-color="${a.luz}"/><stop offset=".36" stop-color="${a.cor}"/><stop offset="1" stop-color="#11221e"/></radialGradient>
  <pattern id="trama" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7 7 0" stroke="#e8d09c" stroke-opacity=".12" stroke-width="1"/></pattern>
  <clipPath id="recorte"><path d="${a.forma}"/></clipPath></defs>
  <g fill="none" stroke="url(#metal)" stroke-width="2.5" stroke-linecap="round">${ornamento}</g>
  <path d="${a.forma}" transform="translate(0 7)" fill="#14231d" stroke="#60451f" stroke-width="5"/>
  <path d="${a.forma}" fill="url(#esmalte)" stroke="url(#metal)" stroke-width="5" stroke-linejoin="round"/>
  <g clip-path="url(#recorte)"><path d="M50 25h300v260H50z" fill="url(#trama)"/>
  <g fill="none" stroke="url(#metal)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${a.detalhe}</g></g>
  <g fill="url(#metal)"><path d="m73 53 3 10 10 3-10 3-3 10-3-10-10-3 10-3z M327 54l3 10 10 3-10 3-3 10-3-10-10-3 10-3z"/><circle cx="49" cy="105" r="3"/><circle cx="351" cy="105" r="3"/></g></svg>`;
  fs.writeFileSync(path.join(destino,nome+'-tattoo.svg'),svg);
}
