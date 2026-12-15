/* ============================================================
   华夏岁时 · 作品演示（纯 HTML / CSS / JS 实现的幻灯片）
   说明：不依赖 PowerPoint 文件、不依赖第三方库，
        幻灯片内容写在本文件的 SLIDES 数组里，
        任何带 data-deck 的容器都会自动渲染出完整演示。
   用法：页面里放 <div class="deck" data-deck tabindex="0"></div>
   ============================================================ */

/* ---------- 幻灯片内容：8 页 ---------- */
var SLIDES = [
    {
        kicker: 'WEB 前端开发 · 期末考核',
        title: '华夏岁时',
        desc: '岁时节令——中国人怎么给一年分格子',
        list: [
            '六个页面，纯 HTML / CSS / JS，一个框架都没用',
            '李长星 · 2026 级计算机科学与技术 18 班'
        ]
    },
    {
        kicker: '01 为什么选这个题',
        title: '同学都会过节，说不清为什么',
        desc: '选题的由头就一句话',
        list: [
            '问过几个人：春节为什么贴春联？答得出「喜庆」，答不出「桃符」',
            '其实是两条线：土圭量影量出来的农时，和亲戚邻里凑出来的日子',
            '所以站里不编传说，只写「什么时候过、为什么要这样过」'
        ]
    },
    {
        kicker: '02 站点结构',
        title: '六个页面，一套骨架',
        desc: '首页带四个子页，文件名全用英文小写',
        list: [
            'index / festival / poetry / gallery / about / project，加一个 ai.txt 存提示词',
            'css、js、images、audio、video 五个文件夹，演示视频放在 video 里',
            '导航和页脚每页都一模一样，改一处全站跟着改',
            '原生 HTML5 + CSS3 + ES6，一个 CDN 都没挂'
        ]
    },
    {
        kicker: '03 首页怎么排',
        title: '从首屏往下，按读的顺序来',
        desc: '六个块，一块比一块轻',
        list: [
            '首屏：水墨横幅，遮罩叠两层压住雪景，标题一个字一个字浮上来',
            '节气横条 8 格 Flex 均分；三张卡片分别通到三个子页',
            '节日表固定列宽、隔行浅底，鼠标停上去整行会亮'
        ]
    },
    {
        kicker: '04 四个子页面',
        title: '四种排法，四种理由',
        desc: '配色是一套，布局各管各的',
        list: [
            'festival：float 两栏加 clearfix，图在文字中间绕',
            'poetry：Grid 三列，诗句竖着排，点一张出一段赏析',
            'gallery：瀑布式错落，灯箱按 ESC 就能关',
            'about：Flex 图文配 Grid 三张分工卡'
        ]
    },
    {
        kicker: '05 交互',
        title: '十三个小功能，全是手写的',
        desc: '每个都在浏览器里点过一遍',
        list: [
            '导航折叠、当前页高亮、搜索框拦截、返回顶部',
            '表单逐格校验，错误提示写在输入框下面，不弹窗',
            '断点 1024 / 768 / 480，手机上表格缩字、卡片并成一列'
        ]
    },
    {
        kicker: '06 配色与素材',
        title: '三种颜色画完一年',
        desc: '朱砂红 #8C1F28，鎏金 #C8A96A，宣纸米 #F6F1E7',
        list: [
            '十二张插画一支笔：水墨铺底，细金线勾边，留白留足',
            '字体走宋体一路，标题用衬线，正文先保证手机上看得清',
            '诗取公有领域的原文，音频剪了十八秒，只当演示'
        ]
    },
    {
        kicker: '07 没做好的地方',
        title: '现在还能看出来的毛病',
        desc: '知道哪儿短，才知道后面改哪儿',
        list: [
            '内容偏概括：各地过法不一样，站里只给了一般说法',
            '搜索框只是拦了一下，并没有真的去检索',
            '夜里看有点刺眼，暗色模式和字号调节都还没做',
            '下一步：把版式拆成模板，同学做别的题也能直接套'
        ]
    }
];


/* ------------------------------------------------------------
   渲染一个 deck：把 SLIDES 生成幻灯片与控件
   参数：deck —— 带 data-deck 的容器元素
   ------------------------------------------------------------ */
function buildDeck(deck) {
    var total = SLIDES.length;

    // 1. 幻灯片本体
    var stage = document.createElement('div');
    stage.className = 'deck-stage';

    SLIDES.forEach(function (s, i) {
        var slide = document.createElement('section');
        slide.className = 'slide' + (i === 0 ? ' is-active' : '');
        slide.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');

        var inner = '<span class="slide-no">' + pad(i + 1) + ' / ' + pad(total) + '</span>';
        inner += '<p class="slide-kicker">' + s.kicker + '</p>';
        inner += '<h3 class="slide-title">' + s.title + '</h3>';
        inner += '<p class="slide-desc">' + s.desc + '</p>';
        inner += '<ul class="slide-list">';
        s.list.forEach(function (li) { inner += '<li>' + li + '</li>'; });
        inner += '</ul>';

        slide.innerHTML = '<div class="slide-inner">' + inner + '</div>';
        stage.appendChild(slide);
    });
    deck.appendChild(stage);

    // 2. 控件条
    var bar = document.createElement('div');
    bar.className = 'deck-bar';
    bar.innerHTML =
        '<button type="button" class="deck-btn" data-act="prev" aria-label="上一页">‹ 上一页</button>' +
        '<span class="deck-dots"></span>' +
        '<span class="deck-count">01 / ' + pad(total) + '</span>' +
        '<button type="button" class="deck-btn" data-act="next" aria-label="下一页">下一页 ›</button>';
    deck.appendChild(bar);

    var dots = bar.querySelector('.deck-dots');
    for (var i = 0; i < total; i++) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'deck-dot' + (i === 0 ? ' is-on' : '');
        dot.setAttribute('aria-label', '跳到第 ' + (i + 1) + ' 页');
        dot.setAttribute('data-index', i);
        dots.appendChild(dot);
    }

    // 3. 状态与切换
    var current = 0;
    var slides = deck.querySelectorAll('.slide');
    var count = bar.querySelector('.deck-count');
    var dotEls = dots.querySelectorAll('.deck-dot');

    function goTo(n) {
        if (n < 0) n = total - 1;
        if (n >= total) n = 0;
        slides[current].classList.remove('is-active');
        slides[current].setAttribute('aria-hidden', 'true');
        dotEls[current].classList.remove('is-on');

        current = n;
        slides[current].classList.add('is-active');
        slides[current].setAttribute('aria-hidden', 'false');
        dotEls[current].classList.add('is-on');
        count.textContent = pad(current + 1) + ' / ' + pad(total);
    }

    bar.addEventListener('click', function (e) {
        var btn = e.target.closest('.deck-btn');
        var dot = e.target.closest('.deck-dot');
        if (btn) {
            goTo(current + (btn.getAttribute('data-act') === 'next' ? 1 : -1));
        } else if (dot) {
            goTo(parseInt(dot.getAttribute('data-index'), 10));
        }
    });

    // 4. 键盘：← → 翻页，空格下一页（容器获得焦点时生效）
    deck.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
            e.preventDefault();
            goTo(current + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            goTo(current - 1);
        }
    });

    // 5. 触摸滑动（移动端）
    var x0 = null;
    deck.addEventListener('touchstart', function (e) {
        x0 = e.touches[0].clientX;
    }, { passive: true });
    deck.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) goTo(current + (dx < 0 ? 1 : -1));
        x0 = null;
    });

    // 6. 自动播放：进入视口后每 6 秒翻一页，离开即停；用户操作后不再自动
    var autoTimer = null;
    var manual = false;
    deck.addEventListener('click', function () { manual = true; });

    function startAuto() {
        if (manual) return;
        stopAuto();
        autoTimer = setInterval(function () { goTo(current + 1); }, 6000);
    }

    function stopAuto() {
        if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) startAuto(); else stopAuto();
            });
        }, { threshold: 0.35 }).observe(deck);
    }
}

/* 数字补零：1 → 01 */
function pad(n) {
    return n < 10 ? '0' + n : '' + n;
}


/* ---------- 初始化：页面上所有 deck 都渲染 ---------- */
document.addEventListener('DOMContentLoaded', function () {
    var decks = document.querySelectorAll('[data-deck]');
    for (var i = 0; i < decks.length; i++) {
        buildDeck(decks[i]);
    }
});
