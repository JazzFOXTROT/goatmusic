// Подписывает токен MusicKit. Ключ приходит только из секретов GitHub и на сайт не попадает.
import {createPrivateKey, sign} from 'node:crypto';
import {writeFileSync} from 'node:fs';

const {MUSICKIT_KEY: key, MUSICKIT_KEY_ID: kid, APPLE_TEAM_ID: iss, SITE_ORIGIN: origin} = process.env, out = process.argv[2];
if (!key || !kid || !iss) {
  console.log('::warning::Секреты Apple Music не заданы: сайт выйдет без входа через Apple Music.');
  writeFileSync(out, '{}');
} else {
  const b64 = x => Buffer.from(JSON.stringify(x)).toString('base64url'), iat = Math.floor(Date.now() / 1000), exp = iat + 170 * 86400; // Apple разрешает не больше полугода
  const body = b64({alg: 'ES256', kid: kid.trim(), typ: 'JWT'}) + '.' + b64({iss: iss.trim(), iat, exp, origin: [origin]});
  const sig = sign('sha256', Buffer.from(body), {key: createPrivateKey(key.trim() + '\n'), dsaEncoding: 'ieee-p1363'}).toString('base64url');
  writeFileSync(out, JSON.stringify({token: body + '.' + sig, exp}));
  console.log('Токен готов, действует до ' + new Date(exp * 1000).toISOString().slice(0, 10));
}
