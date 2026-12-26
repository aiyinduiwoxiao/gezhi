(() => {
  格致数据对象.设置.显底栏 = true;
  应用显底栏();
  const 条 = document.getElementById('数据工具');
  const r = 条.getBoundingClientRect();
  const 项 = [...条.children].filter(e => e.offsetParent !== null);
  const 行高 = 项[0] ? 项[0].getBoundingClientRect().height : 0;
  const 点 = document.elementFromPoint(r.left + 4, r.top + 4);
  return JSON.stringify({
    内宽: innerWidth, 内高: innerHeight,
    左: Math.round(r.left), 右: Math.round(r.right), 上: Math.round(r.top), 高: Math.round(r.height), 行高: Math.round(行高),
    换行: r.height > 行高 * 1.8,
    不溢出: r.left >= 0 && r.right <= innerWidth + 0.5,
    滚动宽: 条.scrollWidth, 客户宽: 条.clientWidth,
    空白穿透: !条.contains(点),
    点标签: 点 ? (点.id || 点.className || 点.tagName) : null,
    项数: 项.length
  });
})()