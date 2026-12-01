/* ============================================================
   피처 프레젠테이션 피드백 v2 — 폼·결과 공통 모듈
   (공개 설문 / 포털 / 결과 공유링크가 함께 사용)
   ============================================================ */
const FF_A = [
  { key: 'a1', tag: '메시지', text: '무엇을 하는 분인지 한 문장으로 말할 수 있다' },
  { key: 'a2', tag: '구성',   text: '흐름이 논리적이고 따라가기 쉬웠다' },
  { key: 'a3', tag: '근거',   text: '사례·숫자·스토리가 구체적이었다' },
  { key: 'a4', tag: '전달력', text: '목소리·시선·태도에 자신감이 있었다' },
  { key: 'a5', tag: '시간',   text: '10분 배분이 적절했다 (도입·본론·요청·Q&A)' },
];
const FF_B = [
  { key: 'b1', tag: '타깃',   text: '원하는 고객이 누구인지 구체적으로 알았다' },
  { key: 'b2', tag: '차별성', text: '다른 업체와 다른 강점이 기억에 남는다' },
  { key: 'b3', tag: '신뢰',   text: '믿고 추천할 수 있겠다는 신뢰가 생겼다' },
  { key: 'b4', tag: '연상',   text: '추천할 사람이 구체적으로 떠올랐다' },
  { key: 'b5', tag: '요청',   text: '어떤 도움을 원하는지 요청이 분명했다' },
];
const FF_METHODS = ['직접 추천하겠습니다', '원투원에서 더 이야기해요', '연락처·정보를 전달할게요'];
// 이전 양식(별점 6문항)
const FF_V1 = [
  { key: 'q1', short: '이해' }, { key: 'q2', short: '소개 대상' }, { key: 'q3', short: '차별점' },
  { key: 'q4', short: '소개 요청' }, { key: 'q5', short: '떠오름' }, { key: 'q6', short: '신뢰' },
];

const ffEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ffAvg = (rows, key) => { const v = rows.map(r => r[key]).filter(x => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
const ffSum = (rows, qs) => { const a = qs.map(q => ffAvg(rows, q.key)); return a.some(x => x == null) ? null : a.reduce((s, x) => s + x, 0); };
const ffF1 = v => v == null ? '—' : v.toFixed(1);
const ffIsV2 = r => (r.form_version || 1) >= 2;

(function injectCss() {
  if (document.getElementById('ff-core-css')) return;
  const st = document.createElement('style'); st.id = 'ff-core-css';
  st.textContent = `
  .ff { --ffa:#B91C1C; --ffa-soft:#fef2f2; --ffb:#e5e7eb; }
  .ff .ff-card { background:#fff; border:1.5px solid var(--ffb); border-radius:14px; padding:18px; margin-bottom:12px; }
  .ff .ff-row2 { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:12px; }
  @media (max-width:560px) { .ff .ff-row2 { grid-template-columns:1fr; } }
  .ff .ff-lbl { font-size:13px; font-weight:700; margin-bottom:6px; display:block; }
  .ff .ff-lbl .req { color:var(--ffa); } .ff .ff-lbl .opt { color:#9ca3af; font-weight:400; font-size:12px; }
  .ff select, .ff textarea, .ff input[type=text] { width:100%; border:1.5px solid var(--ffb); border-radius:10px; padding:10px 12px; font-size:14px; font-family:inherit; background:#fff; outline:none; }
  .ff select:focus, .ff textarea:focus, .ff input[type=text]:focus { border-color:var(--ffa); }
  .ff textarea { resize:vertical; min-height:64px; }
  .ff .ff-co { font-size:12px; color:#6b7280; margin-top:6px; min-height:16px; }
  .ff .ff-part { display:flex; align-items:center; gap:10px; margin:22px 0 10px; flex-wrap:wrap; }
  .ff .ff-pill { background:var(--ffa); color:#fff; border-radius:999px; padding:5px 14px; font-size:13px; font-weight:800; }
  .ff .ff-pill small { font-size:10px; opacity:.8; margin-right:4px; }
  .ff .ff-part span.hint { font-size:12px; color:#6b7280; }
  .ff .ff-sec { background:var(--ffa-soft); color:var(--ffa); font-weight:800; font-size:13px; padding:8px 12px; border-radius:10px 10px 0 0; display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; }
  .ff .ff-sec small { color:#9ca3af; font-weight:400; }
  .ff .ff-qs { border:1.5px solid var(--ffb); border-top:0; border-radius:0 0 12px 12px; background:#fff; margin-bottom:12px; }
  .ff .ff-q { padding:12px 14px; border-top:1px solid #f3f4f6; }
  .ff .ff-q:first-child { border-top:0; }
  .ff .ff-qt { font-size:13.5px; margin-bottom:8px; line-height:1.45; }
  .ff .ff-qt b { color:var(--ffa); margin-right:6px; }
  .ff .ff-qt .n { color:#9ca3af; margin-right:6px; font-size:12px; }
  .ff .ff-scale { display:grid; grid-template-columns:repeat(5,1fr); gap:6px; max-width:340px; }
  .ff .ff-scale label { position:relative; }
  .ff .ff-scale input { position:absolute; opacity:0; pointer-events:none; }
  .ff .ff-scale span { display:block; text-align:center; padding:8px 0; border:1.5px solid var(--ffb); border-radius:9px; font-weight:800; font-size:15px; color:#6b7280; cursor:pointer; user-select:none; }
  .ff .ff-scale input:checked + span { background:var(--ffa); border-color:var(--ffa); color:#fff; }
  .ff .ff-q.miss { background:#fff7f7; }
  .ff .ff-q.miss .ff-qt::after { content:"  — 선택해 주세요"; color:var(--ffa); font-size:11.5px; }
  .ff .ff-sub { font-size:14px; font-weight:800; margin-bottom:4px; display:flex; align-items:center; gap:8px; }
  .ff .ff-sub i { font-style:normal; background:var(--ffa); color:#fff; width:22px; height:22px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; font-size:12px; }
  .ff .ff-sub-hint { font-size:12px; color:#6b7280; margin-bottom:8px; }
  .ff .ff-methods { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; align-items:center; }
  .ff .ff-methods .t { font-size:12px; font-weight:700; color:var(--ffa); margin-right:4px; }
  .ff .ff-methods label { display:inline-flex; align-items:center; gap:5px; font-size:12.5px; border:1.5px solid var(--ffb); border-radius:999px; padding:5px 11px; cursor:pointer; }
  .ff .ff-methods input { accent-color:var(--ffa); }
  .ff .ff-err { color:var(--ffa); font-size:12px; margin-top:6px; display:none; } .ff .ff-err.show { display:block; }
  .ff .ff-submit { width:100%; padding:14px; background:var(--ffa); color:#fff; border:0; border-radius:12px; font-size:16px; font-weight:800; font-family:inherit; cursor:pointer; margin-top:6px; }
  .ff .ff-submit:disabled { background:#d1d5db; }
  .ff .ff-quote { text-align:center; font-size:12px; color:var(--ffa); margin-top:16px; font-weight:700; }
  .ff .ff-quote small { color:#9ca3af; font-weight:400; }
  .ffr-tbl { width:100%; border-collapse:collapse; background:#fff; border-radius:12px; overflow:hidden; border:1.5px solid #e5e7eb; font-size:13px; }
  .ffr-tbl th { background:#1f2937; color:#fff; font-size:11.5px; padding:9px 10px; text-align:center; white-space:nowrap; }
  .ffr-tbl th:first-child, .ffr-tbl td:first-child { text-align:left; }
  .ffr-tbl td { padding:9px 10px; border-top:1px solid #f3f4f6; text-align:center; white-space:nowrap; }
  .ffr-chip { display:inline-block; padding:2px 9px; border-radius:999px; font-weight:800; font-size:12px; }
  .ffr-hi { background:#dcfce7; color:#15803d; } .ffr-mid { background:#fef9c3; color:#854d0e; } .ffr-lo { background:#fee2e2; color:#b91c1c; } .ffr-na { background:#f3f4f6; color:#9ca3af; }
  .ffr-card { background:#fff; border:1.5px solid #e5e7eb; border-radius:14px; padding:18px; margin-bottom:14px; }
  .ffr-head { display:flex; align-items:flex-start; gap:10px; flex-wrap:wrap; margin-bottom:14px; }
  .ffr-name { font-size:18px; font-weight:900; } .ffr-meta { font-size:12px; color:#9ca3af; margin-top:2px; }
  .ffr-total { margin-left:auto; text-align:right; }
  .ffr-total b { font-size:26px; font-weight:900; color:#B91C1C; } .ffr-total span { font-size:12px; color:#9ca3af; }
  .ffr-sub2 { display:flex; gap:6px; justify-content:flex-end; align-items:center; margin-top:4px; font-size:11px; color:#6b7280; }
  .ffr-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:14px; }
  @media (max-width:640px) { .ffr-grid { grid-template-columns:1fr; } }
  .ffr-box h4 { font-size:12.5px; font-weight:800; color:#B91C1C; margin:0 0 8px; display:flex; justify-content:space-between; }
  .ffr-box h4 span { color:#374151; }
  .ffr-q { display:flex; align-items:center; gap:8px; margin-bottom:6px; font-size:12px; }
  .ffr-q .t { width:52px; font-weight:700; color:#374151; flex-shrink:0; }
  .ffr-q .bar { flex:1; height:8px; background:#f3f4f6; border-radius:4px; overflow:hidden; }
  .ffr-q .bar i { display:block; height:100%; background:#B91C1C; border-radius:4px; }
  .ffr-q .v { width:28px; text-align:right; font-weight:800; }
  .ffr-q.low .t { color:#b91c1c; }
  .ffr-sec { margin-top:16px; border-top:1px solid #f3f4f6; padding-top:12px; }
  .ffr-sec h5 { font-size:13px; font-weight:800; margin:0 0 8px; }
  .ffr-item { background:#f9fafb; border-radius:9px; padding:9px 12px; margin-bottom:6px; font-size:13px; line-height:1.55; color:#1f2937; white-space:pre-wrap; }
  .ffr-item .who { font-size:11px; color:#9ca3af; margin-top:4px; white-space:normal; }
  .ffr-item .m { display:inline-block; font-size:10.5px; padding:1px 7px; border-radius:999px; background:#fee2e2; color:#991b1b; margin-right:4px; font-weight:700; }
  .ffr-item.direct { border-left:3px solid #B91C1C; }
  .ffr-toggle { font-size:12px; color:#B91C1C; background:none; border:0; cursor:pointer; font-family:inherit; font-weight:700; padding:0; margin-top:10px; }
  .ffr-resp { font-size:12px; background:#f9fafb; border-radius:9px; padding:8px 10px; margin-top:6px; }
  .ffr-resp .top { display:flex; gap:8px; align-items:center; color:#6b7280; flex-wrap:wrap; }
  .ffr-resp .del { margin-left:auto; background:none; border:0; cursor:pointer; color:#d1d5db; }
  .ffr-old { margin-top:14px; border-top:1px dashed #e5e7eb; padding-top:10px; font-size:12px; color:#6b7280; }
  `;
  document.head.appendChild(st);
})();

/* ── 폼 ── opts: { sb, onDone } */
async function ffRenderForm(el, opts) {
  const { sb } = opts;
  const scaleRow = (q, i) => `
    <div class="ff-q" data-q="${q.key}">
      <div class="ff-qt"><span class="n">${i}</span><b>${q.tag}</b>${q.text}</div>
      <div class="ff-scale">${[1,2,3,4,5].map(v => `<label><input type="radio" name="${q.key}" value="${v}"><span>${v}</span></label>`).join('')}</div>
    </div>`;
  el.innerHTML = `
  <form class="ff" novalidate>
    <div class="ff-card">
      <div class="ff-row2">
        <div><label class="ff-lbl">프리젠터<span class="req">*</span></label>
          <select name="presenter"><option value="">-- 선택 --</option></select>
          <div class="ff-co" data-co></div>
          <div class="ff-err" data-err="presenter">발표자를 선택해 주세요.</div></div>
        <div><label class="ff-lbl">작성자 <span class="opt">(선택 · 리퍼럴을 연결하려면 이름을 남겨주세요)</span></label>
          <select name="writer"><option value="">익명</option></select></div>
      </div>
    </div>

    <div class="ff-part"><span class="ff-pill"><small>PART 1</small>정량 피드백</span><span class="hint">1 전혀 아니다 · 3 보통 · 5 매우 그렇다</span></div>
    <div class="ff-sec">A. 발표 역량 <small>내용과 전달이 얼마나 탄탄했나요?</small></div>
    <div class="ff-qs">${FF_A.map((q, i) => scaleRow(q, i + 1)).join('')}</div>
    <div class="ff-sec">B. 리퍼럴 연결력 <small>추천으로 이어질 만큼 구체적이었나요?</small></div>
    <div class="ff-qs">${FF_B.map((q, i) => scaleRow(q, i + 6)).join('')}</div>
    <div class="ff-err" data-err="scale" style="margin:-4px 0 8px">선택하지 않은 문항이 있습니다.</div>

    <div class="ff-part"><span class="ff-pill"><small>PART 2</small>정성 피드백</span><span class="hint">모두 선택 사항 — 한 줄이라도 적어 주시면 발표자에게 큰 도움이 됩니다</span></div>
    <div class="ff-card">
      <div class="ff-sub"><i>1</i>연결 가능한 리퍼럴은?</div>
      <div class="ff-sub-hint">떠오르는 사람·업체를 1곳이라도 (이름 / 업종 / 나와의 관계)</div>
      <textarea name="referral_text" rows="2"></textarea>
      <div class="ff-methods"><span class="t">연결 방법</span>${FF_METHODS.map(m => `<label><input type="checkbox" name="method" value="${m}">${m}</label>`).join('')}</div>
    </div>
    <div class="ff-card">
      <div class="ff-sub"><i>2</i>도움이 되는 아이디어는?</div>
      <div class="ff-sub-hint">사업·영업·발표에 보탬이 될 아이디어, 정보, 협업 제안</div>
      <textarea name="idea" rows="2"></textarea>
    </div>
    <div class="ff-row2">
      <div class="ff-card"><div class="ff-sub"><i>3</i>가장 기억에 남는 한 가지</div><input type="text" name="memorable"></div>
      <div class="ff-card"><div class="ff-sub"><i>4</i>이것 하나만 바꾼다면</div><input type="text" name="change_one"></div>
    </div>

    <button type="submit" class="ff-submit">피드백 제출하기</button>
    <div class="ff-quote">“우리 모두에게는 피드백을 주는 사람이 필요합니다. 그것이 우리가 성장하는 방법입니다.” <small>— 빌 게이츠</small></div>
  </form>`;

  const form = el.querySelector('form');
  const pSel = form.presenter, wSel = form.writer, coEl = form.querySelector('[data-co]');
  let members = [];
  try {
    const { data } = await sb.from('members').select('name,company,category').eq('is_active', true).order('name');
    members = data || [];
  } catch {}
  if (!members.length && typeof MEMBERS_DEFAULT !== 'undefined') members = MEMBERS_DEFAULT.map(m => ({ name: m.name }));
  members.forEach(m => { pSel.add(new Option(m.name, m.name)); wSel.add(new Option(m.name, m.name)); });
  // 링크로 발표자 지정 (?presenter=이름)
  const pre = new URLSearchParams(location.search).get('presenter');
  const showCo = () => { const m = members.find(x => x.name === pSel.value); coEl.textContent = m ? [m.category, m.company].filter(Boolean).join(' · ') : ''; };
  if (pre && members.some(m => m.name === pre)) pSel.value = pre;
  showCo();
  pSel.addEventListener('change', showCo);
  form.addEventListener('change', e => { if (e.target.type === 'radio') e.target.closest('.ff-q')?.classList.remove('miss'); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    const errP = form.querySelector('[data-err=presenter]');
    errP.classList.toggle('show', !pSel.value); if (!pSel.value) ok = false;
    const row = {
      form_version: 2, presenter_name: pSel.value, writer_name: wSel.value || null,
      referral_text: form.referral_text.value.trim() || null,
      referral_methods: [...form.querySelectorAll('input[name=method]:checked')].map(i => i.value),
      idea: form.idea.value.trim() || null, memorable: form.memorable.value.trim() || null, change_one: form.change_one.value.trim() || null,
    };
    if (!row.referral_methods.length) row.referral_methods = null;
    let firstMiss = null;
    [...FF_A, ...FF_B].forEach(q => {
      const c = form.querySelector(`input[name="${q.key}"]:checked`);
      const box = form.querySelector(`.ff-q[data-q="${q.key}"]`);
      box.classList.toggle('miss', !c);
      if (c) row[q.key] = +c.value; else { ok = false; firstMiss = firstMiss || box; }
    });
    form.querySelector('[data-err=scale]').classList.toggle('show', !!firstMiss);
    if (!ok) { (pSel.value ? firstMiss : pSel).scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const btn = form.querySelector('.ff-submit');
    btn.disabled = true; btn.textContent = '제출 중...';
    const { error } = await sb.from('feature_feedback').insert([row]);
    if (error) { alert('제출 오류: ' + error.message); btn.disabled = false; btn.textContent = '피드백 제출하기'; return; }
    form.reset(); if (pre) pSel.value = pre; showCo();
    btn.disabled = false; btn.textContent = '피드백 제출하기';
    opts.onDone && opts.onDone(row);
  });
}

/* ── 결과 ──
   opts: { single: 발표자 1명 화면, canDelete: 개별 응답 삭제, linkFn(name) → 결과 공유 URL } */
function ffChip(v, max) {
  if (v == null) return '<span class="ffr-chip ffr-na">—</span>';
  const r = v / max;
  return `<span class="ffr-chip ${r >= 0.84 ? 'ffr-hi' : r >= 0.6 ? 'ffr-mid' : 'ffr-lo'}">${v.toFixed(1)}</span>`;
}
function ffGroup(rows) {
  const map = {};
  rows.forEach(r => { (map[r.presenter_name] = map[r.presenter_name] || []).push(r); });
  return Object.entries(map).map(([name, recs]) => {
    const v2 = recs.filter(ffIsV2), v1 = recs.filter(r => !ffIsV2(r));
    const A = ffSum(v2, FF_A), B = ffSum(v2, FF_B);
    const a1 = FF_V1.map(q => ffAvg(v1, q.key)).filter(x => x != null);
    const v1avg = a1.length ? a1.reduce((s, x) => s + x, 0) / a1.length : null;
    return { name, recs, v2, v1, A, B, T: A != null && B != null ? A + B : null, v1avg };
  }).sort((x, y) => (y.T ?? -1) - (x.T ?? -1) || (y.v1avg ?? 0) - (x.v1avg ?? 0));
}

function ffSummaryTable(groups) {
  if (!groups.length) return '';
  const hasOld = groups.some(g => g.v1.length);
  return `<div style="overflow-x:auto;margin-bottom:18px"><table class="ffr-tbl">
    <thead><tr><th>발표자</th><th>응답</th><th>A 발표 역량<br>/25</th><th>B 리퍼럴 연결력<br>/25</th><th>총점<br>/50</th><th>리퍼럴 후보</th>${hasOld ? '<th>이전 양식<br>/5</th>' : ''}</tr></thead>
    <tbody>${groups.map(g => `<tr>
      <td style="font-weight:800">${ffEsc(g.name)}</td><td>${g.v2.length}${g.v1.length ? `<small style="color:#9ca3af"> +${g.v1.length}</small>` : ''}</td>
      <td>${ffChip(g.A, 25)}</td><td>${ffChip(g.B, 25)}</td><td>${ffChip(g.T, 50)}</td>
      <td>${g.v2.filter(r => r.referral_text || (r.referral_methods || []).length).length || '—'}</td>
      ${hasOld ? `<td>${ffChip(g.v1avg, 5)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}

function ffCard(g, opts = {}) {
  const id = 'ffr-' + Math.random().toString(36).slice(2, 8);
  const who = r => `${r.writer_name ? ffEsc(r.writer_name) : '익명'} · ${r.created_at.slice(0, 10)}`;
  const box = (title, qs, sum) => `<div class="ffr-box"><h4>${title}<span>${ffF1(sum)} / 25</span></h4>${qs.map(q => {
    const v = ffAvg(g.v2, q.key);
    return `<div class="ffr-q${v != null && v < 3.5 ? ' low' : ''}"><span class="t">${q.tag}</span><span class="bar"><i style="width:${v ? v / 5 * 100 : 0}%"></i></span><span class="v">${ffF1(v)}</span></div>`;
  }).join('')}</div>`;
  const list = (title, key) => {
    const items = g.v2.filter(r => r[key]);
    return items.length ? `<div class="ffr-sec"><h5>${title} <span style="color:#9ca3af;font-weight:400">${items.length}</span></h5>${items.map(r => `<div class="ffr-item">${ffEsc(r[key])}<div class="who">${who(r)}</div></div>`).join('')}</div>` : '';
  };
  const hasDirect = r => (r.referral_methods || []).includes(FF_METHODS[0]);
  const refs = g.v2.filter(r => r.referral_text || (r.referral_methods || []).length).sort((a, b) => hasDirect(b) - hasDirect(a));
  const share = opts.linkFn ? `<button type="button" class="ffr-toggle" style="margin:4px 0 0" data-link="${ffEsc(opts.linkFn(g.name))}" onclick="navigator.clipboard.writeText(this.dataset.link).then(()=>{this.textContent='✅ 복사됨';setTimeout(()=>this.textContent='🔗 결과 공유링크 복사',1500)})">🔗 결과 공유링크 복사</button>` : '';
  return `<div class="ffr-card">
    <div class="ffr-head">
      <div><div class="ffr-name">${ffEsc(g.name)}</div><div class="ffr-meta">응답 ${g.v2.length}건${g.v1.length ? ` · 이전 양식 ${g.v1.length}건` : ''}</div>${share}</div>
      ${g.v2.length ? `<div class="ffr-total"><b>${ffF1(g.T)}</b><span> / 50</span><div class="ffr-sub2">A ${ffChip(g.A, 25)} B ${ffChip(g.B, 25)}</div></div>` : ''}
    </div>
    ${g.v2.length ? `<div class="ffr-grid">${box('A. 발표 역량', FF_A, g.A)}${box('B. 리퍼럴 연결력', FF_B, g.B)}</div>` : ''}
    ${refs.length ? `<div class="ffr-sec"><h5>🤝 연결 가능한 리퍼럴 <span style="color:#9ca3af;font-weight:400">${refs.length}</span></h5>${refs.map(r => `
      <div class="ffr-item${hasDirect(r) ? ' direct' : ''}">${(r.referral_methods || []).map(m => `<span class="m">${ffEsc(m)}</span>`).join('')}${(r.referral_methods || []).length && r.referral_text ? '\n' : ''}${ffEsc(r.referral_text || '')}<div class="who">${who(r)}</div></div>`).join('')}</div>` : ''}
    ${list('💡 도움이 되는 아이디어', 'idea')}
    ${list('⭐ 가장 기억에 남는 한 가지', 'memorable')}
    ${list('🔧 이것 하나만 바꾼다면', 'change_one')}
    ${opts.canDelete && g.v2.length ? `<button type="button" class="ffr-toggle" onclick="const e=document.getElementById('${id}');e.hidden=!e.hidden">📋 개별 응답 ${g.v2.length}건 보기·삭제</button>
      <div id="${id}" hidden>${g.v2.map(r => `<div class="ffr-resp"><div class="top">${who(r)}<span>A ${FF_A.map(q => r[q.key]).join('·')} / B ${FF_B.map(q => r[q.key]).join('·')}</span><button type="button" class="del" onclick="ffDelete(${r.id})" title="삭제">🗑️</button></div></div>`).join('')}</div>` : ''}
    ${g.v1.length ? `<div class="ffr-old"><button type="button" class="ffr-toggle" style="margin:0" onclick="const e=document.getElementById('${id}o');e.hidden=!e.hidden">📁 이전 양식(별점 6문항) ${g.v1.length}건 · 평균 ${ffF1(g.v1avg)} / 5</button>
      <div id="${id}o" hidden style="margin-top:8px">
        <div style="margin-bottom:6px">${FF_V1.map(q => `${q.short} <b>${ffF1(ffAvg(g.v1, q.key))}</b>`).join(' · ')}</div>
        ${g.v1.map(r => `<div class="ffr-resp"><div class="top">${r.created_at.slice(0, 10)}<span>${FF_V1.map(q => r[q.key] ?? '—').join('·')}</span>${opts.canDelete ? `<button type="button" class="del" onclick="ffDelete(${r.id})" title="삭제">🗑️</button>` : ''}</div>${r.comment ? `<div style="margin-top:4px;color:#374151">${ffEsc(r.comment)}</div>` : ''}</div>`).join('')}
      </div></div>` : ''}
  </div>`;
}

function ffRenderResults(el, rows, opts = {}) {
  const groups = ffGroup(rows);
  if (!groups.length) { el.innerHTML = '<div style="text-align:center;padding:40px;color:#9ca3af">아직 피드백이 없습니다.</div>'; return; }
  el.innerHTML = (opts.single ? '' : ffSummaryTable(groups)) + groups.map(g => ffCard(g, opts)).join('');
}