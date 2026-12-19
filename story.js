/* =========================================================================
   스토리 상태 — 남화 그룹 캐릭터 해금 · 남화노선 흑화 전환 (2026-12-16)
   -------------------------------------------------------------------------
   현민 님 통화:
     "다 같이 한 번에 만들어줄래, 나중에 또. 진행되면 수정하지, 다시."
     "기업 캐릭터라. 아마 기업 캐릭터라 메인 퀘스트 깨고서만."
     "채용을 할 수 있게 만들었죠."
   -------------------------------------------------------------------------
   · 이 파일은 **준비만** 해 둔다. 지금 게임은 예전과 똑같이 선한 남화노선만
     보여 준다 — 아무도 setNamhwaDark 를 부르지 않고, 저장본에도 story 값이 없다.
   · 저장은 business.story 하나에 모은다(없으면 처음 불릴 때 만든다).
       business.story = { namhwaDark:false, unlocked:[] }
     business 는 saveProfile 이 통째로 저장하므로 따로 저장 키를 두지 않는다.
   · 메인 퀘스트가 생기면 부르는 곳은 이 두 줄뿐이다.
       SGBStory.unlock("장보")        → 잠금 해제(기존 채용 화면에 등장)
       SGBStory.setNamhwaDark(true)   → 흑화 외형·명패·대사로 전환
     퀘스트 보상으로 바로 쓰려면 management.js QUEST_MAIN 에
       ["jangbo", "장보 영입", "…", "hire", "story", "장보"]
     처럼 kind "story" 한 줄을 더하면 된다(questClaim 이 SGBStory.unlock 을 부른다).
   · 잠금 자체는 characters.js 의 STORY_* 목록이 정한다. 이 파일은 그 목록을
     저장본과 맞추는 역할만 한다.
   ========================================================================= */
(function () {
  "use strict";

  var api = null;          /* { getBusiness, save, guide } */
  var restoredOnce = false;

  /* 2026-12-18 테스트 기간 한정 — 현민 님: "테스트 메인 스토리 캐릭터를 주는 걸로 할까?"
     스토리 흐름(남화노선 → 장각 → 서하 → 장보·장량)을 바로 확인할 수 있게
     장보·장량을 처음부터 잠금 해제한다. 정식 배포 전에 이 목록을 비우면 다시 잠긴다.
     서하는 characters.js 에서 처음부터 잠금 없이 채용 목록에 서므로 여기에 없다. */
  /* 2026-12-18 2단계 — 임시 해금을 거둔다. 장보는 8장 서브 10%(b8-3), 장량은 9장 서브 50%(b9-2)에서
     해금된다(노션 "10%에서 장보, 50%에서 장량"). 이미 해금한 저장본은 unlocked 배열에 남아 유지된다. */
  var TEST_UNLOCK = [];

  function storyOf(business) {
    if (!business || typeof business !== "object") return null;
    var raw = business.story;
    if (!raw || typeof raw !== "object") raw = business.story = {};
    raw.namhwaDark = Boolean(raw.namhwaDark);
    if (!Array.isArray(raw.unlocked)) raw.unlocked = [];
    return raw;
  }

  function save() {
    if (api && typeof api.save === "function") api.save();
  }

  function guideOf() {
    if (api && api.guide) return api.guide;
    return null;
  }

  /* 저장본의 스토리 값을 게임에 다시 적용한다 — 불러오기·새 게임 뒤에 한 번.
     잠금 목록은 메모리에 있으므로 새로고침 때마다 여기서 되살린다. */
  function restore() {
    var business = api && typeof api.getBusiness === "function" ? api.getBusiness() : null;
    var story = storyOf(business);
    if (typeof lockAllStoryCharacters === "function") lockAllStoryCharacters();
    if (!story) return { namhwaDark: false, unlocked: [] };
    /* 테스트 기간 미리 해금하는 인물 — 저장본 unlocked 에도 남겨 다음 불러오기에서도 풀려 있게. */
    var testChanged = false;
    for (var t = 0; t < TEST_UNLOCK.length; t += 1) {
      if (story.unlocked.indexOf(TEST_UNLOCK[t]) < 0) {
        story.unlocked.push(TEST_UNLOCK[t]);
        testChanged = true;
      }
    }
    for (var i = 0; i < story.unlocked.length; i += 1) {
      if (typeof unlockStoryCharacter === "function") unlockStoryCharacter(story.unlocked[i]);
    }
    if (testChanged) save();
    var guide = guideOf();
    if (guide && typeof guide.setDark === "function") guide.setDark(story.namhwaDark);
    restoredOnce = true;
    return story;
  }

  function init(options) {
    api = options || null;
    /* business 가 아직 없으면(로그인·새 게임 전) 아무것도 하지 않는다 — restore 는
       시작 화면이 business 를 만든 뒤 한 번 더 불린다. */
    var business = api && typeof api.getBusiness === "function" ? api.getBusiness() : null;
    if (business) restore();
    return window.SGBStory;
  }

  /* ── 해금 ──────────────────────────────────────────────────────────────
     characters.js 의 잠금 목록에서 빼고, 저장본 unlocked 에 남긴다.
     해금된 캐릭터는 다음에 채용 화면을 열 때 그대로 서고, 채용비를 내면 합류한다.
     흑화 남화노선처럼 채용 대상이 아닌 이름은 false 를 돌려주고 아무것도 하지 않는다. */
  function unlock(name) {
    var key = String(name || "");
    var business = api && typeof api.getBusiness === "function" ? api.getBusiness() : null;
    var ok = typeof unlockStoryCharacter === "function" ? unlockStoryCharacter(key) : false;
    var story = storyOf(business);
    if (!ok) return false;
    if (story && story.unlocked.indexOf(key) < 0) {
      story.unlocked.push(key);
      save();
    }
    return true;
  }

  /* ── 흑화 전환 ─────────────────────────────────────────────────────────
     반전 장면에서 한 번 부른다. guide.js 의 전신 그림·명패 사진·SD·명패 한 줄이
     흑화판으로 바뀌고, 이후 가이드 대사는 guide.js 의 DARK_LINES 를 쓴다. */
  function setNamhwaDark(on) {
    var business = api && typeof api.getBusiness === "function" ? api.getBusiness() : null;
    var story = storyOf(business);
    var value = Boolean(on);
    if (story) story.namhwaDark = value;
    var guide = guideOf();
    if (guide && typeof guide.setDark === "function") guide.setDark(value);
    if (story) save();
    return value;
  }

  function isNamhwaDark() {
    var business = api && typeof api.getBusiness === "function" ? api.getBusiness() : null;
    var story = business && business.story;
    return Boolean(story && story.namhwaDark);
  }

  /* 스토리 대사를 남화노선 대화창으로 띄운다 — 반전·2억 반환·회사 장악 장면.
     key 는 guide.js 의 DARK_LINES 키("reversal" · "returnMoney" · "takeover").
     2026-12-20 — 남화노선 등장 3회 제한으로 지점 키(contract·office·open·lot·managerDraw·hire)는
     DARK_LINES 에서 빼앗다(그 지점은 흑화 뒤에도 길잡이 원소가 나온다).
     흑화 전(setNamhwaDark(true))이 아니면 반전 대사가 없으므로 false 를 돌려준다. */
  function say(key, extraLines) {
    var guide = guideOf();
    if (!guide || typeof guide.show !== "function") return false;
    return guide.show(key, extraLines);
  }

  /* 반전 대사 — 스토리 연출이 바로 꺼내 쓸 수 있게 guide.js 의 흑화 대사를 그대로 준다. */
  function darkLines(key) {
    var lines = window.SGBGuide ? window.SGBGuide.DARK_LINES : null;
    if (!lines) return [];
    return key ? (lines[key] || []) : lines;
  }

  /* 지금 상태 확인용(개발·검증). */
  function status() {
    var business = api && typeof api.getBusiness === "function" ? api.getBusiness() : null;
    var story = storyOf(business);
    var unlocked = story ? story.unlocked.slice() : [];
    var locked = [];
    if (typeof STORY_HIRE_ONLY_CHARACTERS !== "undefined") {
      STORY_HIRE_ONLY_CHARACTERS.forEach(function (name) {
        if (typeof isStoryLockedCharacter === "function" && isStoryLockedCharacter(name)) locked.push(name);
      });
    }
    return { namhwaDark: Boolean(story && story.namhwaDark), unlocked: unlocked, locked: locked };
  }

  window.SGBStory = {
    init: init,
    restore: restore,
    unlock: unlock,
    setNamhwaDark: setNamhwaDark,
    isNamhwaDark: isNamhwaDark,
    say: say,
    darkLines: darkLines,
    status: status,
  };

  /* 아버지의 유품 API 별칭 — management.js 가 window.SGBYupum 으로 먼저 만들어 두고,
     이 파일이 SGBStory 를 새로 세우면 그때 붙인다(2026-12-16 통합).
     두 이름 모두 같은 함수를 가리키므로 SGBStory.unlockYupum(1) / SGBYupum.unlock(1) 이 동일하다. */
  if (window.SGBYupum && typeof window.SGBYupum.attach === "function") {
    window.SGBYupum.attach(window.SGBStory);
  }
})();
