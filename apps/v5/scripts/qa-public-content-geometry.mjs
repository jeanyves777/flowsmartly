/** Below-fold regression check: collapsed copy and visible sibling text collisions. Optional Playwright QA runtime; no production dependency. */
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
const require = createRequire(process.env.PLAYWRIGHT_PACKAGE_JSON || new URL('../package.json', import.meta.url));
const { chromium } = require('playwright');
import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync(new URL('../docs/premium-pages/route-register.json', import.meta.url)));
const routes = process.env.QA_ROUTES ? process.env.QA_ROUTES.split(',') : reg.routes.filter(r => ['/platform/', '/company/', '/solutions/', '/resources/', '/education/'].some(x => r.route.startsWith(x)) || ['/pricing', '/product', '/resources'].includes(r.route)).map(r => r.route);
const out = process.env.QA_OUTPUT || path.join(tmpdir(), 'flowsmartly-content-geometry');
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
let rows = [];
await Promise.all((process.env.QA_WIDTHS ? process.env.QA_WIDTHS.split(',').map(Number) : [320, 390, 430, 1536]).map(async (width) => { const c = await b.newContext({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' }); const p = await c.newPage(); for (const route of routes) {
    try {
        await p.goto('http://127.0.0.1:' + (process.env.QA_PORT || '3000') + route, { waitUntil: 'networkidle' });
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(400);
        const rejected = p.getByRole('button', { name: 'Reject', exact: true });
        if (await rejected.isVisible())
            await rejected.click();
        await p.locator('[data-testid="public-page-scroll"]').evaluate(x => x.scrollTop = x.scrollHeight);
        await p.waitForTimeout(100);
        const findings = await p.evaluate(() => { const main = document.querySelector('main'); if (!main)
            return { error: 'no main' }; const textRects = e => { let result = []; const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while (n = walk.nextNode()) {
            if (!n.textContent.trim())
                continue;
            const el = n.parentElement;
            if (el.closest('[aria-hidden="true"],script,style,svg'))
                continue;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden')
                continue;
            const r = document.createRange();
            r.selectNodeContents(n);
            for (const x of r.getClientRects()) {
                let box = { x: x.x, y: x.y, right: x.right, bottom: x.bottom };
                let ancestor = el;
                while (ancestor && ancestor !== main) {
                    const ac = getComputedStyle(ancestor);
                    if (Number(ac.webkitLineClamp) > 0) {
                        const clip = ancestor.getBoundingClientRect();
                        box = { x: Math.max(box.x, clip.x), y: Math.max(box.y, clip.y), right: Math.min(box.right, clip.right), bottom: Math.min(box.bottom, clip.bottom) };
                    }
                    ancestor = ancestor.parentElement;
                }
                if (box.right - box.x > 5 && box.bottom - box.y > 5)
                    result.push({ ...box, text: n.textContent.trim().slice(0, 90) });
            }
        } return result; }; const collapsed = [], overlap = []; for (const parent of main.querySelectorAll('*')) {
            const cs = getComputedStyle(parent);
            if (cs.display !== 'flex' || cs.flexDirection !== 'column')
                continue;
            const children = [...parent.children].filter(x => !['absolute', 'fixed', 'sticky'].includes(getComputedStyle(x).position) && getComputedStyle(x).display !== 'none');
            for (const child of children) {
                const r = child.getBoundingClientRect();
                const texts = textRects(child);
                if (r.height < 2 && texts.length)
                    collapsed.push({ text: child.textContent.slice(0, 140), height: r.height, style: child.getAttribute('style'), parent: parent.getAttribute('style') });
            }
            for (let i = 0; i < children.length - 1; i++) {
                const a = textRects(children[i]), z = textRects(children[i + 1]);
                if (!a.length || !z.length)
                    continue;
                for (const r of a)
                    for (const s of z) {
                        const w = Math.min(r.right, s.right) - Math.max(r.x, s.x), h = Math.min(r.bottom, s.bottom) - Math.max(r.y, s.y);
                        if (w > 8 && h > 5) {
                            overlap.push({ first: r.text, second: s.text, w, h, parent: parent.getAttribute('style') });
                            break;
                        }
                    }
            }
        } return { collapsed: collapsed.slice(0, 15), overlap: overlap.slice(0, 25) }; });
        rows.push({ route, width, ...findings });
        if (findings.collapsed?.length || findings.overlap?.length)
            console.log(JSON.stringify(rows.at(-1)));
        fs.writeFileSync(out + '/sibling-geometry' + (process.env.QA_PORT || '3000') + '.json', JSON.stringify(rows, null, 2));
    }
    catch (e) {
        rows.push({ route, width, error: String(e) });
    }
} await c.close(); }));
await b.close();
console.log('CASES', rows.length, 'FAILURES', rows.filter(x => x.error || x.collapsed?.length || x.overlap?.length).length);
process.exitCode = rows.some(x => x.error || x.collapsed?.length || x.overlap?.length) ? 1 : 0;
