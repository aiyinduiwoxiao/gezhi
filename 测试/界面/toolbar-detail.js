(() => {
  格致数据对象.设置.显底栏 = true;
  应用显底栏();
  const 条 = document.getElementById('数据工具');
  const r = 条.getBoundingClientRect();
  const 子 = [...条.children].filter(e => e.getBoundingClientRect().width > 0);
  const 行 = new Map();
  for (const e of 子) {
    const b = e.getBoundingClientRect();
    const 键 = Math.round(b.top);
    if (!行.has(键)) 行.set(键, []);
    行.get(键).push({ 文: (e.textContent || '').trim().slice(0, 12), 左: Math.round(b.left), 右: Math.round(b.right), 宽: Math.round(b.width) });
  }
  const cs = getComputedStyle(条);
  return JSON.stringify({
    内宽: innerWidth,
    条: { 左: Math.round(r.left), 右: Math.round(r.right), 宽: Math.round(r.width), 高: Math.round(r.height) },
    样式: { flexWrap: cs.flexWrap, justify: cs.justifyContent, maxWidth: cs.maxWidth, pointer: cs.pointerEvents, overflow: cs.overflowX },
    滚动宽: 条.scrollWidth, 客户宽: 条.clientWidth,
    子数: 子.length,
    行: [...行.entries()].map(([上, 项们]) => ({ 上, 左: Math.min(...项们.map(x => x.左)), 右: Math.max(...项们.map(x => x.右)), 项数: 项们.length, 项: 项们 }))
  });
})()