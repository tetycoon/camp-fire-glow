// The oversized word behind the robot. Letters sit in clipped slots and
// slide through when the word changes.
export function bigWord(el, { width = 0.92, height = 0.3 } = {}) {
  let row = null, text = '';

  const fit = (r) => {
    r.style.fontSize = '100px';
    const size = Math.min((el.clientWidth * width * 100) / r.offsetWidth, (el.clientHeight * height) / 0.7);
    r.style.fontSize = `${size}px`;
  };
  new ResizeObserver(() => row && fit(row)).observe(el);
  document.fonts?.ready.then(() => row && fit(row));

  return (next) => {
    if (next === text) return;
    text = next;
    const old = row;
    row = document.createElement('span');
    row.className = 'word-row';
    row.innerHTML = [...next].map((ch, i) => `<span class="slot"><span style="--i:${i}">${ch}</span></span>`).join('');
    el.append(row);
    fit(row);
    if (old) {
      row.style.setProperty('--wait', '340ms'); // let the old letters clear first
      old.classList.add('is-leaving');
      setTimeout(() => old.remove(), 900);
    }
  };
}
