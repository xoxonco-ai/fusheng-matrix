const courses = [
  {
    index: '01', title: '回神', count: '10 課', unit: '課', subtitle: '找回妳的注意力', meta: ['必修', '錄播', '10 課'],
    lessons: ['妳的注意力去哪了','聽見身體的第一個訊號','分辨妳的感受與別人的期待','停止自動導航','取回情緒的命名權','在關係裡保留自己','找回妳的界線','看見真正的渴望','重建內在的安定點','回到自己的日常']
  },
  {
    index: '02', title: '拆局', count: '12 週', unit: '週', subtitle: '看懂人生正在怎麼運作', meta: ['必修', '錄播', '12 週'],
    lessons: ['第 1 週｜看見妳正在的局','第 2 週｜找出反覆上演的劇情','第 3 週｜辨認角色與人設','第 4 週｜拆解恐懼的運作方式','第 5 週｜看懂關係中的交換','第 6 週｜鬆動舊的因果鏈','第 7 週｜辨認運作中的信念','第 8 週｜退出不屬於妳的責任','第 9 週｜重寫妳的選擇規則','第 10 週｜建立新的關係站位','第 11 週｜讓行動與真實對齊','第 12 週｜離局，再開新局']
  },
  {
    index: '03',
    title: '玩家上線 21 天',
    count: '21 關',
    unit: '關',
    subtitle: '用遊戲比喻看見自己的慣性反應',
    meta: ['選修', '錄播', '21 關'],
    description: '每天一關，搭配文字系統訊息與 3–5 分鐘音頻。從 NPC、手把到觀眾席，練習跟自己的反應拉開一點距離，再選擇怎麼做。NPC 是練習中用來辨認慣性反應的比喻，請把注意力放在反應本身。',
    lessons: [
      '世界像一幅畫',
      'NPC 加載中',
      '原來我也是 NPC',
      '存檔點',
      '世界開始變軟',
      '開機',
      '手把在我手裡',
      '選擇框',
      '角色屬性面板',
      '念頭是彈幕',
      '頭盔戴上了',
      '沉浸在變化',
      '亂解釋',
      '介面浮現',
      '二次亂解釋',
      '拉遠一格',
      '入座',
      '我在觀眾席',
      '老劇情',
      '獨立幀',
      '不干預'
    ]
  },
  {
    index: '04', title: '醒來', count: '20 堂', unit: '堂', subtitle: '進入清醒的日常', meta: ['必修', '錄播', '20 堂'],
    lessons: ['清醒不是一種表現','當下不需要被改善','看見念頭，不跟隨念頭','讓感受完整通過','不再用故事定義自己','放下對答案的依賴','與未知共處','關係中的真實在場','不評判也能清楚選擇','自由與責任是同一件事','停止向外證明存在','讓生活恢復簡單','工作中的清醒行動','金錢中的安全與流動','親密中不丟失自己','孤獨不等於缺少','失去之後仍能穿越','焦慮來時，回到現在','不再追逐一個更好的自己','醒來，並繼續生活']
  }
];

const escapeHtml = value => value.replace(/[&<>'"]/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[character]));
const courseList = document.querySelector('#course-list');
courseList.innerHTML = courses.map((course, courseIndex) => `
  <details class="course" ${courseIndex === 0 ? 'open' : ''}>
    <summary>
      <span class="course__num">${course.index}</span>
      <span class="course__title"><strong>${escapeHtml(course.title)}</strong><small>${escapeHtml(course.subtitle)}</small></span>
      <span class="course__count">${escapeHtml(course.count)}</span>
      <span class="course__toggle" aria-hidden="true">+</span>
    </summary>
    <div class="course__body">
      <div class="course__meta">${course.meta.map(item => `<span>${escapeHtml(item)}</span>`).join('')}</div>
      ${course.description ? `<p class="course__description">${escapeHtml(course.description)}</p>` : ''}
      <div class="lesson-grid">
        ${course.lessons.map((lesson, index) => `<div class="lesson"><span>${course.unit} ${String(index + 1).padStart(2, '0')}</span><strong>${escapeHtml(lesson)}</strong></div>`).join('')}
      </div>
    </div>
  </details>`).join('');

const nav = document.querySelector('#nav');
const burger = document.querySelector('#burger');
const setMenu = open => {
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
  document.documentElement.style.overflow = open ? 'hidden' : '';
};

addEventListener('scroll', () => nav.classList.toggle('is-stuck', scrollY > 40), {passive:true});
burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
document.querySelectorAll('#menu a').forEach(link => link.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', event => event.key === 'Escape' && setMenu(false));
addEventListener('resize', () => innerWidth > 900 && setMenu(false));

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) {
  document.querySelectorAll('.rv').forEach(element => element.classList.add('in'));
} else {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  }), {threshold:.12, rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.rv').forEach(element => observer.observe(element));
  setTimeout(() => document.querySelectorAll('.rv').forEach(element => {
    const rect = element.getBoundingClientRect();
    if (rect.top < innerHeight && rect.bottom > 0) element.classList.add('in');
  }), 900);
}
