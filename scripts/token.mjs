// Подписывает токен MusicKit. Ключ приходит только из секретов GitHub, в логи и на сайт не попадает.
import {createPrivateKey, sign} from 'node:crypto';
import {writeFileSync} from 'node:fs';

const env = k => (process.env[k] || '').trim(), out = process.argv[2], origin = env('SITE_ORIGIN');
const stop = t => { console.log('::error::' + t); process.exit(1); };
const raw = env('MUSICKIT_KEY'), id = k => { const m = env(k).match(/\b[A-Z0-9]{10}\b/g); return m ? m.at(-1) : stop(`${k}: здесь должно быть 10 заглавных букв и цифр.`); };

if (!raw || !env('MUSICKIT_KEY_ID') || !env('APPLE_TEAM_ID')) {
  const no = ['MUSICKIT_KEY', 'MUSICKIT_KEY_ID', 'APPLE_TEAM_ID'].filter(k => !env(k));
  console.log('::warning::Не заданы секреты: ' + no.join(', ') + '. Сайт выйдет без входа через Apple Music.');
  writeFileSync(out, '{}');
} else {
  const kid = id('MUSICKIT_KEY_ID'), iss = id('APPLE_TEAM_ID');
  // Переносы строк и BEGIN/END при копировании часто теряются, поэтому берём только само тело ключа
  const body64 = raw.replace(/-+\s*(BEGIN|END)[^-]*-+/g, '').replace(/\\n|\s|["']/g, '');
  let key;
  try { key = createPrivateKey({key: Buffer.from(body64, 'base64'), format: 'der', type: 'pkcs8'}); }
  catch { stop(`MUSICKIT_KEY: это не похоже на полный ключ из файла .p8. Символов в теле: ${body64.length}, обычно около 200.`); }
  const b64 = x => Buffer.from(JSON.stringify(x)).toString('base64url'), iat = Math.floor(Date.now() / 1000) - 60, exp = iat + 170 * 86400; // Apple разрешает не больше полугода
  const body = b64({alg: 'ES256', kid, typ: 'JWT'}) + '.' + b64({iss, iat, exp, origin: [origin]});
  const token = body + '.' + sign('sha256', Buffer.from(body), {key, dsaEncoding: 'ieee-p1363'}).toString('base64url');
  writeFileSync(out, JSON.stringify({token, exp}));
  console.log(`::notice::Токен подписан. Key ID ${kid}, Team ID ${iss}, до ${new Date(exp * 1000).toISOString().slice(0, 10)}.`);
  try {
    const r = await fetch('https://api.music.apple.com/v1/catalog/us/search?term=music&types=songs&limit=1', {headers: {Authorization: 'Bearer ' + token, Origin: origin}});
    console.log(r.ok ? '::notice::Apple Music принял токен.' : `::warning::Apple Music не принял токен: ответ ${r.status}. Проверь, что Key ID от этого же ключа и ключ не отозван.`);
  } catch { console.log('::warning::Не удалось спросить Apple Music, принят ли токен.'); }
}
