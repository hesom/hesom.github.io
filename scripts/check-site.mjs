import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { parse } from 'parse5';
import { languages, home, studies, urlFor } from '../src/data/studies.ts';
import { publications, studyLabel, code, github, linkedin, scholar, references, figureSources } from '../src/data/publications.ts';
import { cvPaths } from '../src/data/cv.ts';
import { l2s } from '../src/data/copy.ts';
import { methods } from '../src/data/methods.ts';
import { depthScores, houseScores, flowScores, memorial, renderingColor, renderingDepth, sensorScores, tasks } from '../src/data/measurements.ts';

const directory = resolve(process.argv[2] || 'dist');
if (!existsSync(directory)) throw new Error('Run npm run build first.');
const files = readdirSync(directory, { recursive: true }).map(name => name.split(sep).join('/'));
const base = 'https://local.invalid';
const problems = new Set();
const check = (ok, message) => { if (!ok) problems.add(message); };
const pages = new Map();
const links = [];
const titles = new Set();
const descriptions = new Set();
const permittedPdfs = Object.values(cvPaths).map(path => path.slice(1));
const permittedLinks = new Set([
  l2s.url,
  ...Object.values(publications).map(p => p.url), ...Object.values(code), github, linkedin, scholar, ...Object.values(references),
]);

function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes || []) yield* elements(child);
}
function content(node) {
  return node?.value ?? (node?.childNodes || []).map(content).join('');
}
function attribute(node, key) {
  return node?.attrs.find(a => a.name === key)?.value;
}
// Read the actual deployment prefix so check:site also works on a saved Pages build.
const homeNodes = [...elements(parse(readFileSync(join(directory, 'index.html'), 'utf8')))];
const deployment = new URL(attribute(homeNodes.find(n => attribute(n, 'property') === 'og:url'), 'content'));
const mount = deployment.pathname.replace(/\/$/, '');
const publicUrl = path => deployment.origin + mount + path;
const localBuild = deployment.hostname === 'localhost';
check(localBuild || deployment.protocol === 'https:', 'Expected an HTTPS deployment URL');

function checkMetadata(path, lang, study, tags, title, description) {
  const meta = key => attribute(tags('meta').find(n =>
    (attribute(n, 'property') || attribute(n, 'name')) === key), 'content');
  const image = '/social/' + lang + '/' + (study?.id ?? 'home') + '.png';
  const pageUrl = publicUrl(path);
  check(meta('og:url') === pageUrl && meta('og:type') === (study ? 'article' : 'website'), path + ' invalid Open Graph page');
  check(meta('twitter:card') === 'summary_large_image', path + ' missing large image card');
  for (const prefix of ['og:', 'twitter:']) {
    check(meta(prefix + 'title') === title && meta(prefix + 'description') === description &&
      meta(prefix + 'image') === publicUrl(image) && meta(prefix + 'image:alt'), path + ' check ' + prefix + ' metadata');
  }
  const png = readFileSync(join(directory, image));
  check(png.toString('ascii', 1, 4) === 'PNG' && png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630,
    path + ' expected a 1200 × 630 PNG');
  const json = tags('script').find(n => attribute(n, 'type') === 'application/ld+json');
  const data = JSON.parse(content(json));
  check(data['@context'] === 'https://schema.org' && data['@type'] === (study ? 'Article' : 'ProfilePage') &&
    data.url === pageUrl && data.inLanguage === lang && data.image === publicUrl(image), path + ' invalid JSON-LD page');
  const person = study ? data.author : data.mainEntity;
  check(person?.['@type'] === 'Person' && person.name === 'Hendrik Sommerhoff' &&
    [linkedin, github, scholar].every(url => person.sameAs.includes(url)), path + ' invalid JSON-LD profile');
  const papers = study ? [publications[study.id]] : Object.values(publications);
  const citations = [data.citation].flat();
  check(papers.every(p => citations.some(c => c?.url === p.url && c.name === p.title)), path + ' missing JSON-LD citation');
}

function cssUrls(text, path) {
  for (const match of text.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/g)) {
    links.push({ path, value: match[1], kind: 'css' });
  }
}

function checkMethod(path, lang, id, nodes) {
  const method = methods[id];
  const section = nodes.find(n => attribute(n, 'id') === 'method');
  if (!section) return check(false, path + ' missing method');
  const parts = [...elements(section)];
  const steps = parts.filter(n => n.tagName === 'li');
  check(content(section).includes(method.heading[lang]) &&
    parts.some(n => attribute(n, 'href') === method.source), path + ' check method heading and source');
  check(steps.length === method.steps.length, path + ' missing method steps');
  if (id === 'energy') {
    check(parts.some(n => attribute(n, 'id') === 'projection') &&
      parts.some(n => attribute(n, 'type') === 'range' && attribute(n, 'id') === 'component'),
      path + ' missing projection example');
  }
  for (const [i, step] of method.steps.entries()) {
    const item = steps[i];
    if (!item) continue;
    const display = [...elements(item)].find(n => attribute(n, 'class') === 'equation');
    const math = display ? [...elements(display)] : [];
    const prose = [...elements(item)].filter(n => n.tagName === 'p' || n.tagName === 'h3');
    check(content(item).includes(step[lang].title) && prose.every(n => !content(n).includes('$')) &&
      math.some(n => n.tagName === 'math') &&
      math.some(n => n.tagName === 'annotation' && content(n).trim() === step.equation.trim()),
      path + ' check method step ' + (i + 1) + ' and its typeset equation');
  }
}

// Compare the actual static HTML with the reviewed measurements. This catches
// swapped columns, missing rows, localization errors and incorrect chart scales.
function checkResults(path, lang, id, result) {
  if (!result) return check(false, path + ' missing results');
  const all = (root, tag) => [...elements(root)].filter(n => n.tagName === tag);
  const labels = (root, tag) => all(root, tag).map(n => content(n).trim());
  const compare = (name, displayed, expected) => {
    check(JSON.stringify(displayed) === JSON.stringify(expected), path + ' check ' + name);
  };
  const decimal = (n, digits = 2) => n.toFixed(digits).replace('.', lang === 'de' ? ',' : '.');
  const tables = all(result, 'table');
  if (id === 'flow') {
    const of = lang === 'de' ? ' von ' : ' of ';
    const totals = [];
    for (const metric of ['psnr', 'ssim']) {
      for (const dataset of new Set(flowScores.map(row => row.dataset))) {
        const label = dataset + ' · ' + (metric === 'psnr' ? 'PSNR (dB)' : 'SSIM');
        const table = tables.find(t => labels(t, 'caption')[0] === label);
        if (!table) { check(false, path + ' missing ' + label); continue; }
        const rows = flowScores.filter(row => row.dataset === dataset);
        totals.push(rows.filter(row => row[metric][0] >= row[metric][1]).length + of + rows.length);
        compare(label + ' tasks', labels(table, 'th').slice(3), rows.map(row => tasks[row.task][lang]));
        compare(label + ' scores', labels(table, 'span'),
          rows.flatMap(row => row[metric].map(value => decimal(value, metric === 'psnr' ? 2 : 3))));
        compare(label + ' best alternatives', all(table, 'tr').slice(1).map(row => labels(row, 'small')),
          rows.map(row => row.other[metric]));
        compare(label + ' highlighted scores', labels(table, 'strong'),
          rows.map(row => decimal(Math.max(...row[metric]), metric === 'psnr' ? 2 : 3)));
      }
      const wins = flowScores.filter(row => row[metric][0] >= row[metric][1]).length;
      check(wins === (metric === 'psnr' ? 7 : 5) && flowScores.length === 10, path + ' check Table 1 and 2 counts for ' + metric);
      totals.push(wins + of + flowScores.length);
    }
    compare('best-score counts', tables[0] && labels(tables[0], 'td'), totals);
    compare('overall FlowADMM counts', tables[0] && labels(tables[0], 'strong'),
      ['7', '5'].map(n => n + of + '10'));
  }
  if (id === 'energy') {
    compare('House thresholds', labels(result, 'th').slice(3), houseScores.map(row => row.beta.toLocaleString(lang)));
    compare('House PSNR', labels(result, 'td'), houseScores.flatMap(row => [decimal(row.deblur), decimal(row.upscale)]));
    for (const [i, task] of ['deblur', 'upscale'].entries()) {
      const column = all(result, 'tr').slice(1).map(row => all(row, 'td')[i]);
      compare('highest House PSNR for ' + task, column.flatMap(cell => labels(cell, 'strong')),
        [decimal(Math.max(...houseScores.map(row => row[task])))]);
    }
  }
  if (id === 'rendering') {
    check(tables.length === 3 && !all(result, 'dl').length, path + ' expected PSNR, MAE and RMSE tables');
    const metricControls = all(result, 'input').filter(input => attribute(input, 'name') === 'depth-metric');
    compare('depth metric controls', metricControls.map(input => attribute(input, 'value')), ['MAE', 'RMSE']);
    check(all(result, 'a').some(a => attribute(a, 'href') === publications.rendering.url && content(a).includes('1834')),
      path + ' missing journal source for Tables 1 and 2');
    const color = tables.find(t => attribute(t, 'class') === 'render-color');
    if (!color) return check(false, path + ' missing color results');
    compare('Table 2 columns', labels(color, 'th').slice(0, 4), [lang === 'de' ? 'Szene' : 'Scene', 'Basic', 'EWA', 'A-buffer']);
    compare('color datasets', labels(color, 'th').slice(4), renderingColor.map(row => row.scene));
    compare('Table 2 PSNR', labels(color, 'td'),
      renderingColor.flatMap(row => [decimal(row.basic), decimal(row.ewa), decimal(row.binned)]));
    compare('best PSNR per scene', labels(color, 'strong'),
      renderingColor.map(row => decimal(Math.max(row.basic, row.ewa, row.binned))));
    check(content(color).includes('PSNR') && content(color).includes('dB'), path + ' missing PSNR unit');
    for (const [i, metric] of ['MAE', 'RMSE'].entries()) {
      const depth = tables.find(t => attribute(t, 'class') === 'render-' + metric);
      if (!depth) { check(false, path + ' missing ' + metric); continue; }
      compare('Table 1 ' + metric + ' columns', labels(depth, 'th').slice(0, 4), ['k', 'Opaque', 'EWA', 'A-buffer']);
      compare(metric + ' noise levels', labels(depth, 'th').slice(4), renderingDepth.map(row => decimal(row.k, 1)));
      compare('Table 1 ' + metric, labels(depth, 'td'),
        renderingDepth.flatMap(row => [decimal(row.opaque[i]), decimal(row.ewa[i]), decimal(row.binned[i])]));
      compare('lowest ' + metric + ' per noise level', labels(depth, 'strong'),
        renderingDepth.map(row => decimal(Math.min(row.opaque[i], row.ewa[i], row.binned[i]))));
      check(content(depth).includes('Fireplace Room · ' + metric + ' in cm'), path + ' incorrect depth scene or units');
    }
  }
  if (id === 'sensors' || id === 'depth') {
    const sensor = id === 'sensors';
    const entries = sensor
      ? sensorScores.map(row => [row.size, row.uniform, row.curvilinear, row.rectangular])
      : depthScores.map(row => [row.network + ' · ' + tasks[row.task][lang], row.initial, row.refined]);
    const unit = sensor ? (lang === 'de' ? ' %' : '%') : ' cm';
    const maximum = sensor ? 4 : 5;
    const scales = all(result, 'div').filter(n => attribute(n, 'class') === 'scale');
    const axis = sensor ? ['0', '1', '2', '3', '4'] : ['0', (maximum / 2).toLocaleString(lang) + unit, maximum + unit];
    check(tables.length === entries.length, path + ' wrong number of comparisons');
    if (sensor) {
      compare('published sensor resolutions', labels(result, 'option').map(label => label.replace(/ pixels?$/i, '')),
        ['128 × 64', '256 × 128', '512 × 256']);
      check(all(result, 'a').some(a => attribute(a, 'href') === references.sensorTable),
        path + ' missing sensor resolution study source');
    }
    for (const [i, [title, ...values]] of entries.entries()) {
      const table = tables[i];
      if (!table) continue;
      check(labels(table, 'caption')[0]?.startsWith(title), path + ' check caption ' + title);
      const best = sensor ? Math.max(...values) : Math.min(...values);
      const bars = sensor ? values.slice(1).map(v => v - values[0]) : values;
      const cells = values.map(v => {
        const score = decimal(v) + unit;
        if (!sensor) return [score];
        const gain = v - values[0];
        return [score, (gain > 0 ? '+' : '') + decimal(gain)];
      });
      compare(title + ' values', labels(table, 'td'), cells.flat());
      compare(title + ' best values', labels(table, 'strong'), cells.filter((_, j) => values[j] === best).flat());
      const widths = all(table, 'span').map(n => attribute(n, 'style')).filter(Boolean)
        .map(style => Number.parseFloat(style.match(/width:\s*([\d.]+)%/)?.[1]).toFixed(2));
      compare(title + ' bars', widths, bars.map(v => (v / maximum * 100).toFixed(2)));
      compare(title + ' axis', scales[i] && labels(scales[i], 'span'), axis);
    }
  }
}

function checkFigures(path, lang, id, nodes) {
  const withClass = cls => nodes.filter(n => attribute(n, 'class')?.split(' ').includes(cls));
  const sources = withClass('figure-source');
  const expected = id === 'rendering' ? ['tableScene', 'tableScene', 'rendering', 'rendering', 'dragon']
    : id === 'sensors' ? ['sensors', 'pipeline'] : [id || 'dragon'];
  check(sources.length === expected.length, path + ' incorrect number of figure references');
  for (const [i, key] of expected.entries()) {
    const source = figureSources[key];
    const label = (lang === 'de' ? 'Abb. ' : 'Fig. ') + source.number;
    check(attribute(sources[i], 'href') === source.url && content(sources[i]).trim().startsWith(label),
      path + ' check figure link for ' + key);
  }
  const panels = withClass('published-panel');
  const dividers = withClass('slide-tools').flatMap(tools =>
    [...elements(tools)].filter(n => n.tagName === 'input' && attribute(n, 'type') === 'range'));
  const pairs = id === 'energy' ? 0 : id === 'rendering' ? 4 : 1;
  check(panels.length === pairs * 2 && dividers.length === pairs, path + ' check panels and dividers');
  check(!withClass('view-mode').length && !withClass('figure-credit').length, path + ' obsolete figure controls');
  if (id === 'energy') check(withClass('energy-plot').length === 1, path + ' missing published plot');
  for (const panel of panels) {
    const image = [...elements(panel)].find(n => n.tagName === 'img');
    check(attribute(image, 'alt')?.trim(), path + ' missing panel description');
  }
  const imagesIn = node => [...elements(node)].filter(n => n.tagName === 'img')
    .map(n => attribute(n, 'src')?.split('/').pop()?.split('.')[0]);
  if (id === 'sensors') {
    const pipeline = nodes.find(n => attribute(n, 'id') === 'figure');
    check(pipeline && imagesIn(pipeline).join() === 'sensor-pipeline' &&
      ![...elements(pipeline)].some(n => n.tagName === 'input'), path + ' expected a static pipeline diagram');
    check(panels.flatMap(imagesIn).join() === 'sensor-uniform,sensor-learned',
      path + ' check the street segmentation comparison');
    const article = nodes.find(n => n.tagName === 'article');
    check(!/(129\s*×\s*65|257\s*×\s*129|513\s*×\s*257)/.test(content(article)),
      path + ' obsolete sensor dimensions');
  }
  if (id === 'rendering') {
    const scenes = {
      table: ['table-color-ewa', 'table-color-a-buffer', 'table-error-ewa', 'table-error-a-buffer'],
      memorial: ['memorial-color-ewa', 'memorial-color-a-buffer', 'memorial-depth-ewa', 'memorial-depth-a-buffer', 'memorial-scale'],
      dragon: ['dragon-00', 'dragon-05', 'dragon-10', 'dragon-20'],
    };
    const jumps = withClass('study-index').flatMap(nav => [...elements(nav)].filter(n => n.tagName === 'a'));
    check(jumps.map(a => attribute(a, 'href')).join() === '#table,#method,#results,#memorial,#dragon,' + publications.rendering.url,
      path + ' check scene navigation');
    for (const [key, names] of Object.entries(scenes)) {
      const scene = nodes.find(n => attribute(n, 'id') === key);
      check(scene && imagesIn(scene).join() === names.join(), path + ' check ' + key + ' figures and order');
      if (key === 'memorial') check([memorial.scene, memorial.points.toLocaleString(lang), memorial.resolution, memorial.gpu]
        .every(value => content(scene).includes(value)), path + ' check Memorial test conditions');
    }
    for (const [scene, views] of [['table', 'color,error'], ['memorial', 'color,depth']]) {
      const radios = nodes.filter(n => n.tagName === 'input' && attribute(n, 'name') === scene + '-view');
      check(radios.map(n => attribute(n, 'value')).join() === views, path + ' check ' + scene + ' view options');
    }
  }
  if (!id) {
    check(panels.flatMap(imagesIn).join() === 'dragon-05,dragon-20', path + ' keep the homepage Dragon comparison');
    const teaser = withClass('work-link')[studies.findIndex(item => item.id === 'rendering')];
    check(teaser && imagesIn(teaser).join() === 'memorial-color-a-buffer,memorial-depth-a-buffer', path + ' check homepage Memorial preview');
  }
  if (id === 'depth' || id === 'rendering') {
    const key = nodes.find(n => attribute(n, 'class') === 'key');
    const guide = nodes.find(n => attribute(n, 'class') === 'scale-guide');
    check(key && [...elements(key)].some(n => n.tagName === 'img'), path + ' missing original scale');
    check(content(guide).includes(lang === 'de' ? '0,2' : '0.2'), path + ' missing readable scale caption');
  }
  if (id) check(nodes.some(n => attribute(n, 'id') === 'figure'), path + ' missing figure section');
}

function checkPublications(path, lang, nodes) {
  const rows = nodes.filter(node => attribute(node, 'class') === 'citation');
  check(rows.length === Object.keys(publications).length, path + ' publication count');
  for (const [i, [id, paper]] of Object.entries(publications).entries()) {
    const row = rows[i];
    if (!row) continue;
    const anchors = [...elements(row)].filter(n => n.tagName === 'a');
    const data = content(row);
    check(attribute(row, 'id') === 'publication-' + id && content(anchors[0]).trim() === paper.title
      && data.includes(paper.authors) && data.includes(paper.venue[lang]) && data.includes(paper.year)
      && attribute(anchors[0], 'href') === paper.url, path + ' check bibliography for ' + id);
    const study = studies.find(item => item.id === id);
    if (study) {
      check(paper.authors.startsWith('Hendrik Sommerhoff,') &&
        attribute(anchors[1], 'href') === mount + urlFor(lang, study), path + ' check first-author study ' + id);
    } else check(anchors.length === 1, path + ' unexpected study link for ' + id);
  }
  const older = nodes.find(n => attribute(n, 'class') === 'older-publications');
  check(older?.tagName === 'details' && attribute(older, 'open') === undefined &&
    [...elements(older)].filter(n => attribute(n, 'class') === 'citation').length === rows.length - 5,
    path + ' expected five recent publications and an expandable archive');
  const work = nodes.filter(n => attribute(n, 'class') === 'work-link');
  check(work.length === studies.length && work.every((row, i) => {
    const heading = [...elements(row)].find(n => n.tagName === 'h3');
    return heading && content(heading) === studyLabel(studies[i].id);
  }), path + ' check selected paper titles');
  const sensor = work[studies.findIndex(item => item.id === 'sensors')];
  check(sensor && [...elements(sensor)].some(n => n.tagName === 'img' && attribute(n, 'src')?.includes('sensor-curvilinear.')),
    path + ' missing sensor layout teaser');
}

// Search Console checks this plain-text file at the site root, outside the sitemap.
const verification = 'googlef6511f45c9c3ca83.html';
check(files.includes(verification) &&
  readFileSync(join(directory, verification), 'utf8') === 'google-site-verification: ' + verification,
  'Missing or invalid Google Search Console verification file');

for (const name of files) {
  if (name.endsWith('.css')) cssUrls(readFileSync(join(directory, name), 'utf8'), '/' + name);
  if (/\.pdf$/i.test(name)) {
    check(permittedPdfs.includes(name), 'Unapproved PDF path ' + name);
    check(readFileSync(join(directory, name)).subarray(0, 5).toString() === '%PDF-', 'Invalid PDF ' + name);
  }
  if (!name.endsWith('.html') || name === verification) continue;
  const path = '/' + name.replace(/index\.html$/, '');
  const raw = readFileSync(join(directory, name), 'utf8');
  const nodes = [...elements(parse(raw))];
  const tags = tag => nodes.filter(n => n.tagName === tag);
  const title = content(tags('title')[0]);
  const description = attribute(tags('meta').find(n => attribute(n, 'name') === 'description'), 'content');
  const ids = new Set();
  const anchors = tags('a').map(n => attribute(n, 'href'));
  const lang = attribute(tags('html')[0], 'lang');
  pages.set(path, { lang, ids, anchors });

  check(lang === (path.startsWith('/de/') ? 'de' : 'en'), path + ' has an incorrect lang');
  const study = studies.find(item => urlFor(lang, item) === path);
  if (path === home(lang)) {
    checkPublications(path, lang, nodes);
    const downloads = tags('a').filter(a => attribute(a, 'download') !== undefined);
    check(downloads.length === 1 && attribute(downloads[0], 'href') === mount + cvPaths[lang],
      path + ' expected one localized Computer Vision CV download');
    const contact = nodes.find(n => attribute(n, 'id') === 'contact');
    check(contact && [...elements(contact)].some(a => a.tagName === 'a' && attribute(a, 'href') === linkedin),
      path + ' missing LinkedIn contact');
    const demo = nodes.find(n => attribute(n, 'class') === 'renderer-link');
    check(attribute(demo, 'href') === mount + urlFor(lang, studies.find(item => item.id === 'rendering')),
      path + ' missing link from Dragon to rendering study');
    check(anchors.includes(scholar), path + ' missing Scholar profile');
    const bio = nodes.find(n => attribute(n, 'class') === 'bio');
    const bioLinks = bio ? [...elements(bio)].filter(n => n.tagName === 'a').map(n => attribute(n, 'href')) : [];
    check(bioLinks.includes(l2s.url) && bioLinks.includes(publications.sensors.url),
      path + ' missing research unit or sensor layout paper in the biography');
    check(content(tags('body')[0]).includes('Outlier Removal'), path + ' missing Outlier Removal caption');
  }
  check(!nodes.some(n => attribute(n, 'id') === 'services'), path + ' obsolete section');
  if (study || path === home(lang)) checkFigures(path, lang, study?.id, nodes);
  if (study && languages.includes(lang)) {
    check(tags('h1').some(n => content(n) === publications[study.id].title), path + ' expected full paper title');
    const summary = nodes.find(n => attribute(n, 'class') === 'study-summary');
    check([study[lang].contribution, study[lang].outcome].every(line => content(summary).includes(line)),
      path + ' missing study summary');
    const nav = nodes.find(n => attribute(n, 'class') === 'study-index');
    const shortcuts = nav && [...elements(nav)].map(n => attribute(n, 'href'));
    for (const link of ['#method', '#results', publications[study.id].url, code[study.id]].filter(Boolean)) {
      check(shortcuts?.includes(link), path + ' missing shortcut ' + link);
    }
    checkMethod(path, lang, study.id, nodes);
    checkResults(path, lang, study.id, nodes.find(n => attribute(n, 'id') === 'results'));
  }
  check(title && !titles.has(title), path + ' missing or duplicate page title');
  check(description && !descriptions.has(description), path + ' missing or duplicate description');
  check(tags('h1').length === 1 && tags('main').length === 1, path + ' expected a main and one h1');
  check(!/\b(lorem ipsum|todo|placeholder|coming soon)\b/i.test(content(tags('body')[0]).replace(/\s+/g, ' ')), path + ' unfinished text');
  check(!/file:\/\/|\/home\/|\/Users\/|\+49[\s(\d]/.test(raw), path + ' possible local path or private phone number');
  check(!tags('iframe').length && !tags('form').length, path + ' unexpected embedded page or form');
  titles.add(title);
  descriptions.add(description);

  checkMetadata(path, lang, study, tags, title, description);
  const canonical = tags('link').filter(n => attribute(n, 'rel') === 'canonical');
  const alternates = tags('link').filter(n => attribute(n, 'rel') === 'alternate');
  if (!localBuild) {
    check(canonical.length === 1 && attribute(canonical[0], 'href') === publicUrl(path), path + ' invalid canonical');
    for (const locale of [...languages, 'x-default']) {
      const expected = publicUrl(urlFor(locale === 'x-default' ? 'en' : locale, study));
      check(alternates.some(n => attribute(n, 'hreflang') === locale && attribute(n, 'href') === expected), path + ' missing alternate ' + locale);
    }
  }
  for (const node of nodes) {
    const id = attribute(node, 'id');
    if (id) {
      check(!ids.has(id), path + ' duplicate id ' + id);
      ids.add(id);
    }
    const kind = node.tagName;
    if (kind === 'img') {
      check(attribute(node, 'alt') !== undefined, path + ' missing image alternative');
      check(attribute(node, 'width') && attribute(node, 'height'), path + ' missing image dimensions');
    }
    if (kind === 'style') cssUrls(content(node), path);
    if (kind === 'link' && ['canonical', 'alternate'].includes(attribute(node, 'rel'))) continue;
    for (const { name: key, value } of node.attrs) {
      if (['href', 'src', 'poster'].includes(key)) links.push({ path, value, kind });
      if (key === 'srcset') for (const candidate of value.split(',')) {
        links.push({ path, value: candidate.trim().split(/\s+/)[0], kind });
      }
      if (key === 'style') cssUrls(value, path);
      if (['aria-controls', 'aria-labelledby', 'aria-describedby', 'for'].includes(key)) {
        for (const target of value.split(/\s+/)) links.push({ path, value: '#' + target, kind: key });
      }
    }
  }
}

for (const lang of languages) {
  const root = home(lang);
  const homePage = pages.get(root);
  for (const item of [undefined, ...studies]) {
    const path = urlFor(lang, item);
    const page = pages.get(path);
    check(page, 'Missing localized page ' + path);
    if (!page) continue;
    const translation = urlFor(lang === 'en' ? 'de' : 'en', item);
    check(page.anchors.includes(mount + translation), path + ' missing translation link ' + translation);
    if (item) {
      check(homePage?.anchors.includes(mount + path), root + ' missing work link ' + path);
      check(page.anchors.includes(publications[item.id].url), path + ' missing paper');
      if (code[item.id]) check(page.anchors.includes(code[item.id]), path + ' missing code');
      if (item.id === 'rendering') check(page.anchors.every(href => !href.includes('github.com')), path + ' should only link the paper');
    }
  }
  for (const { url } of Object.values(publications)) check(homePage?.anchors.includes(url), root + ' missing publication ' + url);
  check(homePage?.anchors.includes(github), root + ' missing GitHub contact');
  check(files.includes(cvPaths[lang].slice(1)), 'Missing public CV ' + cvPaths[lang]);
}

const robots = readFileSync(join(directory, 'robots.txt'), 'utf8');
check(robots.split(/\r?\n/).includes('Sitemap: ' + publicUrl('/sitemap.xml')),
  'robots.txt must advertise the public sitemap URL');
const sitemap = readFileSync(join(directory, 'sitemap.xml'), 'utf8');
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
check(sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">') &&
  locations.length === pages.size && [...pages.keys()].every(path => locations.includes(publicUrl(path))),
  'Sitemap must list every canonical page exactly once');

for (const { path, value, kind } of links) {
  const problem = path + ' → ' + value;
  check(value && value !== '#', 'Empty link ' + problem);
  if (value?.startsWith('mailto:') && kind === 'a') continue;
  if (value?.startsWith('data:') && kind === 'css') continue;
  let url;
  try { url = new URL(value, base + mount + path); } catch { problems.add('Invalid URL ' + problem); continue; }
  if (url.origin !== base) {
    check(kind === 'a' && permittedLinks.has(value), 'Unexpected external link or asset ' + problem);
    continue;
  }
  if (!url.pathname.startsWith(mount + '/')) {
    problems.add('Link outside deployment path ' + problem);
    continue;
  }
  const route = decodeURIComponent(url.pathname.slice(mount.length));
  const file = join(directory, route, route.endsWith('/') ? 'index.html' : '');
  check(existsSync(file) && statSync(file).isFile() && statSync(file).size, 'Broken link or asset ' + problem);
  if (url.hash && !route.endsWith('.svg')) {
    check(pages.get(route)?.ids.has(decodeURIComponent(url.hash.slice(1))), 'Missing target ' + problem);
  }
}
if (problems.size) {
  console.error([...problems].join('\n'));
  process.exitCode = 1;
} else {
  console.log('Verified ' + pages.size + ' pages, sitemap, JSON-LD, sharing cards, study results, bibliography, figure sources and ' + links.length + ' link, asset and ID references.');
}
