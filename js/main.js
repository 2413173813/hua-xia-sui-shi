/* ============================================================
   华夏岁时 · 交互脚本 main.js
   技术栈：原生 ES6，无任何第三方库
   结构：每个功能一个函数，统一在 DOMContentLoaded 中绑定
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
    initNavToggle();      // 1. 移动端导航开合
    initNavActive();      // 2. 导航当前页自动高亮
    initSearch();         // 3. 搜索框拦截
    initSubscribeForm();  // 4. 首页订阅表单校验
    initBackToTop();      // 5. 返回顶部
    initPoemFilter();     // 6. 诗词页朝代筛选
    initPoemClick();      // 7. 点击诗词显示赏析
    initLightbox();       // 8. 影像馆灯箱
    initAudioButton();    // 9. 自定义音频按钮
    initReveal();         // 10. 滚动进入视口的淡入动画
    initHeroChars();      // 11. 首屏标题逐字动画
    initMessageForm();    // 12. 关于页留言表单
    initFadeImages();     // 13. 图片懒加载淡入
});


/* ------------------------------------------------------------
   1. 移动端导航开合
   参数：无；作用：点击汉堡按钮切换菜单显示，同时按钮变叉
   ------------------------------------------------------------ */
function initNavToggle() {
    var toggle = document.querySelector('.nav-toggle');
    var menu = document.querySelector('.nav-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
        var open = menu.classList.toggle('is-open');
        toggle.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    // 点击菜单项后自动收起（移动端体验）
    menu.addEventListener('click', function (e) {
        if (e.target.tagName === 'A' && menu.classList.contains('is-open')) {
            menu.classList.remove('is-open');
            toggle.classList.remove('is-open');
        }
    });
}


/* ------------------------------------------------------------
   2. 导航当前页高亮
   作用：根据当前地址栏文件名为对应链接加 active，避免手工维护
   ------------------------------------------------------------ */
function initNavActive() {
    var path = location.pathname.split('/').pop() || 'index.html';
    var links = document.querySelectorAll('.nav-menu > li > a');
    for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute('href');
        if (href === path) {
            links[i].classList.add('active');
        }
    }
}


/* ------------------------------------------------------------
   3. 搜索框拦截
   作用：阻止 form 默认跳转，弹出关键词提示
   ------------------------------------------------------------ */
function initSearch() {
    var form = document.querySelector('.nav-search');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = form.querySelector('input');
        var kw = input.value.trim();
        if (!kw) {
            alert('请输入要搜索的关键词');
            return;
        }
        alert('已收到搜索关键词：' + kw + '\n（本站为课程作品，搜索功能为演示效果）');
        input.value = '';
    });
}


/* ------------------------------------------------------------
   4. 首页订阅表单校验
   作用：逐字段校验并在字段下方显示错误，不使用 alert 弹窗
   ------------------------------------------------------------ */
function initSubscribeForm() {
    var form = document.getElementById('subscribeForm');
    if (!form) return;

    var emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = form.querySelector('#subName');
        var email = form.querySelector('#subEmail');
        var agree = form.querySelector('#subAgree');
        var ok = true;

        setError(name, '');
        setError(email, '');
        setError(agree, '');

        if (!name.value.trim()) {
            setError(name, '请填写称呼');
            ok = false;
        }
        if (!emailReg.test(email.value.trim())) {
            setError(email, '邮箱格式不正确，例如 name@example.com');
            ok = false;
        }
        if (!agree.checked) {
            setError(agree, '请先阅读并勾选同意条款');
            ok = false;
        }

        var tip = form.querySelector('.form-tip');
        if (ok) {
            tip.textContent = '提交成功：' + name.value.trim() + '，我们会在节气到来前提醒你。';
            form.reset();
        } else {
            tip.textContent = '';
        }
    });
}

/* 在字段后写入/清除错误提示 */
function setError(field, msg) {
    var box = field.parentNode.querySelector('.form-error');
    if (!box) {
        box = document.createElement('span');
        box.className = 'form-error';
        field.parentNode.appendChild(box);
    }
    box.textContent = msg;
}


/* ------------------------------------------------------------
   5. 返回顶部
   作用：滚动超过 400px 显示按钮，点击平滑回到顶部
   ------------------------------------------------------------ */
function initBackToTop() {
    var btn = document.getElementById('backToTop');
    if (!btn) return;

    window.addEventListener('scroll', function () {
        if (window.pageYOffset > 400) {
            btn.classList.add('is-visible');
        } else {
            btn.classList.remove('is-visible');
        }
    });

    btn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}


/* ------------------------------------------------------------
   6. 诗词页：朝代筛选
   作用：读取 select 的 value，过滤 grid 里的卡片
   ------------------------------------------------------------ */
function initPoemFilter() {
    var sel = document.getElementById('dynastyFilter');
    if (!sel) return;

    sel.addEventListener('change', function () {
        var val = sel.value;
        var cards = document.querySelectorAll('.poem-card');
        for (var i = 0; i < cards.length; i++) {
            var d = cards[i].getAttribute('data-dynasty');
            var show = (val === 'all' || d === val);
            cards[i].style.display = show ? 'flex' : 'none';
        }
    });
}


/* ------------------------------------------------------------
   7. 诗词页：点击卡片显示赏析
   作用：把 data-* 里的信息回填到下方赏析栏，纯前端数据
   ------------------------------------------------------------ */
function initPoemClick() {
    var cards = document.querySelectorAll('.poem-card');
    var panel = document.getElementById('analysisPanel');
    if (!cards.length || !panel) return;

    for (var i = 0; i < cards.length; i++) {
        cards[i].addEventListener('click', function () {
            // 取消其它卡片的选中态
            for (var j = 0; j < cards.length; j++) {
                cards[j].classList.remove('is-active');
            }
            this.classList.add('is-active');

            var title = this.getAttribute('data-title');
            var author = this.getAttribute('data-author');
            var text = this.getAttribute('data-analysis');

            panel.innerHTML = '<div class="analysis-head"><strong>' + title +
                '</strong><span>' + author + '</span></div><p>' + text + '</p>';
            panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
    }

    // 默认显示第一首的赏析
    if (cards[0]) cards[0].click();
}


/* ------------------------------------------------------------
   8. 影像馆灯箱
   作用：点击图片打开大图，点遮罩、关闭按钮或 ESC 关闭
   ------------------------------------------------------------ */
function initLightbox() {
    var box = document.getElementById('lightbox');
    if (!box) return;

    var boxImg = box.querySelector('img');
    var boxCap = box.querySelector('p');
    var items = document.querySelectorAll('.gallery-item');

    for (var i = 0; i < items.length; i++) {
        items[i].addEventListener('click', function () {
            var src = this.querySelector('img').getAttribute('src');
            var cap = this.getAttribute('data-caption') || '';
            boxImg.setAttribute('src', src);
            boxCap.textContent = cap;
            box.classList.add('is-open');
            document.body.style.overflow = 'hidden';
        });
    }

    function close() {
        box.classList.remove('is-open');
        document.body.style.overflow = '';
    }

    box.addEventListener('click', function (e) {
        if (e.target === box || e.target.classList.contains('lightbox-close')) close();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && box.classList.contains('is-open')) close();
    });
}


/* ------------------------------------------------------------
   9. 自定义音频播放按钮
   作用：切换 audio 的播放/暂停，并同步按钮文案
   ------------------------------------------------------------ */
function initAudioButton() {
    var btn = document.getElementById('audioBtn');
    var audio = document.getElementById('pageAudio');
    if (!btn || !audio) return;

    btn.addEventListener('click', function () {
        if (audio.paused) {
            audio.play();
            btn.textContent = '暂停';
            btn.setAttribute('aria-label', '暂停音频');
        } else {
            audio.pause();
            btn.textContent = '播放';
            btn.setAttribute('aria-label', '播放音频');
        }
    });

    audio.addEventListener('ended', function () {
        btn.textContent = '播放';
    });
}


/* ------------------------------------------------------------ 
   10. 滚动淡入
   作用：视口外的 .reveal 元素先隐藏，进入视口再淡入
   说明：隐藏状态由本函数临时加上，脚本失效时内容仍然完整可见
   ------------------------------------------------------------ */
function initReveal() {
    var items = document.querySelectorAll('.reveal, .section-title');
    if (!items.length) return;

    // 不支持 IntersectionObserver 的浏览器直接全部显示
    if (!('IntersectionObserver' in window)) {
        for (var i = 0; i < items.length; i++) {
            items[i].classList.add('show');
        }
        return;
    }

    var vh = window.innerHeight;

    // 只有位于首屏之外的元素才先隐藏，首屏内容立即可见
    for (var k = 0; k < items.length; k++) {
        var rect = items[k].getBoundingClientRect();
        if (rect.top > vh - 30) {
            items[k].classList.add('is-hidden');
        }
    }

    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.remove('is-hidden');
                entry.target.classList.add('show');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) { io.observe(el); });
}


/* ------------------------------------------------------------
   11. 首屏标题逐字动画
   作用：把 h1 拆成单字 span，依次设置 animation-delay
   ------------------------------------------------------------ */
function initHeroChars() {
    var h1 = document.querySelector('.hero h1');
    if (!h1) return;
    var chars = h1.textContent.trim().split('');
    h1.textContent = '';
    chars.forEach(function (ch, i) {
        var span = document.createElement('span');
        span.textContent = ch;
        span.style.animationDelay = (i * 0.12) + 's';
        h1.appendChild(span);
    });
}


/* -------------------------------------------------------------------------------------------------
   12. 关于页留言表单
   作用：校验后把留言追加到下方列表，不真正提交服务器
   ------------------------------------------------------------ */
function initMessageForm() {
    var form = document.getElementById('messageForm');
    var list = document.getElementById('messageList');
    if (!form || !list) return;

    var emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = form.querySelector('#msgName');
        var email = form.querySelector('#msgEmail');
        var text = form.querySelector('#msgText');

        setError(name, '');
        setError(email, '');
        setError(text, '');

        if (!name.value.trim()) {
            setError(name, '请填写姓名');
            return;
        }
        if (!emailReg.test(email.value.trim())) {
            setError(email, '请填写正确的邮箱');
            return;
        }
        if (text.value.trim().length < 5) {
            setError(text, '留言至少 5 个字');
            return;
        }

        var item = document.createElement('div');
        item.className = 'message-item';
        var now = new Date();
        var time = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
        item.innerHTML = '<b>' + escapeHtml(name.value.trim()) + '：</b>' +
            escapeHtml(text.value.trim()) +
            '<small>' + time + ' · ' + escapeHtml(email.value.trim()) + '</small>';
        list.insertBefore(item, list.firstChild);
        form.reset();
    });

    // 补零
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
}

/* 防止用户输入被当成 HTML 执行 */
function escapeHtml(str) {
    return str.replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}


/* ------------------------------------------------------------
   13. 图片懒加载淡入
   作用：无加载占位图的图片，加载完成后淡入
   ------------------------------------------------------------ */
function initFadeImages() {
    var imgs = document.querySelectorAll('.card-media img, .gallery-item img');
    imgs.forEach(function (img) {
        img.style.opacity = 0;
        img.style.transition = 'opacity 0.6s ease, transform 0.5s ease';
        if (img.complete) {
            img.style.opacity = 1;
        } else {
            img.addEventListener('load', function () { img.style.opacity = 1; });
        }
    });
}
