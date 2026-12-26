// 演示/录屏用场景库：格致 页面里执行。
// 用法见 演示/演示.sh —— 每个「步骤」执行一次、截一张图，最后拼成 gif 和一张缩略图。
// 页面侧只有两个入口：__场景表、__走一步()。

// —— 基础小工具（页面的 建块/更新块形 等直接复用）——
function 新页() {
  页.块集 = [];
  for (const [, 元] of 块元素表) 元.remove(); // 清掉上一场景留下的元素（换页时画页的清理不一定跟得上）
  块元素表.clear();
  页.新块号 = (页.新块号 || 1) + 1000; // 别撞上已删块的号，否则会留孤儿元素
  页.行数 = 0;
  页.列数 = 0;
  勾(false);
  勾板(false);
  刷();
}

function 造(行, 列, 内容, 上级) {
  const 块 = {
    号: 页.新块号++, 行, 列, 高: 1, 宽: 1,
    内容, 父块号: 上级 ? 上级.号 : null, 类型: "普通"
  };
  页.块集.push(块);
  更新块形(块);
  return 块;
}

function 刷() {
  重算页行列数(页);
  更新格面形();
  画页();
  视口.scrollTop = 0;
  视口.scrollLeft = 0;
}

function 界() { return 格面.getBoundingClientRect(); }
function 像素(行, 列, 偏x, 偏y) {
  const r = 界();
  return {
    x: r.left + (列 - 1) * 字格边长 + (偏x === undefined ? 字格边长 / 2 : 偏x),
    y: r.top + (行 - 1) * 字格边长 + (偏y === undefined ? 字格边长 / 2 : 偏y)
  };
}
function 派(目标, 类, 座) {
  目标.dispatchEvent(new PointerEvent(类, {
    clientX: 座.x, clientY: 座.y, bubbles: true, cancelable: true,
    button: 0, buttons: 1, pointerId: 1, pointerType: "mouse"
  }));
}

// 拖到某格（空白处）：按下→越过阈值→移动到格子→松手
function 拖到格(源, 行, 列) {
  const 起 = 像素(源.行, 源.列);
  const 止 = 像素(行, 列);
  派(格面, "pointerdown", 起);
  派(window, "pointermove", { x: 起.x + 4, y: 起.y + 4 });
  派(window, "pointermove", 止);
  派(window, "pointerup", 止);
  刷();
}

// 拖到某个块上：区 = 上/下/左/中（中＝拖入成为子块）
function 拖到块(源, 目标, 区) {
  const 宽 = 目标.宽 * 字格边长;
  const 高 = 目标.高 * 字格边长;
  const 心 = 字格边长 / 2;
  const 偏 = 区 === "上" ? [心, 2] : 区 === "下" ? [心, 高 - 2] : 区 === "左" ? [2, 心] : [心, 心];
  const 起 = 像素(源.行, 源.列);
  const 止 = 像素(目标.行, 目标.列, 偏[0], 偏[1]);
  派(格面, "pointerdown", 起);
  派(window, "pointermove", { x: 起.x + 4, y: 起.y + 4 });
  派(window, "pointermove", 止);
  派(window, "pointerup", 止);
  刷();
}

// 拖到一半（不松手）：用来截「拖动中」的画面
function 拖到一半(源, 目标, 区) {
  const 心 = 字格边长 / 2;
  const 偏 = 区 === "上" ? [心, 2] : 区 === "下" ? [心, 目标.高 * 字格边长 - 2] : 区 === "左" ? [2, 心] : [心, 心];
  const 起 = 像素(源.行, 源.列);
  const 止 = 像素(目标.行, 目标.列, 偏[0], 偏[1]);
  派(格面, "pointerdown", 起);
  派(window, "pointermove", { x: 起.x + 4, y: 起.y + 4 });
  派(window, "pointermove", 止);
  window.__止 = 止;
}
function 松手() {
  派(window, "pointerup", window.__止 || 像素(1, 1));
  刷();
}

function 折(块) { 折块(块); 刷(); }
function 展(块) { 折块(块); 刷(); }
function 勾(开) { 碰撞开关.checked = 开; 碰撞开关.dispatchEvent(new Event("change", { bubbles: true })); }
function 勾板(开) { 板推开关.checked = 开; 板推开关.dispatchEvent(new Event("change", { bubbles: true })); }
function 勾显块框(开) { 显块框开关.checked = 开; 显块框开关.dispatchEvent(new Event("change", { bubbles: true })); }
function 勾显板框(开) { 显板框开关.checked = 开; 显板框开关.dispatchEvent(new Event("change", { bubbles: true })); }
function 勾拖板(开) { 拖板开关.checked = 开; 拖板开关.dispatchEvent(new Event("change", { bubbles: true })); }
function 双击拖(块, 行, 列) { // 双击解锁，第二下不抬手直接拖
  const 座 = 像素(块.行, 块.列, 字格边长 / 2, 字格边长 / 2);
  派(格面, "pointerdown", 座); 派(window, "pointerup", 座);
  const 止 = 像素(行, 列, 字格边长 / 2, 字格边长 / 2);
  派(格面, "pointerdown", 座);
  派(window, "pointermove", { x: 座.x + 4, y: 座.y + 4 });
  派(window, "pointermove", 止);
  派(window, "pointerup", 止);
  刷();
}

function 双击块(块) {
  const 座 = 像素(块.行, 块.列, 字格边长 / 2, 字格边长 / 2);
  格面.dispatchEvent(new MouseEvent("dblclick", { clientX: 座.x, clientY: 座.y, bubbles: true }));
}

// 帧上写字幕（不会被截图漏掉）
function 标(文) {
  let 元 = document.getElementById("演示字幕");
  if (!元) {
    元 = document.createElement("div");
    元.id = "演示字幕";
    元.style.cssText = "position:fixed;left:8px;bottom:44px;z-index:999;max-width:96vw;white-space:pre;"
      + "font:14px/1.5 system-ui;color:#fff;background:rgba(0,0,0,.82);border:1px solid #777;padding:6px 10px;pointer-events:none";
    document.body.appendChild(元);
  }
  元.textContent = 文;
}

// —— 预制场景：每个场景是若干步骤，步骤名会当成字幕截进去 ——
const 场景表 = {
  "折叠拖入": {
    说明: "两棵都收起，把一棵拖进另一棵（收起态不该出现子块），再展开",
    步骤: () => {
      const 入一 = 造(1, 1, "入一");
      const 入子 = 造(2, 2, "入子", 入一);
      造(3, 3, "入孙", 入子);
      const 被拖 = 造(6, 1, "被拖");
      造(7, 2, "被拖子", 被拖);
      刷();
      return [
        { 名: "两棵树：入一（带子、孙）、被拖（带子）", 做: () => {} },
        { 名: "两棵都收起", 做: () => { 折(入一); 折(被拖); } },
        { 名: "把「被拖」拖到「入一」里：收起态不显示子块", 做: () => { 拖到块(被拖, 入一, "中"); } },
        { 名: "展开「入一」：收进去的那一支排在原有子块之后", 做: () => { 展(入一); } }
      ];
    }
  },

  "折叠孙辈跟随": {
    说明: "收起的是子块时，拖它的祖先——藏在子块里的孙辈要跟着走",
    步骤: () => {
      const 父 = 造(3, 1, "父");
      const 子 = 造(4, 2, "子", 父);
      const 孙 = 造(5, 2, "孙", 子);
      造(9, 1, "别的");
      刷();
      return [
        { 名: "父/子/孙，另外还有一块「别的」", 做: () => {} },
        { 名: "收起「子」（孙辈藏进子块里）", 做: () => { 折(子); } },
        { 名: "拖「父」往上：孙辈要跟着走，不能留在原地", 做: () => { 拖到格(父, 1, 1); } },
        { 名: "展开「子」：孙就在父的子树里", 做: () => { 展(子); } }
      ];
    }
  },

  "碰撞让位": {
    说明: "碰撞开着：被推的块落到前一个同级块的子树底之下，不插进行缝",
    步骤: () => {
      勾(true);
      const 父 = 造(1, 1, "父");
      const 甲 = 造(3, 1, "甲第一行\n甲第二行", 父);
      造(5, 1, "乙", 父);
      const 拖块 = 造(9, 1, "拖块第一行\n拖块第二行");
      刷();
      return [
        { 名: "父底下两个子块，另有要拖进来的两块高块", 做: () => {} },
        { 名: "把两块高块拖到 2-1：碰撞把子块往下让", 做: () => { 拖到一半(拖块, 父, "中"); } },
        { 名: "松手落位", 做: () => { 松手(); } }
      ];
    }
  },

  "板推框": {
    说明: "板推开着：每棵块树的整体边界画出框，别的块压不进收起的空位",
    步骤: () => {
      勾(false);
      const 左 = 造(1, 1, "左边这棵");
      造(2, 2, "子块", 左);
      const 右 = 造(1, 8, "右边这棵");
      造(2, 9, "它的子块", 右);
      const 白 = 造(6, 1, "要拖进来的块");
      刷();
      return [
        { 名: "两棵树 + 一个块", 做: () => {} },
        { 名: "打开板推：框＝块连子孙", 做: () => { 勾板(true); } },
        { 名: "把块拖到两棵树之间", 做: () => { 拖到格(白, 3, 2); } }
      ];
    }
  },
  "板框": {
    说明: "板框＝一棵块树的整体边界（蓝框）；拖动时只画板框，显块框/显板框 可常显",
    步骤: () => {
      const 甲 = 造(1, 1, "甲（这块板）");
      const 甲子 = 造(2, 2, "甲子", 甲);
      造(3, 3, "甲孙", 甲子);
      const 乙 = 造(6, 6, "乙（另一块板）");
      造(7, 7, "乙子", 乙);
      刷();
      return [
        { 名: "两块板（块树）", 做: () => {} },
        { 名: "打开「显板框」：每块板画一个整体边界", 做: () => { 勾显板框(true); } },
        { 名: "再开「显块框」：单个块的虚线框也显出来", 做: () => { 勾显块框(true); } },
        { 名: "拖动中：开关里的框都不显示；只有跟它压在一起的板才显示框", 做: () => { 拖到一半(甲, 乙, "中"); } },
        { 名: "松手落位", 做: () => { 松手(); } }
      ];
    }
  },

  "拖板": {
    说明: "拖板打开：单击拖整块板；双击某块解锁后只拖那一块",
    步骤: () => {
      const 甲 = 造(1, 1, "甲（板根）");
      const 甲子 = 造(2, 2, "甲子", 甲);
      造(3, 3, "甲孙", 甲子);
      const 乙 = 造(9, 1, "乙");
      刷();
      return [
        { 名: "一块板 + 另一块", 做: () => {} },
        { 名: "打开「拖板」：单击拖整块板", 做: () => { 勾拖板(true); } },
        { 名: "拖子块：整块板跟着走（拖动中显示板框）", 做: () => { 拖到一半(甲子, 乙, "上"); } },
        { 名: "松手落位", 做: () => { 松手(); } },
        { 名: "双击子块并不抬手直接拖：只动这一块，板根留在原地", 做: () => { 双击拖(甲子, 12, 5); } },
        { 名: "再双击锁回去（之后单击又是拖整块板）", 做: () => { 双击块(甲子); } }
      ];
    }
  },

  "导入md": {
    说明: "两个 logseq 大纲导入成两块「页面标题块」并排平铺，各自带块树",
    步骤: () => {
      const 一 = ["title:: 格致设计", "alias:: 格致", "", "- 页", "  - 块集", "    - 坐标是权威", "  - 光标", "- 板", "  - 块树", ""].join("\n");
      const 二 = ["- 实", "  - 源文件表", "  - 调用图", ""].join("\n");
      let 标题们 = [];
      return [
        { 名: "空页", 做: () => {} },
        { 名: "导入两个 md：标题块默认收起、一排排格子（数字＝这页行数）", 做: () => {
          标题们 = 导入大纲们([{ 名: "格致设计.md", 文本: 一 }, { 名: "实.md", 文本: 二 }]);
          重算页行列数(页);
        } },
        { 名: "双击标题块＝展开这一页（再双击收起；碰撞开着时被压住的页会被推开）", 做: () => {
          const 块 = 标题们[0];
          if (!块) return;
          const 座 = 像素(块.行, 块.列, 字格边长 / 2, 字格边长 / 2);
          格面.dispatchEvent(new MouseEvent("dblclick", { clientX: 座.x, clientY: 座.y, bubbles: true }));
          重算页行列数(页);
        } }
      ];
    }
  }

};

window.__场景表 = 场景表;
window.__步骤 = [];
window.__第 = 0;
window.__走一步 = () => {
  const 表 = window.__场景表[window.__要的场景];
  if (!表) return "没有这个场景：" + window.__要的场景;
  if (window.__步骤.length === 0) {
    新页();
    window.__步骤 = 表.步骤();
  }
  if (window.__第 >= window.__步骤.length) return "完";
  const 步 = window.__步骤[window.__第++];
  标("第 " + window.__第 + "/" + window.__步骤.length + " 步：" + 步.名);
  步.做();
  刷();
  return 步.名;
};

JSON.stringify(Object.keys(场景表));