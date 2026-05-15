/* =========================================================
   Wanderlust 메인 페이지 스크립트
   ---------------------------------------------------------
   1) 뉴스레터 폼 제출 처리
   2) 스크롤 시 헤더에 경계선 추가
   3) 내부 앵커 링크 부드럽게 스크롤
   ========================================================= */


/* ---------- 1) 뉴스레터 폼 제출 ---------- */
// HTML에서 id="subscribeForm" 인 폼을 가져옵니다.
const subscribeForm = document.getElementById('subscribeForm');

// 폼이 있을 때만 실행 (안전장치)
if (subscribeForm) {
  subscribeForm.addEventListener('submit', function (event) {
    // 1. 기본 동작(페이지 새로고침) 막기
    event.preventDefault();

    // 2. 입력된 이메일 값 가져오기
    const emailInput = document.getElementById('email');
    const email = emailInput.value.trim();

    // 3. 간단한 검증 (브라우저가 type="email"로 1차 검증해주지만,
    //    JS에서 한 번 더 체크하는 게 안전합니다)
    if (!email) {
      alert('이메일을 입력해주세요.');
      return;
    }

    // 4. 성공 처리 (실무에서는 여기서 서버로 fetch 요청을 보냅니다)
    alert(email + ' 으로 구독 신청이 완료되었습니다.\n매달 2회 여행 레터를 보내드릴게요.');

    // 5. 폼 초기화
    subscribeForm.reset();
  });
}


/* ---------- 2) 스크롤 시 헤더에 경계선 ----------
   페이지를 살짝 내리면 헤더 아래에 옅은 선이 생겨서
   콘텐츠와 헤더가 더 잘 구분됩니다. */
const header = document.querySelector('.header');

window.addEventListener('scroll', function () {
  if (window.scrollY > 20) {
    header.style.borderBottomColor = 'var(--color-line)';
  } else {
    header.style.borderBottomColor = 'transparent';
  }
});


/* ---------- 3) 내부 앵커 링크 부드럽게 스크롤 ----------
   <a href="#stories"> 같은 링크 클릭 시 해당 섹션으로 부드럽게 이동.
   (CSS scroll-behavior 로도 가능하지만, JS로 하면 더 세밀한 제어가 가능) */
const anchorLinks = document.querySelectorAll('a[href^="#"]');

anchorLinks.forEach(function (link) {
  link.addEventListener('click', function (event) {
    const href = this.getAttribute('href');

    // href="#" 인 경우는 무시 (맨 위로 가는 게 아닌 더미 링크)
    if (href === '#' || href.length <= 1) return;

    const target = document.querySelector(href);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});


/* ---------- 4) 스크롤스파이: 현재 화면에 보이는 섹션의 메뉴 활성화 ----------
   ▸ Intersection Observer API 사용
     - scroll 이벤트를 매번 듣는 옛날 방식보다 훨씬 가볍고 빠릅니다.
     - "이 요소가 화면에 들어왔다/나갔다" 를 브라우저가 알아서 알려줘요.

   ▸ 동작 흐름
     1) main 안에 id가 있는 모든 <section>을 감시 대상으로 등록
     2) 어떤 섹션이 트리거 영역에 들어오면 그 섹션의 id 를 가져옴
     3) 해당 id 와 href 가 일치하는 nav__link 에 is-active 클래스 부여
        (나머지는 제거) */

// 감시 대상: id가 있는 본문 섹션들 (#stories, #about, #destinations, #tips)
const sections = document.querySelectorAll('main section[id]');

// 활성화 대상: 헤더의 메뉴 링크들
const navLinks = document.querySelectorAll('.nav__link');

// 관찰자 생성
const spyObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    // 섹션이 트리거 영역과 겹쳐 있을 때만 처리
    if (entry.isIntersecting) {
      const currentId = entry.target.id;

      // 모든 메뉴를 돌면서, href가 일치하는 것만 is-active 부여
      navLinks.forEach(function (link) {
        const isMatch = link.getAttribute('href') === '#' + currentId;
        link.classList.toggle('is-active', isMatch);
      });
    }
  });
}, {
  /* rootMargin: 트리거 영역 조정 (위, 우, 아래, 좌)
     - 위쪽 -80px : 상단 헤더(72px) 만큼 무시
     - 아래 -60% : 화면 아래 60%는 무시 → 섹션이 상단 40% 영역에 들어와야 활성화
     이렇게 하면 "스크롤하다가 섹션 제목이 위쪽에 보일 때" 자연스럽게 메뉴가 바뀝니다. */
  rootMargin: '-80px 0px -60% 0px',
  threshold: 0
});

// 각 섹션을 관찰 시작
sections.forEach(function (section) {
  spyObserver.observe(section);
});
