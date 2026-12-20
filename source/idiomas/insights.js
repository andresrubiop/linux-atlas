function extraStats() { return atlasInsights.charts(); }
function distroFinder() { return atlasInsights.finder(); }

const atlasInsights = (() => {
  function chart(rows, kind, limit = 7) {
    const peak = Math.max(1, ...rows.map(r => r.items.length));
    const bar = ({label, items, parent, color, share}) => {
      const count = items.length;
      const heading = `<span>${color ? dot(color) : ''}${esc(label)}</span>
        ${share ? `<small>${Math.round(count * 100 / share)}%</small>` : ''}<b>${count}</b>
        ${I('chevron-down', 14)}<span class="ix-track" style="--ix-fill:${100 * count / (share || peak)}%" aria-hidden="true"></span>`;
      if (!count) return `<div class="ix-bar ix-empty">${heading}</div>`;
      return `<details class="ix-group" data-ix-list="${items.map(o => o.id).join(' ')}" data-ix-kind="${kind}"${parent ? ` data-ix-parent="${parent}"` : ''}>
        <summary class="ix-bar">${heading}</summary>
      </details>`;
    };
    const rest = rows.slice(limit);
    return rows.slice(0, limit).map(bar).join('') + (rest.length ? `<details class="ix-more">
      <summary>${T('Ver todas','View all')} · ${rows.length}</summary>${rest.map(bar).join('')}</details>` : '');
  }

  // Generate only the visible page of profiles, even for a whole family.
  function showPage(group, index = 0) {
    const query = norm(group.querySelector('input')?.value || '');
    const items = group.dataset.ixList.split(' ').map(id => S[id]).filter(o => !query || norm(o.name).includes(query));
    const start = index * 8, end = Math.min(items.length, start + 8);
    const list = group.querySelector('.ix-list');
    list.innerHTML = items.slice(start, end).map(o => {
      const meta = group.dataset.ixKind === 'pkg' ? o.pkg : o.year + (o.end ? '–' + o.end : '');
      return action('profile:' + o.id, `<span>${esc(o.name)}</span><small>${esc(meta)}</small>${I('chevron-right', 14)}`);
    }).join('') || T('Sin coincidencias','No results');
    const pager = group.querySelector('.ix-pager');
    if (!pager) return;
    pager.hidden = items.length <= 8;
    pager.querySelector('output').textContent = items.length ? `${start + 1}–${end} / ${items.length}` : '';
    pager.dataset.index = index;
    pager.firstElementChild.setAttribute('aria-disabled', start === 0);
    pager.lastElementChild.setAttribute('aria-disabled', end === items.length);
  }

  document.addEventListener('toggle', ({target}) => {
    if (!target.open || !target.matches('.ix-group[data-ix-list]') || target.querySelector('.ix-list')) return;
    const long = target.dataset.ixList.split(' ').length > 8, parent = target.dataset.ixParent;
    const step = (n, icon, label) => `<button type="button" data-ix-step="${n}" aria-label="${esc(label)}">${I(icon, 16)}</button>`;
    target.insertAdjacentHTML('beforeend', `<div class="ix-browser">
      ${parent ? action('profile:' + parent, I('git-fork', 15) + esc(S[parent].name) + I('arrow-up-right', 14), 'ix-source') : ''}
      ${long ? `<input type="search" placeholder="${esc(T('Buscar sistema…','Search systems…'))}" aria-label="${esc(T('Buscar sistema','Search systems'))}">` : ''}
      <div class="ix-list"></div>
      ${long ? `<div class="ix-pager">${step(-1, 'chevron-left', T('Anterior','Previous'))}<output></output>${step(1, 'chevron-right', T('Siguiente','Next'))}</div>` : ''}
    </div>`);
    showPage(target);
  }, true);
  document.addEventListener('input', ({target}) => {
    if (target.matches('.ix-browser input')) showPage(target.closest('.ix-group'));
  });

  function packages(profiles) {
    const groups = new Map();
    const unspecified = L('Sin gestor indicado','Manager unspecified','Gestionnaire non précisé','Gestor sense especificar','管理ツールの記載なし','Kamachik mana rikurichishka');
    for (const o of profiles) {
      // DEB, RPM, TXZ and Android APK are formats. Only Alpine lists apk as its manager.
      const tools = o.id === 'alpine' ? ['apk'] : o.pkg.split(/\s*[·/]\s*/).filter(t =>
        /^(APT|Flatpak|DNF|YUM|urpmi|pkgtools|YaST|Zypper|Pacman|Pamac|Portage|XBPS|Nix)$/.test(t));
      for (const key of new Set(tools.length ? tools : [unspecified])) {
        if (!groups.has(key)) groups.set(key, {label: key, items: []});
        groups.get(key).items.push(o);
      }
    }
    return [...groups.values()].sort((a, b) => b.items.length - a.items.length);
  }

  function branches(items) {
    const byId = new Map(items.map(o => [o.id, {label: o.name, parent: o.id, items: []}]));
    for (const o of items) {
      for (let p = S[o.p]; p; p = S[p.p]) byId.get(p.id)?.items.push(o);
    }
    const rows = [...byId.values()].filter(r => r.items.length).sort((a, b) => b.items.length - a.items.length);
    const leaves = items.filter(o => !byId.get(o.id).items.length);
    return chart(rows, 'branch') + chart([{
      label: L('Sin descendientes','No descendants','Sans descendants','Sense descendents','派生なし','Mana miraykunayuk'),
      items: leaves
    }], 'leaves');
  }

  function milestone(k) {
    return `<div><h3>Linux ${k[1]} · ${val(k, 2)}</h3><p>${val(k, 4)}</p></div>
      ${action('version:' + k[1], T('Ver ficha','View profile') + I('arrow-up-right', 15), 'btn', T('Ver ficha','View profile') + ' · Linux ' + k[1])}`;
  }

  function charts() {
    const items = scoped(statFamily).sort((a, b) => a.year - b.year);
    const profiles = items.filter(o => !o.archived);
    const decades = new Map(), lastYear = Math.max(...all.map(o => o.year), ...KERNELS.map(k => +k[0]));
    for (const o of items) {
      const start = o.year - o.year % 10;
      if (!decades.has(start)) decades.set(start, {label: start + '–' + Math.min(start + 9, lastYear), items: []});
      decades.get(start).items.push(o);
    }
    const byFamily = famList.map(f => ({label: famName(f), color: f, items: items.filter(o => o.f === f)}))
      .filter(r => r.items.length).sort((a, b) => b.items.length - a.items.length);
    const status = [
      {label: L('Históricas con cierre','Historical with recorded end','Historiques avec fin connue','Històriques amb tancament','終了年あり','Tukuri watayuk ñawpakuna'), items: items.filter(o => o.end), share: items.length},
      {label: L('Sin cierre registrado','No recorded end','Sans fin enregistrée','Sense tancament registrat','終了の記録なし','Tukuri wata mana killkashka'), items: items.filter(o => !o.end), share: items.length}
    ];
    const panel = (icon, title, body, note = '', size = '') => `<section class="panel ix-panel ${size}">
      <h2>${I(icon, 19)}${title}</h2>${note ? `<p>${note}</p>` : ''}${body}</section>`;
    const scope = statFamily ? famName(statFamily) : T('Todas las familias','All families');
    const kernelTitle = L('Evolución del kernel','Kernel evolution','Évolution du noyau','Evolució del nucli','カーネルの変化','Shunkupa wiñay');
    const events = `<div class="ix-steps" role="radiogroup" aria-label="${kernelTitle}">
      ${KERNELS.map((k, i) => `<label><input type="radio" name="ix-kernel" value="${i}" ${i === 0 ? 'checked' : ''}
          aria-label="${esc(k[0] + ' · Linux ' + k[1] + ' · ' + val(k, 2))}">
        <span><small>${k[0]}</small><b>${k[1]}</b></span></label>`).join('')}
      </div><div class="ix-event" aria-live="polite">${milestone(KERNELS[0])}</div>`;
    return `<div class="ix-stats">
      ${panel('calendar-range', L('Inicios por década','Starts by decade','Débuts par décennie','Inicis per dècada','年代別の開始数','Chunka watakunapi kallarishkakuna'), chart([...decades.values()], 'years'), scope + ' · ' + items.length, 'ix-half')}
      ${panel('history', L('Cierres en el catálogo','Recorded closures','Fins de projet recensées','Tancaments al catàleg','終了年の記録','Killkashka tukuriykuna'), chart(status, 'status'),
        L('La falta de una fecha de cierre no confirma que un proyecto siga activo.','A missing end date does not confirm that a project is still active.','Une date de fin absente ne confirme pas que le projet est encore actif.','L’absència de data de tancament no confirma que el projecte continuï actiu.','終了年の記録がなくても、現在の活動は確認できません。','Tukurishka wata mana killkashka kakpipash kunan llamkakunrachu, mana yachanchikchu.'), 'ix-half')}
      ${panel('layers-3', L('Registros por familia','Entries by family','Fiches par famille','Registres per família','系統別の記録','Ayllukunapi killkashkakuna'), chart(byFamily, 'family'), scope + ' · ' + items.length)}
      ${panel('git-fork', L('Descendientes por distribución','Descendants by distribution','Descendants par distribution','Descendents per distribució','派生版の数','Sapan rakiypa miraykuna'), branches(items),
        L('Ramas directas e indirectas dentro de la selección.','Direct and indirect branches in this selection.','Branches directes et indirectes de la sélection.','Branques directes i indirectes de la selecció.','選択内の直接・間接の派生を含みます。','Akllashka ukupi tukuy mirashka mallkikuna.'))}
      ${panel('package', L('Gestores de paquetes','Package managers','Gestionnaires de paquets','Gestors de paquets','パッケージ管理ツール','Kipikunata kamachikkuna'), chart(packages(profiles), 'pkg'),
        L(`${profiles.length} fichas detalladas. Una ficha puede citar varios gestores.`,`${profiles.length} detailed profiles. A profile can list several managers.`,`${profiles.length} fiches détaillées. Une fiche peut citer plusieurs gestionnaires.`,`${profiles.length} fitxes detallades. Una fitxa pot citar diversos gestors.`,`詳細情報 ${profiles.length} 件。複数の管理ツールを含む場合があります。`,`${profiles.length} huntashka willay. Shuk willaypi tawka kipi kamachik tiyayta ushan.`))}
      ${panel('cpu', kernelTitle, events, T('Hitos','Milestones') + ' · ' + KERNELS.length + ' · ' + T('Todas las familias','All families'), 'ix-wide')}
    </div>`;
  }

  // Editorial affinities for the finder. Architecture and release model come only from tech.
  const options = [
    ['mint',      'daily new familiar gui light'],
    ['zorin',     'daily new gui'],
    ['ubuntu',    'daily dev server new familiar gui'],
    ['xubuntu',   'daily dev new familiar light gui'],
    ['lubuntu',   'daily new light gui'],
    ['debian',    'daily dev server familiar expert light manual'],
    ['fedora',    'daily dev familiar expert gui'],
    ['elementary','daily new gui'],
    ['manjaro',   'daily new familiar gui'],
    ['tumble',    'daily dev familiar expert'],
    ['nix',       'daily dev expert manual'],
    ['arch',      'daily dev expert manual'],
    ['gentoo',    'daily dev expert manual'],
    ['alpine',    'server familiar expert light manual'],
    ['rhel',      'server familiar expert'],
    ['nobara',    'games new familiar gui'],
    ['steam',     'games new familiar gui']
  ];
  const defaults = ['any', 'new', 'daily', 'gui'];
  let answers = defaults.slice();

  function questionsForFinder() {
    return [
      [L('Equipo','Hardware','Matériel','Equip','ハードウェア','Antanikichik'), {
        any: L('Sin especificar','Unspecified','Non précisé','Sense especificar','指定なし','Mana akllashka'),
        light: T('Equipo modesto','Older hardware'), 'x86-64': 'x86-64', ARM64: 'ARM64'
      }],
      [L('Experiencia con Linux','Linux experience','Expérience avec Linux','Experiència amb Linux','Linux の経験','Linuxmanta yachay'), {
        new: L('Estoy empezando','Beginner','Je débute','Començo','初めて','Kallarikuni'),
        familiar: L('Intermedia','Intermediate','Intermédiaire','Intermèdia','中級','Chawpi'),
        expert: L('Avanzada','Advanced','Avancée','Avançada','上級','Alli yachani')
      }],
      [L('Uso principal','Main use','Usage principal','Ús principal','主な用途','Imapak'), {
        daily: T('Uso diario','Everyday use'),
        dev: L('Desarrollo','Development','Développement','Desenvolupament','開発','Llika ruray'),
        server: T('Servidor','Server'), games: T('Juegos','Gaming')
      }],
      [L('Qué prefieres','Your preference','Préférence','Què prefereixes','重視する点','¿Imatatak munanki?'), {
        gui: L('Herramientas gráficas','Graphical tools','Outils graphiques','Eines gràfiques','画面での操作','Shuyuyuk hillaykuna'),
        fixed: T('Por versiones','Versioned'), rolling: T('Continua','Rolling'), manual: T('Configuración manual','Hands-on setup')
      }]
    ];
  }

  function suggestions(questions) {
    const [hardware, level, use, preference] = answers;
    const architecture = hardware === 'ARM64' || hardware === 'x86-64';
    const ranked = [];
    for (const [id, traits] of options) {
      const o = S[id], t = tech[id];
      if (!o || o.archived || o.end || (architecture && !t?.[1].split(' · ').includes(hardware))) continue;
      const tags = new Set(traits.split(' '));
      if (t) tags.add(t[2]);
      // For gaming, keep general desktops as explicitly labelled alternatives.
      const direct = tags.has(use);
      if (!direct && !(use === 'games' && tags.has('daily'))) continue;
      const light = hardware === 'light' && tags.has('light');
      const score = 10 * direct + 8 * light + 4 * tags.has(level) + 3 * tags.has(preference)
        + (light && (id === 'xubuntu' || id === 'lubuntu') ? 1 : 0);
      const reasons = answers.flatMap((key, i) => (tags.has(key) || (i === 0 && architecture)) ? [questions[i][1][key]] : []);
      ranked.push({o, t, score, reasons, direct});
    }
    const best = ranked.sort((a, b) => b.score - a.score).slice(0, 3);
    const alternative = L('Escritorio sin datos sobre juegos','Desktop with no gaming data','Bureau sans données sur les jeux','Escriptori sense dades sobre jocs','ゲームの情報がないデスクトップ','Pukllaymanta willay illak pataku');
    const profileLabel = T('Ver ficha','View profile'), compareLabel = T('Comparar','Compare');
    const cards = best.map(({o, t, reasons, direct}, i) => {
      const details = t ? val(t, 6) : profileText(o);
      const evidence = o.id === 'steam' ? profileText(o) + ' ' + details : details;
      const reference = hardware === 'light' && t?.[3] ? `<small>${T('RAM y disco de referencia','Reference RAM and disk')} · ${esc(t[3])}</small>` : '';
      return `<article class="ix-card">
        <h3>${logo(o.id, 34)}${esc(o.name)}<small>#0${i + 1}</small></h3>
        <div class="ix-reasons">${direct ? '' : `<strong>${alternative}</strong>`}${reasons.map(r => `<span>${esc(r)}</span>`).join('')}</div>
        <p>${esc(evidence)}</p>${reference}
        <small>${esc(o.pkg)}${t ? ' · ' + releaseLabel(t[2]) : ''}</small>
        <div class="ix-links">
          ${action('profile:' + o.id, profileLabel + I('arrow-up-right', 15), 'btn', profileLabel + ' · ' + esc(o.name))}
          ${action('addCompare:' + o.id, I('columns-3', 15) + compareLabel, 'btn', compareLabel + ' · ' + esc(o.name))}
        </div>
      </article>`;
    }).join('');
    return cards || T('Sin coincidencias','No results');
  }

  function finder() {
    const questions = questionsForFinder();
    const controls = questions.map(([title, choices], i) => `<fieldset>
      <legend><span aria-hidden="true">0${i + 1}</span> ${title}</legend>
      <div>${Object.entries(choices).map(([key, text]) => `<label>
        <input type="radio" name="ix-choice-${i}" data-ix-choice="${i}" value="${key}" ${answers[i] === key ? 'checked' : ''}>${text}
      </label>`).join('')}</div></fieldset>`).join('');
    return `<div class="ix-finder"><div class="ix-controls">${controls}</div>
      <section class="ix-results"><div class="ix-heading">
      <h2>${L('Opciones para ti','Your shortlist','Votre sélection','Opcions per a tu','おすすめのシステム','Kanpak akllaykuna')}</h2>
      <button type="button" class="btn" data-ix-reset>${I('refresh-ccw', 15)}${T('Restablecer','Reset')}</button></div>
      <p>${L('Las etiquetas muestran qué criterios coinciden. Comprueba los requisitos, los controladores y las aplicaciones para tu modelo en la web oficial.',
        'Tags show which criteria match. Check requirements, drivers and apps for your model on the official website.',
        'Les étiquettes indiquent les critères retenus. Vérifiez les prérequis, les pilotes et les applications pour votre modèle sur le site officiel.',
        'Les etiquetes indiquen els criteris que coincideixen. Comprova els requisits, els controladors i les aplicacions per al teu model al web oficial.',
        'タグは選択と一致する項目です。公式サイトで機種ごとの要件、ドライバー、アプリを確認してください。',
        'Unanchakunaka imatak kan akllashkawan paktashkata rikuchinkuna. Kikin web pankapi kanpa antanikichikpak mutsurishkakunata, pushak programakunata, shuktak programakunatapash rikuy.')}</p>
      <div class="ix-cards" aria-live="polite">${suggestions(questions)}</div></section></div>`;
  }

  document.addEventListener('change', ({target}) => {
    if (target.matches('.ix-steps input')) {
      target.closest('.ix-panel').querySelector('.ix-event').innerHTML = milestone(KERNELS[target.value]);
    } else if (target.matches('.ix-finder [data-ix-choice]')) {
      answers[target.dataset.ixChoice] = target.value;
      target.closest('.ix-finder').querySelector('.ix-cards').innerHTML = suggestions(questionsForFinder());
    }
  });
  document.addEventListener('click', ({target}) => {
    const step = target.closest('[data-ix-step]');
    if (step && step.getAttribute('aria-disabled') !== 'true') {
      showPage(step.closest('.ix-group'), +step.parentElement.dataset.index + Number(step.dataset.ixStep));
    }
    const reset = target.closest('[data-ix-reset]');
    if (reset) {
      answers = defaults.slice();
      const root = reset.closest('.ix-finder');
      root.querySelectorAll('[data-ix-choice]').forEach(input => input.checked = answers[input.dataset.ixChoice] === input.value);
      root.querySelector('.ix-cards').innerHTML = suggestions(questionsForFinder());
      root.querySelector('input:checked').focus();
    }
  });
  return {charts, finder};
})();
