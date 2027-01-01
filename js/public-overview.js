(function () {
  const $ = id => document.getElementById(id);
  let range = '7d';
  let currency = 'USD';
  let requestSequence = 0;
  const isKm = () => document.querySelector('.pill-toggle button.active')?.textContent.trim() === 'ខ្មែរ';
  const cacheKey = () => `lt_public_overview_${range}_${currency}`;
  const money = (value, selectedCurrency = currency) => {
    const digits = selectedCurrency === 'KHR' ? 0 : 2;
    const formatted = Number(value || 0).toLocaleString(isKm() ? 'km-KH' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    return selectedCurrency === 'KHR' ? `${formatted} ៛` : `$${formatted}`;
  };
  const dateText = value => {
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? String(value || '') : date.toLocaleDateString(isKm() ? 'km-KH' : 'en-US', { month: 'short', day: 'numeric' });
  };
  const setStatus = (label, stale = false) => {
    $('overviewSyncStatus').textContent = label;
    $('overviewSyncPill').classList.toggle('stale', stale);
  };

  function hideTooltip() {
    const tooltip = $('overviewTooltip');
    tooltip.hidden = true;
  }
  function showTooltip(circle, point, event) {
    const tooltip = $('overviewTooltip');
    const plot = document.querySelector('.chart-plot').getBoundingClientRect();
    const circleRect = circle.getBoundingClientRect();
    const x = event?.clientX ? event.clientX - plot.left : circleRect.left + circleRect.width / 2 - plot.left;
    const y = event?.clientY ? event.clientY - plot.top : circleRect.top - plot.top;
    tooltip.innerHTML = `<strong>${dateText(point.date)}</strong><br>${money(point.amount)} · ${Number(point.count || 0)} ${isKm() ? 'ប្រតិបត្តិការ' : 'Collections'}`;
    tooltip.style.left = `${Math.max(55, Math.min(plot.width - 55, x))}px`;
    tooltip.style.top = `${Math.max(35, y)}px`;
    tooltip.hidden = false;
  }

  function renderChart(data) {
    const points = Array.isArray(data.series) ? data.series : [];
    const values = points.map(point => Number(point.amount || 0));
    const max = Math.max(1, ...values);
    const min = Math.min(0, ...values);
    const span = Math.max(1, max - min);
    const x = index => points.length <= 1 ? 210 : 5 + index * (410 / (points.length - 1));
    const y = value => 65 - ((value - min) / span) * 54;
    const coordinates = values.map((value, index) => [x(index), y(value)]);
    const path = coordinates.map(([px, py], index) => `${index ? 'L' : 'M'}${px.toFixed(2)} ${py.toFixed(2)}`).join(' ');
    $('collectionsLine').setAttribute('d', path || 'M5 65 L415 65');
    $('collectionsArea').setAttribute('d', coordinates.length
      ? `${path} L${coordinates.at(-1)[0].toFixed(2)} 74 L${coordinates[0][0].toFixed(2)} 74 Z`
      : 'M5 74 L415 74 Z');
    $('collectionsPoints').innerHTML = coordinates.map(([px, py], index) => {
      const point = points[index];
      const endpoint = index === coordinates.length - 1;
      return `<circle class="collection-point${endpoint ? ' endpoint' : ''}" cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${endpoint ? 4.5 : 3}" fill="${endpoint ? '#34d399' : '#38bdf8'}" tabindex="0" role="img" aria-describedby="overviewTooltip" aria-label="${esc(`${dateText(point.date)}, ${money(point.amount)}, ${Number(point.count || 0)} collections`)}"></circle>`;
    }).join('');
    $('collectionsPoints').querySelectorAll('.collection-point').forEach((circle, index) => {
      const point = points[index];
      circle.addEventListener('mouseenter', event => showTooltip(circle, point, event));
      circle.addEventListener('mousemove', event => showTooltip(circle, point, event));
      circle.addEventListener('mouseleave', hideTooltip);
      circle.addEventListener('focus', () => showTooltip(circle, point));
      circle.addEventListener('blur', hideTooltip);
    });
    $('collectionsTotal').innerHTML = `${money(data.headlineTotal)} <span>${currency}</span>`;
    const deltaLabel = isKm() ? 'ធៀបនឹងរយៈពេលមុន' : (data.deltaLabel || 'vs previous period');
    $('collectionsDelta').textContent = `${Number(data.deltaPercent || 0) >= 0 ? '+' : ''}${Number(data.deltaPercent || 0).toFixed(1)}% ${deltaLabel}`;
    $('collectionsCount').textContent = `${Number(data.collectionsCount || 0).toLocaleString()} ${isKm() ? 'ប្រតិបត្តិការ' : 'Collections'}`;
  }

  function render(data, stale = false) {
    if (!data || !Array.isArray(data.series) || !data.cos || !data.capital || data.currency !== currency) return false;
    renderChart(data);
    $('activeCoCount').innerHTML = `${Number(data.cos.onlineCount || 0).toLocaleString()} <span>(CO)</span>`;
    $('activeProvinceCount').textContent = `${Number(data.cos.provincesCount || 0)} ${isKm() ? 'ខេត្ត/រាជធានី' : 'Provinces'}`;
    const codes = Array.isArray(data.cos.topCodes) ? data.cos.topCodes.slice(0, 3) : [];
    const overflow = Math.max(0, Number(data.cos.overflowCount || 0));
    $('activeProvinceBadges').innerHTML = [...codes.map(code => `<span class="province-badge">${esc(code)}</span>`), ...(overflow ? [`<span class="province-badge">+${overflow}</span>`] : [])].join('');
    $('activeProvinceHighlights').innerHTML = (data.cos.highlights || []).slice(0, 3).map(item => `<span class="branch-pill">${esc(item.label)} · ${Number(item.count || 0)} ${isKm() ? 'CO' : 'COs'}</span>`).join('');

    const capital = data.capital;
    const activePercent = Math.max(0, Math.min(100, Number(capital.activePercent || 0)));
    $('capitalTotal').innerHTML = `${money(capital.total)} <span>${currency}</span>`;
    $('capitalRatio').textContent = `${activePercent.toFixed(1)}% · ${isKm() ? 'សកម្ម' : 'Active'}`;
    $('capitalDonutValue').textContent = `${activePercent.toFixed(0)}%`;
    const circumference = 2 * Math.PI * 19;
    $('capitalRing').style.strokeDasharray = String(circumference);
    $('capitalRing').style.strokeDashoffset = String(circumference * (1 - activePercent / 100));
    $('capitalBreakdown').textContent = `${isKm() ? 'បានបញ្ចេញ' : 'Disbursed'}: ${money(capital.disbursed)} · ${isKm() ? 'នៅសល់' : 'Available'}: ${money(capital.available)}`;
    $('topProvinceCapital').innerHTML = (capital.topProvinces || []).map(item => `<span class="branch-pill">${esc(item.name)}: ${esc(item.summary)}</span>`).join('');
    if (!data.cos.topCodes?.length) $('activeProvinceBadges').innerHTML = `<span class="province-badge">${isKm() ? 'មិនទាន់មាន' : 'None'}</span>`;
    if (!capital.topProvinces?.length) $('topProvinceCapital').innerHTML = `<span class="branch-pill">${isKm() ? 'មិនទាន់មានទិន្នន័យ' : 'No province totals'}</span>`;

    const updatedAt = new Date(data.updatedAt);
    $('overviewUpdatedAt').textContent = Number.isNaN(updatedAt.getTime()) ? '' : `${isKm() ? 'ធ្វើបច្ចុប្បន្នភាព' : 'Last updated'} ${updatedAt.toLocaleString(isKm() ? 'km-KH' : 'en-US')}`;
    setStatus(stale ? (isKm() ? 'ទិន្នន័យរក្សាទុក · អាចហួសសម័យ' : 'Cached · may be stale') : (isKm() ? 'ធ្វើសមកាលកម្មផ្ទាល់' : 'Live Sync'), stale);
    $('overviewError').hidden = true;
    $('overviewError').textContent = '';
    return true;
  }

  async function load() {
    const sequence = ++requestSequence;
    setStatus(isKm() ? 'កំពុងផ្ទុក...' : 'Loading…');
    document.querySelector('.glass-card.full')?.classList.add('overview-loading');
    try {
      const response = await Api.getPublicOverview({ range, currency });
      if (sequence !== requestSequence) return;
      if (!render(response.data)) throw new Error('Invalid public overview response');
      localStorage.setItem(cacheKey(), JSON.stringify(response.data));
    } catch (error) {
      if (sequence !== requestSequence) return;
      let cached = null;
      try { cached = JSON.parse(localStorage.getItem(cacheKey()) || 'null'); } catch (_) {}
      const apiError = error?.status
        ? `${isKm() ? 'API មានកំហុស' : 'API error'} HTTP ${error.status}: ${error.message}`
        : `${isKm() ? 'កំហុសការតភ្ជាប់' : 'Connection error'}: ${error?.message || 'Unable to reach the API'}`;
      if (render(cached, true)) {
        $('overviewError').textContent = `${apiError} · ${isKm() ? 'កំពុងបង្ហាញទិន្នន័យរក្សាទុក' : 'showing cached data'}`;
        $('overviewError').hidden = false;
      } else {
        $('collectionsTotal').textContent = '—';
        $('collectionsDelta').textContent = '—';
        $('collectionsCount').textContent = '—';
        $('activeCoCount').textContent = '—';
        $('activeProvinceCount').textContent = '—';
        $('capitalTotal').textContent = '—';
        $('capitalRatio').textContent = '—';
        $('capitalBreakdown').textContent = '—';
        $('capitalDonutValue').textContent = '—';
        $('capitalRing').style.strokeDashoffset = String(2 * Math.PI * 19);
        $('activeProvinceBadges').innerHTML = '';
        $('activeProvinceHighlights').innerHTML = '';
        $('topProvinceCapital').innerHTML = '';
        $('collectionsLine').setAttribute('d', 'M5 65 L415 65');
        $('collectionsArea').setAttribute('d', 'M5 65 L415 65 L415 74 L5 74 Z');
        $('collectionsPoints').innerHTML = '';
        setStatus(`${error?.status ? `API error ${error.status}` : (isKm() ? 'គ្មានការតភ្ជាប់' : 'Connection error')} · ${isKm() ? 'គ្មានទិន្នន័យរក្សាទុក' : 'no cached data'}`, true);
        $('overviewError').textContent = apiError;
        $('overviewError').hidden = false;
      }
    } finally {
      if (sequence === requestSequence) document.querySelector('.glass-card.full')?.classList.remove('overview-loading');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('overviewRange').addEventListener('change', event => { range = event.target.value; hideTooltip(); load(); });
    document.querySelectorAll('[data-overview-currency]').forEach(button => button.addEventListener('click', () => {
      currency = button.dataset.overviewCurrency;
      document.querySelectorAll('[data-overview-currency]').forEach(item => item.classList.toggle('active', item === button));
      hideTooltip();
      load();
    }));
    window.addEventListener('loan-tracker-language-change', () => {
      try { const cached = JSON.parse(localStorage.getItem(cacheKey()) || 'null'); if (cached) render(cached, true); } catch (_) {}
      load();
    });
    load();
  });
})();
