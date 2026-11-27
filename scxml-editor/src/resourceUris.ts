/* Stage 75: platform-independent resource URI normalization shared by the
 * simulator host and the W3C harness. Keep this module free of VS Code APIs. */

function decoded(value:string):string {
  try { return decodeURIComponent(value); } catch { return value; }
}

function normalizeDrivePath(value:string):string {
  let pathValue=decoded(value).replace(/\\/g,'/');
  const match=/^\/?([A-Za-z]):(\/.*)?$/.exec(pathValue);
  if (!match) return pathValue;
  return `/${match[1].toUpperCase()}:${match[2]??'/'}`;
}

export function normalizeResourceUri(value:string):string {
  const raw=value.trim();
  if (!raw) return raw;
  const windowsPath=/^\/?[A-Za-z]:[\\/]/.test(raw);
  if (windowsPath) {
    const pathname=normalizeDrivePath(raw);
    return new URL(`file://${encodeURI(pathname).replace(/#/g,'%23').replace(/\?/g,'%3F')}`).toString();
  }
  if (/^file:/i.test(raw)) {
    try {
      const url=new URL(raw);
      if (url.protocol==='file:' && /^\/?[A-Za-z]:/.test(decoded(url.pathname))) {
        const pathname=normalizeDrivePath(url.pathname);
        return new URL(`file://${encodeURI(pathname).replace(/#/g,'%23').replace(/\?/g,'%3F')}`).toString();
      }
      return url.toString();
    } catch { return decoded(raw).replace(/\\/g,'/'); }
  }
  return decoded(raw).replace(/\\/g,'/');
}

export function resourceUriAliases(value:string):string[] {
  const aliases=new Set<string>();
  const add=(candidate:string|undefined):void=>{if(candidate)aliases.add(candidate);};
  add(value);
  add(decoded(value));
  const normalized=normalizeResourceUri(value);
  add(normalized);
  add(decoded(normalized));
  try {
    const url=new URL(normalized);
    if (url.protocol==='file:') {
      const pathname=normalizeDrivePath(url.pathname);
      add(pathname);
      add(pathname.replace(/^\/([A-Z]:)/,'$1'));
      const basename=pathname.substring(pathname.lastIndexOf('/')+1);
      add(basename);
      add(`file:${basename}`);
    }
  } catch {
    const slash=decoded(value).replace(/\\/g,'/');
    const basename=slash.substring(slash.lastIndexOf('/')+1);
    add(basename);
    add(`file:${basename}`);
  }
  return [...aliases];
}

export function addResourceAliases(resources:Map<string,string>,uri:string,content:string):void {
  for (const alias of resourceUriAliases(uri)) resources.set(alias,content);
}

export function findResource(resources:Map<string,string>,uri:string):string|undefined {
  for (const alias of resourceUriAliases(uri)) {
    const content=resources.get(alias);
    if (content!==undefined) return content;
  }
  return undefined;
}
