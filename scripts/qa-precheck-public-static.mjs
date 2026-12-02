#!/usr/bin/env node
/**
 * Focused check: `precheck-v5-routes.mjs --public-static` passes the apex as it is served today,
 * and fails, for the stated reason, on each way that ownership can be wrong.
 *
 * The fixtures are `nginx -T`-shaped dumps written here, with invented roots: the publish script
 * feeds the gate the real `nginx -T` output on the host, and no host value belongs in this repo.
 * The ALLOW fixture has the shape the gate must accept: several apex-named server blocks, one of which
 * listens on 443, no include inside it, /login and /register in a regex location rooted at the
 * portal (with /flowagent, the portal's FlowAgent app), /early-access in a regex location of the
 * marketing export, and /_expo/ as measured (#184 6240257505): `^~ /_expo/` under the portal root,
 * `try_files $uri @marketing_assets`, that named location under the marketing root as `$uri =404`.
 * It also carries a quoted
 * brace and a commented brace, so the parser has to tell structure from text.
 *
 * Usage: node scripts/qa-precheck-public-static.mjs --dist apps/v5/dist
 * Exit 0 only when every arm behaves as stated.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GATE = join(HERE, 'precheck-v5-routes.mjs');
const i = process.argv.indexOf('--dist');
const DIST = resolve(i > 0 ? process.argv[i + 1] : join(HERE, '..', 'apps', 'v5', 'dist'));

const MKT = '/srv/example/marketing/current';
const PORTAL = '/srv/example/portal/current';
const TF = 'try_files $uri $uri.html $uri/index.html =404;';

const ALLOW = `# configuration file /etc/nginx/nginx.conf:
user www-data;
events { worker_connections 768; }
http {
    log_format edge escape=json '{"t":"$time_iso8601","u":"$request_uri"}';
    include /etc/nginx/mime.types;
    include /etc/nginx/sites-enabled/*;
}

# configuration file /etc/nginx/mime.types:
types { text/html html; application/javascript js; }

# configuration file /etc/nginx/sites-enabled/apex:
server {
    listen 80;
    server_name flowsmartly.com www.flowsmartly.com;
    return 301 https://flowsmartly.com$request_uri;
}
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name flowsmartly.com;
    ssl_certificate /etc/ssl/example.pem; # a brace in a comment: {
    root ${MKT};
    #PORTAL_LOCATION
    location ~ ^/(login|register|flowagent)/?$ {
        root ${PORTAL};
        ${TF}
    }
    #EARLY_ACCESS_LOCATION
    location ~ ^/early-access/?$ {
        ${TF}
    }
    location ^~ /_expo/ { root ${PORTAL}; try_files $uri @marketing_assets; }
    location @marketing_assets {
        root ${MKT};
        try_files $uri =404;
    }
    location = /flow-ai { return 301 /flowagent; }
    location / {
        ${TF}
    }
    #SERVER_EXTRA
}
server {
    listen 127.0.0.1:8081;
    server_name flowsmartly.com;
    location / { return 404; }
}
`;

// The reviewed news reader, deliberately assembled as independent test data.
const NEWS = [['=', '/news'], ['^~', '/news/'], ['=', '/_news/feed.json'], ['=', '/_news/sitemap.xml']]
  .map(([modifier, route]) => `location ${modifier} ${route} {
    limit_except GET HEAD { deny all; }
    proxy_pass http://127.0.0.1:3230;
    proxy_set_header Host $host;
    proxy_set_header Authorization "";
    proxy_set_header Cookie "";
    proxy_hide_header Set-Cookie;
    proxy_read_timeout 30s;
  }`).join('\n');
const COMBINED = ALLOW.replace('#SERVER_EXTRA', NEWS);
const FIRST_PARTY = ALLOW.replace('#SERVER_EXTRA', NEWS.replaceAll(':3230;', ':3210;')
  .replace(/location = \/news \{[\s\S]*?\n {2}\}/, `location = /news { ${TF} }`)
  .replace(/location \^~ \/news\/ \{[\s\S]*?\n {2}\}/, `location ^~ /news/ { ${TF} }`)
  + `\n location = /news/article { limit_except GET HEAD { deny all; } proxy_pass http://127.0.0.1:3210; proxy_set_header Host $host; proxy_set_header Authorization ""; proxy_set_header Cookie ""; proxy_hide_header Set-Cookie; proxy_read_timeout 30s; }`);
const LEGACY_FLOW_AI = 'location = /flow-ai { return 301 /flowagent; }';
const STATIC_FLOW_AI = FIRST_PARTY.replace(LEGACY_FLOW_AI, `location = /flow-ai { ${TF} }`);
const REDIRECT_ACTIVE = FIRST_PARTY.replace(LEGACY_FLOW_AI,
  'location = /flow-ai { return 301 /platform/flowagent$is_args$args; }');


const PORTAL_LOC = /location ~ \^\/\(login\|register\|flowagent\)\/\?\$ \{[\s\S]*?\n {4}\}/;
const NAMED_LOC = /location @marketing_assets \{[\s\S]*?\n {4}\}/;
const PREVIOUS_LOC = `location @marketing_previous_assets {
    root /srv/example/marketing/previous;
    expires 1y;
    add_header Cache-Control "public, immutable" always;
    try_files $uri =404;
  }`;
const RETAINED_ASSETS = REDIRECT_ACTIVE.replace(NAMED_LOC,
  (loc) => `${loc.replace('try_files $uri =404;', 'try_files $uri @marketing_previous_assets;')}\n  ${PREVIOUS_LOC}`);
const EXPO_LOC = `location ^~ /_expo/ { root ${PORTAL}; try_files $uri @marketing_assets; }`;
const EARLY_LOC = /location ~ \^\/early-access\/\?\$ \{[\s\S]*?\n {4}\}/;
const MAIN_SERVER = /server \{\n {4}listen 443[\s\S]*?#SERVER_EXTRA\n\}/;

const work = mkdtempSync(join(tmpdir(), 'precheck-public-static-'));
let n = 0;
const gate = (dump, extra = {}) => {
  const conf = join(work, `dump-${(n += 1)}.conf`);
  writeFileSync(conf, dump);
  const args = [GATE, '--public-static', '--json', '--dist', extra.dist ?? DIST, '--conf', conf,
    '--marketing-root', MKT, '--portal-root', PORTAL, ...(extra.args ?? [])].filter((a) => a !== null);
  const r = spawnSync(process.execPath, args, { encoding: 'utf8' });
  let details = [];
  try {
    details = JSON.parse(r.stdout).results.filter((x) => !x.ok);
  } catch {
    /* refusals print no JSON */
  }
  return { status: r.status, failed: details.map((x) => x.name), details, stderr: r.stderr };
};

const results = [];
const arm = (name, ok, detail) => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
};
// `why`, when given, must match that check's detail: the reason, not only the check that failed.
const denies = (name, dump, mustFail, why) => {
  const r = gate(dump);
  const hit = r.details.find((f) => mustFail.test(f.name) && (!why || why.test(f.detail)));
  arm(`DENY ${name}`, r.status === 1 && Boolean(hit),
    `exit ${r.status}; ${hit && why ? `${hit.name} — ${hit.detail}` : `failed: ${r.failed.join(' | ') || r.stderr.trim()}`}`);
};
const CHAIN = /^\/_expo\/\* is looked up under the portal root, then the marketing root/;

try {
  const ok = gate(ALLOW);
  arm('ALLOW the current apex shape passes', ok.status === 0 && ok.failed.length === 0,
    `exit ${ok.status}${ok.failed.length ? `; failed: ${ok.failed.join(' | ')}` : ''}`);

  const combined = gate(COMBINED);
  arm('ALLOW final combined static + governed news routing', combined.status === 0 && combined.failed.length === 0,
    `exit ${combined.status}; failed: ${combined.failed.join(' | ')}`);
  const NEWS_CHECK = /uses the governed read-only news proxy/;
  const firstParty = gate(FIRST_PARTY);
  arm('ALLOW first-party marketing hub + core API article/feeds', firstParty.status === 0, `exit ${firstParty.status}; ${firstParty.failed.join(' | ')}`);
  for (const [name, edge] of [
    ['marketing release while the edge serves the compatibility stub', STATIC_FLOW_AI],
    ['marketing release after the edge redirects to the public overview', REDIRECT_ACTIVE],
    ['marketing release with previous Expo assets available', RETAINED_ASSETS],
  ]) {
    const r = gate(edge);
    arm(`ALLOW ${name}`, r.status === 0, `exit ${r.status}; ${r.failed.join(' | ')}`);
  }
  denies('the edge sends the old marketing URL to another host',
    REDIRECT_ACTIVE.replace('/platform/flowagent$is_args$args', 'https://example.invalid/platform/flowagent$is_args$args'),
    /^\/flow-ai serves the marketing stub/);
  denies('the public FlowAgent overview is served from the portal root',
    REDIRECT_ACTIVE.replace('location / {', `location = /platform/flowagent { root ${PORTAL}; ${TF} }\n location / {`),
    /every route of this export/, /\/platform\/flowagent: portal root/);
  denies('previous assets location missing', RETAINED_ASSETS.replace(PREVIOUS_LOC, ''), CHAIN, /does not exist/);
  denies('previous assets fetched from an unrelated root',
    RETAINED_ASSETS.replace('/srv/example/marketing/previous', PORTAL), CHAIN, /not rooted at the previous marketing release/);
  denies('previous assets fall back again',
    RETAINED_ASSETS.replace(PREVIOUS_LOC, PREVIOUS_LOC.replace('=404', '@another_location')),
    CHAIN, /@marketing_previous_assets is named fallback/);
  denies('previous assets redirect on missing files',
    RETAINED_ASSETS.replace(PREVIOUS_LOC, PREVIOUS_LOC.replace('expires 1y;', 'error_page 404 = /;')),
    CHAIN, /unexpected directive/);

  const ownershipDist = join(work, 'flowagent-ownership-dist');
  cpSync(DIST, ownershipDist, { recursive: true });
  const stub = join(ownershipDist, 'flow-ai', 'index.html');
  const originalStub = readFileSync(stub, 'utf8');
  writeFileSync(stub, originalStub.replace('0; url=/platform/flowagent', '0; url=/flowagent'));
  const badStub = gate(STATIC_FLOW_AI, { dist: ownershipDist });
  arm('DENY a stale refresh target even with a canonical link to the new overview', badStub.status === 1 &&
    badStub.failed.includes('/flow-ai stub redirects to /platform/flowagent'), `exit ${badStub.status}`);
  writeFileSync(stub, originalStub);
  const strayPortalPage = join(ownershipDist, 'flowagent.html');
  writeFileSync(strayPortalPage, '<!doctype html><p>Unexpected public copy</p>');
  const badOwner = gate(REDIRECT_ACTIVE, { dist: ownershipDist });
  arm('DENY a marketing export that republishes the portal path', badOwner.status === 1 &&
    badOwner.failed.includes('/flowagent is reserved for the V5 portal'), `exit ${badOwner.status}`);
  rmSync(strayPortalPage);
  rmSync(join(ownershipDist, 'platform', 'flowagent.html'), { force: true });
  rmSync(join(ownershipDist, 'platform', 'flowagent'), { recursive: true, force: true });
  const missingOverview = gate(REDIRECT_ACTIVE, { dist: ownershipDist });
  arm('DENY a marketing export missing the overview before redirects activate', missingOverview.status === 1 &&
    missingOverview.details.some((d) => /every expected route resolves/.test(d.name) && /\/platform\/flowagent/.test(d.detail)),
    `exit ${missingOverview.status}`);

  denies('first-party projection points back to storefront', FIRST_PARTY.replaceAll(':3210;', ':3230;'), NEWS_CHECK);
  denies('first-party projection allows POST', FIRST_PARTY.replaceAll('limit_except GET HEAD', 'limit_except GET HEAD POST'), NEWS_CHECK);
  denies('first-party projection passes credentials', FIRST_PARTY.replaceAll('Authorization "";', 'Authorization $http_authorization;'), NEWS_CHECK);
  denies('first-party hub silently proxies to a customer runtime', FIRST_PARTY.replace(`location = /news { ${TF} }`, 'location = /news { proxy_pass http://127.0.0.1:3230; }'), /every route of this export/);

  denies('news proxy points at another service', COMBINED.replaceAll(':3230;', ':3210;'), NEWS_CHECK, /proxy target/);
  denies('news proxy rewrites the request path', COMBINED.replaceAll(':3230;', ':3230/news/;'), NEWS_CHECK, /proxy target/);
  denies('news allows POST', COMBINED.replaceAll('limit_except GET HEAD', 'limit_except GET HEAD POST'), NEWS_CHECK, /method guard/);
  denies('news method guard missing', COMBINED.replaceAll('limit_except GET HEAD { deny all; }', ''), NEWS_CHECK, /method guard/);
  denies('news methods allow instead of deny', COMBINED.replaceAll('deny all;', 'allow all;'), NEWS_CHECK, /must deny all/);
  denies('news guard hides another nested directive', COMBINED.replaceAll('deny all;', 'deny all; if ($probe) { return 200; }'), NEWS_CHECK, /must deny all/);
  denies('news leaks owner authorization', COMBINED.replaceAll('Authorization "";', 'Authorization $http_authorization;'), NEWS_CHECK, /public headers/);
  denies('news passes owner cookies', COMBINED.replaceAll('Cookie "";', 'Cookie $http_cookie;'), NEWS_CHECK, /public headers/);
  denies('news no longer strips response cookies', COMBINED.replaceAll('proxy_hide_header Set-Cookie;', ''), NEWS_CHECK, /public headers/);
  denies('news nested rewrite outside the guard', COMBINED.replaceAll('proxy_read_timeout 30s;', 'if ($probe) { return 200; }'), NEWS_CHECK, /method guard/);
  denies('partial news rollout missing the feed proxy', COMBINED.replace('location = /_news/feed.json', 'location = /_else/feed.json'), NEWS_CHECK);
  denies('news wildcard has weaker precedence', COMBINED.replace('location ^~ /news/', 'location /news/'), NEWS_CHECK);
  denies('an exact override inside news', COMBINED.replace('location / {', 'location = /news/private { proxy_pass http://127.0.0.1:9999; }\n location / {'),
    /news namespace has no additional location overrides/);
  denies('news exception cannot permit proxies on an ordinary marketing route',
    COMBINED.replace('location ~ ^/early-access/?$ {', 'location ~ ^/early-access/?$ { proxy_pass http://127.0.0.1:3230;'),
    /^\/early-access is served from the marketing root/);
  const missing = join(work, 'missing-news-template');
  cpSync(DIST, missing, { recursive: true });
  rmSync(join(missing, 'news/article.html'), { force: true });
  rmSync(join(missing, 'news/article'), { recursive: true, force: true });
  const noTemplate = gate(COMBINED, { dist: missing });
  arm('DENY news proxy with a missing exported rendering template', noTemplate.status === 1 &&
    noTemplate.details.some((d) => /every expected route resolves/.test(d.name) && /news\/article/.test(d.detail)),
    `exit ${noTemplate.status}`);
  const rollback = gate(ALLOW);
  arm('ALLOW static routing on rollback after combined check', rollback.status === 0, `exit ${rollback.status}`);

  denies('/login proxied somewhere', ALLOW.replace(PORTAL_LOC, 'location ~ ^/(login|register|flowagent)/?$ { proxy_pass http://127.0.0.1:9999; }'),
    /^\/login is served by the V5 portal/);
  denies('/register funnelled to /early-access (the cutover-era rule)',
    ALLOW.replace('#PORTAL_LOCATION', 'location = /register { return 302 /early-access; }'), /^\/register is served by the V5 portal/);
  denies('/login and /register served by this export', ALLOW.replace(`root ${PORTAL};`, ''), /^\/login is served by the V5 portal/);
  denies('/early-access proxied to an old app', ALLOW.replace(EARLY_LOC, 'location ~ ^/early-access/?$ { proxy_pass http://v4_app; }'),
    /^\/early-access is served from the marketing root/);
  denies('marketing served from a fixed release, not the flipped link',
    ALLOW.replace(`root ${MKT};`, 'root /srv/example/marketing/releases/20260101T000000Z-1a2b3c4d;'), /^\/ is served from the marketing root/);
  denies('a section claimed by nothing static', ALLOW.replace('#SERVER_EXTRA', 'location ^~ /solutions/ { return 404; }'),
    /^\/solutions\/\* is served from the marketing root/);
  denies('/flowagent served by this export', ALLOW.replace('(login|register|flowagent)/?$ {', '(login|register)/?$ {'),
    /^\/flowagent is served by the V5 portal/);
  // The measured asset chain (#184 6240257505 / 6240292328): portal first, then this export.
  // Wrong root at either step, the marketing lookup lost, an unexpected chain, a hidden proxy.
  denies('/_expo/ first lookup under the marketing root (order reversed)',
    ALLOW.replace(EXPO_LOC, `location ^~ /_expo/ { root ${MKT}; try_files $uri @marketing_assets; }`),
    CHAIN, /starts at marketing root, not the portal root/);
  denies('/_expo/ fallback rooted at the portal, not the marketing export',
    ALLOW.replace(NAMED_LOC, `location @marketing_assets {\n        root ${PORTAL};\n        try_files $uri =404;\n    }`),
    CHAIN, /@marketing_assets is rooted at portal root, not the marketing root/);
  denies('/_expo/ marketing lookup replaced by return 404', ALLOW.replace(NAMED_LOC, 'location @marketing_assets { return 404; }'),
    CHAIN, /marketing lookup is lost: @marketing_assets is return 404/);
  denies('/_expo/ with no marketing lookup at all',
    ALLOW.replace(EXPO_LOC, `location ^~ /_expo/ { root ${PORTAL}; try_files $uri =404; }`),
    CHAIN, /marketing lookup is lost: portal root with no named fallback/);
  denies('/_expo/ falls back to another named location',
    ALLOW.replace(EXPO_LOC, `location ^~ /_expo/ { root ${PORTAL}; try_files $uri @elsewhere; }\n    location @elsewhere { root ${MKT}; try_files $uri =404; }`),
    CHAIN, /try_files is not "\$uri @marketing_assets"/);
  denies('/_expo/ fallback hides a proxy', ALLOW.replace(NAMED_LOC, 'location @marketing_assets { proxy_pass http://127.0.0.1:9999; }'),
    CHAIN, /@marketing_assets is proxy/);
  denies('/_expo/ fallback named but missing', ALLOW.replace(NAMED_LOC, ''), CHAIN, /does not exist/);
  denies('a marketing route may not use the asset fallback',
    ALLOW.replace('location ~ ^/early-access/?$ {\n        try_files $uri $uri.html $uri/index.html =404;', 'location ~ ^/early-access/?$ {\n        try_files $uri $uri.html @marketing_assets;'),
    /^\/early-access is served from the marketing root/, /^named fallback$/);
  denies('two apex servers on 443', ALLOW.replace(MAIN_SERVER, (m) => `${m}\n${m}`), /^exactly one apex server block listens on 443/);
  denies('an include inside the apex 443 server', ALLOW.replace('#SERVER_EXTRA', 'include /etc/nginx/snippets/more.conf;'),
    /^the apex 443 server has no include/);
  denies('a server-level if the emulation cannot see through',
    ALLOW.replace('#SERVER_EXTRA', 'if ($http_x_probe) { return 403; }'), /^nothing at server level/);
  denies('unbalanced braces', ALLOW.replace('location / {', 'location / { {'), /^loaded config parses/);

  const empty = mkdtempSync(join(work, 'empty-dist-'));
  const ex = gate(ALLOW, { dist: empty });
  arm('DENY the export half still runs (empty dist)', ex.status === 1 && ex.failed.some((f) => /^every expected route resolves/.test(f)),
    `exit ${ex.status}; failed: ${ex.failed.slice(0, 2).join(' | ')}`);

  for (const [name, extra] of [
    ['--skip-conf', ['--skip-conf']],
    ['--skip-export', ['--skip-export']],
  ]) {
    const r = gate(ALLOW, { args: extra });
    arm(`REFUSE --public-static with ${name}`, r.status === 2 && /skips neither/.test(r.stderr), `exit ${r.status}`);
  }
  {
    const r = spawnSync(process.execPath, [GATE, '--public-static', '--dist', DIST, '--marketing-root', MKT, '--portal-root', PORTAL], { encoding: 'utf8' });
    arm('REFUSE --public-static without --conf (no repo fallback)', r.status === 2 && /never falls back/.test(r.stderr), `exit ${r.status}`);
  }
  {
    const conf = join(work, 'allow.conf');
    writeFileSync(conf, ALLOW);
    const r = spawnSync(process.execPath, [GATE, '--public-static', '--dist', DIST, '--conf', conf, '--marketing-root', MKT], { encoding: 'utf8' });
    arm('REFUSE --public-static without --portal-root', r.status === 2 && /--portal-root/.test(r.stderr), `exit ${r.status}`);
  }
  {
    const r = gate(ALLOW);
    const leaked = JSON.stringify(r).includes(PORTAL) || JSON.stringify(r).includes(MKT);
    const all = spawnSync(process.execPath, [GATE, '--public-static', '--dist', DIST, '--conf', join(work, 'allow.conf'),
      '--marketing-root', MKT, '--portal-root', PORTAL], { encoding: 'utf8' });
    arm('the roots are never printed', !leaked && !all.stdout.includes(PORTAL) && !all.stdout.includes(MKT), '');
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed}/${results.length} arms behaved as stated`);
process.exit(failed === 0 ? 0 : 1);
