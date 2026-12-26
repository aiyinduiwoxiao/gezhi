// 工具栏换行验证（Firefox 版）：注入检查脚本，收集 #数据工具 的几何信息。
// 用法：node 测试/界面/toolbar-server.mjs
//       另开终端：firefox --headless --no-remote --profile <临时 profile> --window-size=700,600 http://127.0.0.1:8750/
// 结果写到 测试/界面/工具栏结果.json（已 gitignore）。
import http from 'node:http';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const 主页路径 = fileURLToPath(new URL('../../格致.html', import.meta.url));
const 结果路径 = fileURLToPath(new URL('./工具栏结果.json', import.meta.url));
const 主页 = fs.readFileSync(主页路径, 'utf8');

const 检查 = "<script>\n" +
  "格致数据对象.设置.显底栏 = true; 应用显底栏();\n" +
  "setTimeout(() => {\n" +
  "  const 条 = document.getElementById('数据工具');\n" +
  "  const r = 条.getBoundingClientRect();\n" +
  "  const 项 = [...条.children].filter(e => e.offsetParent !== null);\n" +
  "  const 行高 = 项[0] ? 项[0].getBoundingClientRect().height : 0;\n" +
  "  const 点 = document.elementFromPoint(r.left + 4, r.top + 4);\n" +
  "  fetch('/collect', { method: 'POST', body: JSON.stringify({\n" +
  "    内宽: innerWidth, 内高: innerHeight,\n" +
  "    左: Math.round(r.left), 右: Math.round(r.right), 上: Math.round(r.top), 高: Math.round(r.height), 行高: Math.round(行高),\n" +
  "    换行: r.height > 行高 * 1.8,\n" +
  "    不溢出: r.left >= 0 && r.right <= innerWidth + 0.5,\n" +
  "    滚动宽: 条.scrollWidth, 客户宽: 条.clientWidth,\n" +
  "    空白穿透: !条.contains(点),\n" +
  "    点标签: 点 ? (点.id || 点.className || 点.tagName) : null\n" +
  "  }) });\n" +
  "}, 200);\n" +
  "</" + "script>\n";

const 末尾 = 主页.lastIndexOf('</' + 'script>') + ('</' + 'script>').length;
const 页面 = 主页.slice(0, 末尾) + '\n' + 检查 + 主页.slice(末尾);

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/collect') {
    let body = '';
    req.on('data', d => body += d);
    req.on('end', () => {
      fs.writeFileSync(结果路径, body);
      res.end('ok');
      console.log('结果：' + 结果路径);
      console.log(body);
      server.close();
    });
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(页面);
});
server.listen(8750, '127.0.0.1', () => console.log('打开 http://127.0.0.1:8750/'));
