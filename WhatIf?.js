(function(Scratch) {
  'use strict';
  const { BlockType, ArgumentType } = Scratch;

  const KEY_MAP = {
    'space': 'space', 'enter': 'enter', 'escape': 'escape', 'tab': 'tab',
    'up arrow': 'arrowup', 'down arrow': 'arrowdown',
    'left arrow': 'arrowleft', 'right arrow': 'arrowright',
    'shift': 'shift', 'control': 'control', 'alt': 'alt'
  };

  function normalizeKey(k) {
    const s = String(k).toLowerCase();
    return KEY_MAP[s] || s;
  }

  function toBool(v) {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0 && !Number.isNaN(v);
    const s = String(v).trim().toLowerCase();
    if (s === 'true' || s === '1') return true;
    if (s === 'false' || s === '0' || s === '') return false;
    return Boolean(v);
  }

  class WhatIfExtension {
    constructor() {
      this.prev = new Map();
    }

    getInfo() {
      return {
        id: 'whatif',
        name: 'What if?',
        color1: '#8ECAE6',
        color2: '#6BB3D6',
        color3: '#4A94B8',
        menus: {
          spriteMenu: {
            acceptReporters: true,
            items: 'getSpriteNames'
          },
          keyMenu: {
            acceptReporters: true,
            items: [
              'a','b','c','d','e','f','g','h','i','j','k','l','m',
              'n','o','p','q','r','s','t','u','v','w','x','y','z',
              '0','1','2','3','4','5','6','7','8','9',
              'space','enter','up arrow','down arrow','left arrow','right arrow',
              'shift','control','alt','tab','escape'
            ]
          },
          modMenu: {
            acceptReporters: false,
            items: ['无', 'shift', 'control', 'alt']
          }
        },
        blocks: [
          // ===== 空布尔 =====
          { opcode: 'returnBool', blockType: BlockType.BOOLEAN, text: '返回 [VAL]',
            arguments: { VAL: { type: ArgumentType.STRING, defaultValue: '' } } },

          // ===== 比较 =====
          { opcode: 'equals', blockType: BlockType.BOOLEAN, text: '[A] = [B]',
            arguments: { A: { type: ArgumentType.STRING, defaultValue: '' }, B: { type: ArgumentType.STRING, defaultValue: '' } } },
          { opcode: 'neq', blockType: BlockType.BOOLEAN, text: '[A] ≠ [B]',
            arguments: { A: { type: ArgumentType.STRING, defaultValue: '' }, B: { type: ArgumentType.STRING, defaultValue: '' } } },
          { opcode: 'gt', blockType: BlockType.BOOLEAN, text: '[A] > [B]',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 }, B: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'lt', blockType: BlockType.BOOLEAN, text: '[A] < [B]',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 }, B: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'gte', blockType: BlockType.BOOLEAN, text: '[A] ≥ [B]',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 }, B: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'lte', blockType: BlockType.BOOLEAN, text: '[A] ≤ [B]',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 }, B: { type: ArgumentType.NUMBER, defaultValue: 0 } } },

          // ===== 变量变化 =====
          { opcode: 'varChanged', blockType: BlockType.BOOLEAN, text: '变量 [VAR] 改变了？',
            arguments: { VAR: { type: ArgumentType.VARIABLE, defaultValue: '变量' } } },
          { opcode: 'resetVar', blockType: BlockType.COMMAND, text: '重置变量 [VAR] 的变化记录',
            arguments: { VAR: { type: ArgumentType.VARIABLE, defaultValue: '变量' } } },

          // ===== 1. 空间与位置 =====
          { opcode: 'inRect', blockType: BlockType.BOOLEAN, text: '自己是否在矩形 x:[X]~[X2] y:[Y]~[Y2] 内？',
            arguments: {
              X: { type: ArgumentType.NUMBER, defaultValue: -100 }, X2: { type: ArgumentType.NUMBER, defaultValue: 100 },
              Y: { type: ArgumentType.NUMBER, defaultValue: -100 }, Y2: { type: ArgumentType.NUMBER, defaultValue: 100 }
            } },
          { opcode: 'pointInRect', blockType: BlockType.BOOLEAN, text: '点 x:[X] y:[Y] 在矩形 x1:[X1] y1:[Y1] x2:[X2] y2:[Y2] 内？',
            arguments: {
              X: { type: ArgumentType.NUMBER, defaultValue: 0 }, Y: { type: ArgumentType.NUMBER, defaultValue: 0 },
              X1: { type: ArgumentType.NUMBER, defaultValue: -50 }, Y1: { type: ArgumentType.NUMBER, defaultValue: -50 },
              X2: { type: ArgumentType.NUMBER, defaultValue: 50 }, Y2: { type: ArgumentType.NUMBER, defaultValue: 50 }
            } },
          { opcode: 'distToSpriteLt', blockType: BlockType.BOOLEAN, text: '到 [SPRITE] 的距离 < [D]？',
            arguments: {
              SPRITE: { type: ArgumentType.STRING, menu: 'spriteMenu', defaultValue: '角色1' },
              D: { type: ArgumentType.NUMBER, defaultValue: 100 }
            } },
          { opcode: 'fullyInStage', blockType: BlockType.BOOLEAN, text: '完全在舞台内？' },

          // ===== 2. 字符串 =====
          { opcode: 'contains', blockType: BlockType.BOOLEAN, text: '[TEXT] 包含 [SUB]？',
            arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: '' }, SUB: { type: ArgumentType.STRING, defaultValue: '' } } },
          { opcode: 'startsWith', blockType: BlockType.BOOLEAN, text: '[TEXT] 以 [PREFIX] 开头？',
            arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: '' }, PREFIX: { type: ArgumentType.STRING, defaultValue: '' } } },
          { opcode: 'endsWith', blockType: BlockType.BOOLEAN, text: '[TEXT] 以 [SUFFIX] 结尾？',
            arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: '' }, SUFFIX: { type: ArgumentType.STRING, defaultValue: '' } } },
          { opcode: 'isEmpty', blockType: BlockType.BOOLEAN, text: '[TEXT] 是空的？',
            arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: '' } } },
          { opcode: 'isNumeric', blockType: BlockType.BOOLEAN, text: '[TEXT] 是数字？',
            arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: '' } } },
          { opcode: 'lenGt', blockType: BlockType.BOOLEAN, text: '[TEXT] 长度 > [N]？',
            arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: '' }, N: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'inList', blockType: BlockType.BOOLEAN, text: '[TEXT] 在列表 [LIST] 中？',
            arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: '' }, LIST: { type: ArgumentType.LIST, defaultValue: '列表' } } },

          // ===== 3. 类型与边界 =====
          { opcode: 'between', blockType: BlockType.BOOLEAN, text: '[A] 在 [LOW] 和 [HIGH] 之间？',
            arguments: {
              A: { type: ArgumentType.NUMBER, defaultValue: 0 },
              LOW: { type: ArgumentType.NUMBER, defaultValue: 0 },
              HIGH: { type: ArgumentType.NUMBER, defaultValue: 10 }
            } },
          { opcode: 'isInteger', blockType: BlockType.BOOLEAN, text: '[A] 是整数？',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'isEven', blockType: BlockType.BOOLEAN, text: '[A] 是偶数？',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'isOdd', blockType: BlockType.BOOLEAN, text: '[A] 是奇数？',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'isPrime', blockType: BlockType.BOOLEAN, text: '[A] 是质数？',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 2 } } },
          { opcode: 'approx', blockType: BlockType.BOOLEAN, text: '[A] 约等于 [B]？（容差 [TOL]）',
            arguments: {
              A: { type: ArgumentType.NUMBER, defaultValue: 0 },
              B: { type: ArgumentType.NUMBER, defaultValue: 0 },
              TOL: { type: ArgumentType.NUMBER, defaultValue: 0.01 }
            } },
          { opcode: 'isPositive', blockType: BlockType.BOOLEAN, text: '[A] 是正数？',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'isNegative', blockType: BlockType.BOOLEAN, text: '[A] 是负数？',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'isZero', blockType: BlockType.BOOLEAN, text: '[A] 是零？',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'notNumber', blockType: BlockType.BOOLEAN, text: '[A] 不是有效数字？',
            arguments: { A: { type: ArgumentType.STRING, defaultValue: '' } } },
          { opcode: 'isInfinite', blockType: BlockType.BOOLEAN, text: '[A] 是无穷大？',
            arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 0 } } },

          // ===== 4. 列表 =====
          { opcode: 'listEmpty', blockType: BlockType.BOOLEAN, text: '列表 [LIST] 为空？',
            arguments: { LIST: { type: ArgumentType.LIST, defaultValue: '列表' } } },
          { opcode: 'listLenGt', blockType: BlockType.BOOLEAN, text: '列表 [LIST] 长度 > [N]？',
            arguments: { LIST: { type: ArgumentType.LIST, defaultValue: '列表' }, N: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'listContains', blockType: BlockType.BOOLEAN, text: '列表 [LIST] 包含 [ITEM]？',
            arguments: { LIST: { type: ArgumentType.LIST, defaultValue: '列表' }, ITEM: { type: ArgumentType.STRING, defaultValue: '' } } },

          // ===== 5. 时间 =====
          { opcode: 'isWeekend', blockType: BlockType.BOOLEAN, text: '今天是周末？' },
          { opcode: 'isDaytime', blockType: BlockType.BOOLEAN, text: '当前时间在 [S] 点到 [E] 点之间？',
            arguments: { S: { type: ArgumentType.NUMBER, defaultValue: 6 }, E: { type: ArgumentType.NUMBER, defaultValue: 18 } } },
          { opcode: 'isLeapYear', blockType: BlockType.BOOLEAN, text: '[Y] 年是闰年？',
            arguments: { Y: { type: ArgumentType.NUMBER, defaultValue: 2024 } } },
          { opcode: 'timerAfter', blockType: BlockType.BOOLEAN, text: '计时器 > [N] 秒？',
            arguments: { N: { type: ArgumentType.NUMBER, defaultValue: 1 } } },

          // ===== 6. 角度 =====
          { opcode: 'facingNear', blockType: BlockType.BOOLEAN, text: '自己面向接近 [ANGLE]°？（容差 [TOL]°）',
            arguments: { ANGLE: { type: ArgumentType.NUMBER, defaultValue: 90 }, TOL: { type: ArgumentType.NUMBER, defaultValue: 10 } } },
          { opcode: 'isInFront', blockType: BlockType.BOOLEAN, text: '点 x:[X] y:[Y] 在角色前方？',
            arguments: { X: { type: ArgumentType.NUMBER, defaultValue: 0 }, Y: { type: ArgumentType.NUMBER, defaultValue: 0 } } },
          { opcode: 'isBehind', blockType: BlockType.BOOLEAN, text: '点 x:[X] y:[Y] 在角色后方？',
            arguments: { X: { type: ArgumentType.NUMBER, defaultValue: 0 }, Y: { type: ArgumentType.NUMBER, defaultValue: 0 } } },

          // ===== 7. 状态辅助 =====
          { opcode: 'varEmpty', blockType: BlockType.BOOLEAN, text: '变量 [VAR] 是空的/未定义？',
            arguments: { VAR: { type: ArgumentType.VARIABLE, defaultValue: '变量' } } },
          { opcode: 'keyComboDown', blockType: BlockType.BOOLEAN, text: '组合键 [MOD] + [KEY] 被按住？',
            arguments: {
              MOD: { type: ArgumentType.STRING, menu: 'modMenu', defaultValue: 'control' },
              KEY: { type: ArgumentType.STRING, menu: 'keyMenu', defaultValue: 'z' }
            } },
          { opcode: 'mouseOnSprite', blockType: BlockType.BOOLEAN, text: '鼠标在角色上？' },
          { opcode: 'spriteExists', blockType: BlockType.BOOLEAN, text: '角色 [SPRITE] 存在？',
            arguments: { SPRITE: { type: ArgumentType.STRING, menu: 'spriteMenu', defaultValue: '角色1' } } },
          { opcode: 'cloneCountGt', blockType: BlockType.BOOLEAN, text: '角色 [SPRITE] 的克隆体数量 > [N]？',
            arguments: {
              SPRITE: { type: ArgumentType.STRING, menu: 'spriteMenu', defaultValue: '角色1' },
              N: { type: ArgumentType.NUMBER, defaultValue: 0 }
            } },
          { opcode: 'isClone', blockType: BlockType.BOOLEAN, text: '当前角色是克隆体？' },

          // ===== 8. 随机 =====
          { opcode: 'chance', blockType: BlockType.BOOLEAN, text: '[P]% 的概率为真？',
            arguments: { P: { type: ArgumentType.NUMBER, defaultValue: 50 } } },

          // ===== 9. 几何 =====
          { opcode: 'pointInCircle', blockType: BlockType.BOOLEAN, text: '点 x:[X] y:[Y] 在圆 中心x:[CX] y:[CY] 半径:[R] 内？',
            arguments: {
              X: { type: ArgumentType.NUMBER, defaultValue: 0 }, Y: { type: ArgumentType.NUMBER, defaultValue: 0 },
              CX: { type: ArgumentType.NUMBER, defaultValue: 0 }, CY: { type: ArgumentType.NUMBER, defaultValue: 0 },
              R: { type: ArgumentType.NUMBER, defaultValue: 50 }
            } },
          { opcode: 'segmentsIntersect', blockType: BlockType.BOOLEAN, text: '线段 x1:[X1] y1:[Y1] x2:[X2] y2:[Y2] 与 x3:[X3] y3:[Y3] x4:[X4] y4:[Y4] 相交？',
            arguments: {
              X1: { type: ArgumentType.NUMBER, defaultValue: 0 }, Y1: { type: ArgumentType.NUMBER, defaultValue: 0 },
              X2: { type: ArgumentType.NUMBER, defaultValue: 100 }, Y2: { type: ArgumentType.NUMBER, defaultValue: 100 },
              X3: { type: ArgumentType.NUMBER, defaultValue: 0 }, Y3: { type: ArgumentType.NUMBER, defaultValue: 100 },
              X4: { type: ArgumentType.NUMBER, defaultValue: 100 }, Y4: { type: ArgumentType.NUMBER, defaultValue: 0 }
            } }
        ]
      };
    }

    // ===== 空布尔积木 =====
    returnBool(args) {
      return toBool(args.VAL);
    }

    // ===== 运行环境辅助 =====
    _getRuntime(util) {
      if (util && util.runtime) return util.runtime;
      const vm = Scratch.vm;
      if (vm && vm.runtime) return vm.runtime;
      const r = Scratch.runtime;
      if (r && Array.isArray(r.targets)) return r;
      if (r && r.runtime && Array.isArray(r.runtime.targets)) return r.runtime;
      return null;
    }

    getSpriteNames() {
      const rt = this._getRuntime();
      if (!rt || !Array.isArray(rt.targets)) return [{ text: '角色1', value: '角色1' }];
      const seen = new Set();
      const items = [];
      for (const t of rt.targets) {
        if (!t || !t.sprite || !t.sprite.name || t.isStage) continue;
        if (seen.has(t.sprite.name)) continue;
        seen.add(t.sprite.name);
        items.push({ text: t.sprite.name, value: t.sprite.name });
      }
      return items.length ? items : [{ text: '角色1', value: '角色1' }];
    }

    _getList(args, util) {
      const rt = this._getRuntime(util);
      const vm = rt && rt.variableManager;
      if (!vm) return null;
      const raw = args.LIST;
      if (!raw) return null;
      const keys = [];
      if (typeof raw === 'object') {
        if (raw.id) keys.push(raw.id);
        if (raw.name) keys.push(raw.name);
      } else {
        keys.push(raw);
      }
      for (const k of keys) {
        try {
          const l = vm.getList(k);
          if (l) return l;
        } catch (e) {}
      }
      return null;
    }

    _bounds(target, util) {
      const r = util.runtime && util.runtime.renderer;
      if (!r || typeof r.getBounds !== 'function') return null;
      const b = r.getBounds(target.drawableID);
      if (!b) return null;
      if ('left' in b) return b;
      return { left: b.minX, right: b.maxX, bottom: b.minY, top: b.maxY };
    }

    // ===== 比较 =====
    equals(args) { return String(args.A) === String(args.B); }
    neq(args)    { return String(args.A) !== String(args.B); }
    gt(args)     { return Number(args.A) >  Number(args.B); }
    lt(args)     { return Number(args.A) <  Number(args.B); }
    gte(args)    { return Number(args.A) >= Number(args.B); }
    lte(args)    { return Number(args.A) <= Number(args.B); }

    // ===== 变量变化 =====
    varChanged(args) {
      const id = args.VAR.id, current = args.VAR.value;
      if (!this.prev.has(id)) { this.prev.set(id, current); return false; }
      const changed = String(this.prev.get(id)) !== String(current);
      this.prev.set(id, current);
      return changed;
    }
    resetVar(args) { this.prev.set(args.VAR.id, args.VAR.value); }

    // ===== 1. 空间与位置 =====
    inRect(args, util) {
      const x = util.target.x, y = util.target.y;
      const x1 = Math.min(Number(args.X), Number(args.X2)), x2 = Math.max(Number(args.X), Number(args.X2));
      const y1 = Math.min(Number(args.Y), Number(args.Y2)), y2 = Math.max(Number(args.Y), Number(args.Y2));
      return x >= x1 && x <= x2 && y >= y1 && y <= y2;
    }
    pointInRect(args) {
      const x = Number(args.X), y = Number(args.Y);
      const x1 = Math.min(Number(args.X1), Number(args.X2)), x2 = Math.max(Number(args.X1), Number(args.X2));
      const y1 = Math.min(Number(args.Y1), Number(args.Y2)), y2 = Math.max(Number(args.Y1), Number(args.Y2));
      return x >= x1 && x <= x2 && y >= y1 && y <= y2;
    }
    distToSpriteLt(args, util) {
      const name = String(args.SPRITE).trim();
      const runtime = util.runtime, target = util.target;
      let other = runtime.targets.find(t =>
        t.isOriginal && !t.isStage && t.sprite && t.sprite.name === name
      );
      if (!other) other = runtime.targets.find(t =>
        !t.isStage && t.sprite && t.sprite.name === name
      );
      if (!other) return false;
      const dx = target.x - other.x, dy = target.y - other.y;
      return Math.sqrt(dx * dx + dy * dy) < Number(args.D);
    }
    fullyInStage(args, util) {
      const b = this._bounds(util.target, util);
      if (!b) return false;
      return b.left >= -240 && b.right <= 240 && b.bottom >= -180 && b.top <= 180;
    }

    // ===== 2. 字符串 =====
    contains(args) { return String(args.TEXT).includes(String(args.SUB)); }
    startsWith(args) { return String(args.TEXT).startsWith(String(args.PREFIX)); }
    endsWith(args) { return String(args.TEXT).endsWith(String(args.SUFFIX)); }
    isEmpty(args) { return String(args.TEXT).length === 0; }
    isNumeric(args) {
      const s = String(args.TEXT).trim();
      if (s === '') return false;
      return !Number.isNaN(Number(s));
    }
    lenGt(args) { return String(args.TEXT).length > Number(args.N); }
    inList(args, util) {
      const list = this._getList(args, util);
      if (!list) return false;
      return list.value.some(v => String(v) === String(args.TEXT));
    }

    // ===== 3. 类型与边界 =====
    between(args) {
      const a = Number(args.A), lo = Math.min(Number(args.LOW), Number(args.HIGH)), hi = Math.max(Number(args.LOW), Number(args.HIGH));
      return a >= lo && a <= hi;
    }
    isInteger(args) { return Number.isInteger(Number(args.A)); }
    isEven(args) { const n = Number(args.A); return Number.isInteger(n) && n % 2 === 0; }
    isOdd(args) { const n = Number(args.A); return Number.isInteger(n) && Math.abs(n % 2) === 1; }
    isPrime(args) {
      const n = Number(args.A);
      if (!Number.isInteger(n) || n < 2) return false;
      if (n === 2) return true;
      if (n % 2 === 0) return false;
      for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
      return true;
    }
    approx(args) { return Math.abs(Number(args.A) - Number(args.B)) <= Math.abs(Number(args.TOL)); }
    isPositive(args) { return Number(args.A) > 0; }
    isNegative(args) { return Number(args.A) < 0; }
    isZero(args) { return Number(args.A) === 0; }
    notNumber(args) {
      const s = String(args.A).trim();
      if (s === '') return true;
      return Number.isNaN(Number(s));
    }
    isInfinite(args) { return !Number.isFinite(Number(args.A)); }

    // ===== 4. 列表 =====
    listEmpty(args, util) {
      const list = this._getList(args, util);
      return !list || list.value.length === 0;
    }
    listLenGt(args, util) {
      const list = this._getList(args, util);
      if (!list) return false;
      return list.value.length > Number(args.N);
    }
    listContains(args, util) {
      const list = this._getList(args, util);
      if (!list) return false;
      return list.value.some(v => String(v) === String(args.ITEM));
    }

    // ===== 5. 时间 =====
    isWeekend() { const d = new Date().getDay(); return d === 0 || d === 6; }
    isDaytime(args) {
      const h = new Date().getHours(), s = Number(args.S), e = Number(args.E);
      if (s <= e) return h >= s && h < e;
      return h >= s || h < e;
    }
    isLeapYear(args) {
      const y = Number(args.Y);
      return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    }
    timerAfter(args, util) {
      const raw = util.runtime.ioDevices.clock.projectTimer();
      const sec = raw > 10000 ? raw / 1000 : raw;
      return sec > Number(args.N);
    }

    // ===== 6. 角度 =====
    facingNear(args, util) {
      const dir = Number(util.target.direction || 0);
      const target = Number(args.ANGLE), tol = Math.abs(Number(args.TOL));
      let d = Math.abs((dir - target) % 360);
      if (d > 180) d = 360 - d;
      return d <= tol;
    }
    isInFront(args, util) {
      const t = util.target;
      const rad = (90 - (t.direction || 0)) * Math.PI / 180;
      const fx = Math.cos(rad), fy = Math.sin(rad);
      const dx = Number(args.X) - t.x, dy = Number(args.Y) - t.y;
      return dx * fx + dy * fy > 0;
    }
    isBehind(args, util) {
      const t = util.target;
      const rad = (90 - (t.direction || 0)) * Math.PI / 180;
      const fx = Math.cos(rad), fy = Math.sin(rad);
      const dx = Number(args.X) - t.x, dy = Number(args.Y) - t.y;
      return dx * fx + dy * fy < 0;
    }

    // ===== 7. 状态辅助 =====
    varEmpty(args) {
      try {
        const v = args.VAR && args.VAR.value;
        return v === undefined || v === null || String(v).length === 0;
      } catch (e) { return true; }
    }
    keyComboDown(args, util) {
      const rawMod = String(args.MOD);
      const key = normalizeKey(args.KEY);
      const kb = util.runtime.ioDevices.keyboard;
      const pressed = kb.getPressedKeys ? kb.getPressedKeys() : [];
      const hasKey = pressed.some(k => normalizeKey(k) === key);
      if (!hasKey) return false;
      if (rawMod === '无') return true;
      const mod = normalizeKey(rawMod);
      return pressed.some(k => normalizeKey(k) === mod);
    }
    mouseOnSprite(args, util) {
      const r = util.runtime.renderer;
      const mouse = util.runtime.ioDevices.mouse;
      if (!r || !mouse) return false;
      const mx = mouse.getScratchX(), my = mouse.getScratchY();
      if (typeof r.pick === 'function') {
        try {
          const picked = r.pick(mx, my);
          if (picked && typeof picked === 'object' && 'drawableID' in picked) {
            return picked.drawableID === util.target.drawableID;
          }
          if (Array.isArray(picked)) {
            return picked.some(id =>
              id === util.target.drawableID || (id && id.drawableID === util.target.drawableID)
            );
          }
        } catch (e) {}
      }
      const b = this._bounds(util.target, util);
      if (!b) return false;
      return mx >= b.left && mx <= b.right && my >= b.bottom && my <= b.top;
    }
    spriteExists(args, util) {
      const name = String(args.SPRITE).trim();
      return util.runtime.targets.some(t => t.sprite && t.sprite.name === name);
    }
    cloneCountGt(args, util) {
      const name = String(args.SPRITE).trim();
      const n = util.runtime.targets.filter(t =>
        !t.isOriginal && t.visible && t.sprite && t.sprite.name === name
      ).length;
      return n > Number(args.N);
    }
    isClone(args, util) { return !util.target.isOriginal; }

    // ===== 8. 随机 =====
    chance(args) { return Math.random() * 100 < Number(args.P); }

    // ===== 9. 几何 =====
    pointInCircle(args) {
      const x = Number(args.X), y = Number(args.Y), cx = Number(args.CX), cy = Number(args.CY), r = Number(args.R);
      const dx = x - cx, dy = y - cy;
      return dx * dx + dy * dy <= r * r;
    }
    segmentsIntersect(args) {
      const x1 = Number(args.X1), y1 = Number(args.Y1), x2 = Number(args.X2), y2 = Number(args.Y2);
      const x3 = Number(args.X3), y3 = Number(args.Y3), x4 = Number(args.X4), y4 = Number(args.Y4);
      const cross = (ax, ay, bx, by) => ax * by - ay * bx;
      const d1 = cross(x2 - x1, y2 - y1, x3 - x1, y3 - y1);
      const d2 = cross(x2 - x1, y2 - y1, x4 - x1, y4 - y1);
      const d3 = cross(x4 - x3, y4 - y3, x1 - x3, y1 - y3);
      const d4 = cross(x4 - x3, y4 - y3, x2 - x3, y2 - y3);
      return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
             ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
    }
  }

  Scratch.extensions.register(new WhatIfExtension());
})(Scratch);