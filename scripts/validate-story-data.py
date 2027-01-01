#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""《삼국지 건물주》 13챕터 스토리 데이터 무결성 검사 (2026-12-26 · 13장 재편 ch13-1226).

검사 대상: 저장소의 quest-story.js (var CHAPTERS = [...]), items.js(EVIDENCE_SPECS),
          assets/story/ 그림 파일.
실행: python3 scripts/validate-story-data.py   (저장소 루트에서)
종료 코드: 0 = 모두 통과, 1 = 실패 항목 있음.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

EXPECTED_MAIN_COUNTS = [8] + [7] * 12                              # 2027-01-01: 1장 8개(프롤로그 s1-0 + 7) + 12장 × 7 = 92
EXPECTED_MAIN_TOTAL = 92
EXPECTED_SUB_PER_CHAPTER = 3
EXPECTED_SUB_TOTAL = 39
# 2026-12-21 (#51640) — 서브서브: 1~4장 서브당 1 · 5~7장 서브당 2 · 8~12장 서브당 3 = 75
# 2026-12-24 — 9장 b9-3b 「아버지의 금고」가 9장 진입 장면 「배신의 진실」과 같은 대사라 삭제 → 74
EXPECTED_SUBSUB_PER_CHAPTER = {1: 1, 2: 1, 3: 1, 4: 1, 5: 2, 6: 2, 7: 2, 8: 2, 9: 3, 10: 3, 11: 3, 12: 3, 13: 3}
EXPECTED_SUBSUB_OVERRIDE = {"b10-3": 2}
EXPECTED_SUBSUB_TOTAL = 80
EXPECTED_GUIDES = ["남화노선", "노식", "서하", "노식", "노식", "노식", "황보숭", "조조", "서하", "황보숭", "조조", "조조", "황보숭"]
EXPECTED_STAFF_COUPON_IDS = ["s1-8", "s2-5", "s3-6", "s4-3", "s5-2", "s6-2", "s7-2", "s8-3", "s9-4", "s10-4", "s12-1", "s13-1", "s13-3"]
HELPERS = {"노식", "서하", "황보숭", "조조"}
LANES = {"건물 경영", "직원 육성", "기록과 자산"}

# 기존 27 + 신규 18 = 45종 + 2026-12-20 assignedAll · secretary = 47종
DEFINED_CONDS = {
    # 기존
    "stores", "managers", "assigned", "staff", "staffPlaced", "staffCount", "revenue", "lots",
    "debt", "returnMoney", "yupum", "equip", "stocks", "stake", "stakeSteps", "check",
    "interior", "managerCount", "harvest", "evidence", "crafted", "equipped", "model",
    "savings", "stage", "hired", "gardenAuto",
    # 신규
    "lotBuildings", "gardenBeds", "floors", "shopKinds", "stockKinds", "banner", "raises",
    "rankUp", "interview", "hater", "stat", "taxPaid", "booking", "draw", "buy", "scout",
    "board", "finale", "assignedAll", "secretary", "chapterDraw",
    # 2026-12-21 — 초반 1장 전용(대출 수령 · 노식 면접 · 노식/서하 자리 배치 · 서하 뽑기)
    "openingLoan", "nosikInterview", "post", "seohaDraw",
    # 2026-12-21 — 2장 7단계 새 흐름(부점장 · 1회 대화 비트 · 텃밭 자동화 팀 · 2층 조조+직원)
    "vice", "beat", "gardenCrew", "floor2Crew",
    # 2026-12-26 — 5장 '반갑지 않은 손님'(장보·장량 퇴치 · 남화 본사 1층 로비 · 1층 더 증축)
    "banish", "namhwaLobby", "expansion",
    # 2026-12-21~26 — 2·3장 새 흐름 추가분 (기존 판정은 quest-story.js 에 있으나 목록에 없던 것들)
    "managerCoin", "chapterSeen", "modelName", "chapterEvent", "viceFloor", "floorStaff",
    # 2027-01-01 — 7장 5화 '주식 10주 구입'(매수 누계 기준선 차분) · 6화 '분당 텃밭 1칸 매입'(구역 매입 기준선 차분)
    "stockBought", "gardenRegionBuy",
}
NEEDS_N = {
    "stores", "managers", "staff", "staffCount", "revenue", "lots", "yupum", "equip", "stocks",
    "stake", "interior", "managerCount", "crafted", "equipped", "savings", "gardenBeds", "floors",
    "shopKinds", "stockKinds", "raises", "rankUp", "interview", "hater", "stat", "taxPaid",
    "lotBuildings", "draw", "chapterDraw", "buy", "scout", "stockBought", "gardenRegionBuy",
}

# ── JS 리터럴 파서 (CHAPTERS 블록 전용: 객체·배열·문자열·숫자·true/false/null) ──
class JsParseError(Exception):
    pass


def extract_literal(src, start_token):
    i = src.index(start_token)
    i = src.index("[", i)
    depth = 0
    j = i
    in_str = None
    while j < len(src):
        c = src[j]
        if in_str:
            if c == "\\":
                j += 2
                continue
            if c == in_str:
                in_str = None
        else:
            if c in "\"'":
                in_str = c
            elif c == "/" and j + 1 < len(src) and src[j + 1] == "/":
                j = src.find("\n", j)
                if j < 0:
                    break
                continue
            elif c == "/" and j + 1 < len(src) and src[j + 1] == "*":
                j = src.index("*/", j) + 2
                continue
            elif c == "[":
                depth += 1
            elif c == "]":
                depth -= 1
                if depth == 0:
                    return src[i:j + 1]
        j += 1
    raise JsParseError("CHAPTERS 배열의 끝을 찾지 못했습니다")


class JsParser:
    def __init__(self, text):
        self.s = text
        self.i = 0
        self.n = len(text)

    def ws(self):
        while self.i < self.n:
            c = self.s[self.i]
            if c in " \t\r\n":
                self.i += 1
            elif self.s.startswith("//", self.i):
                k = self.s.find("\n", self.i)
                self.i = self.n if k < 0 else k + 1
            elif self.s.startswith("/*", self.i):
                self.i = self.s.index("*/", self.i) + 2
            else:
                break

    def parse(self):
        v = self.value()
        self.ws()
        if self.i != self.n:
            raise JsParseError("남은 토큰: %r" % self.s[self.i:self.i + 40])
        return v

    def value(self):
        self.ws()
        c = self.s[self.i]
        if c == "{":
            return self.obj()
        if c == "[":
            return self.arr()
        if c == '"':
            return self.string()
        if c == "'":
            raw = self.raw_string("'")
            return raw
        m = re.match(r"-?\d+(?:\.\d+)?", self.s[self.i:])
        if m:
            self.i += m.end()
            num = m.group(0)
            return float(num) if "." in num else int(num)
        m = re.match(r"[A-Za-z_$][A-Za-z0-9_$]*", self.s[self.i:])
        if m:
            word = m.group(0)
            self.i += m.end()
            if word == "true":
                return True
            if word == "false":
                return False
            if word == "null":
                return None
            raise JsParseError("알 수 없는 식별자 %r" % word)
        raise JsParseError("값을 읽을 수 없음: %r" % self.s[self.i:self.i + 30])

    def raw_string(self, quote):
        start = self.i
        self.i += 1
        out = []
        while self.i < self.n:
            c = self.s[self.i]
            if c == "\\":
                out.append(self.s[self.i:self.i + 2])
                self.i += 2
                continue
            if c == quote:
                self.i += 1
                body = "".join(out)
                return body.replace("\\'", "'").replace('\\"', '"').replace("\\n", "\n")
            out.append(c)
            self.i += 1
        raise JsParseError("문자열이 닫히지 않음")

    def string(self):
        start = self.i
        self.i += 1
        while self.i < self.n:
            c = self.s[self.i]
            if c == "\\":
                self.i += 2
                continue
            if c == '"':
                self.i += 1
                return json.loads(self.s[start:self.i])
            self.i += 1
        raise JsParseError("문자열이 닫히지 않음")

    def obj(self):
        self.i += 1
        out = {}
        while True:
            self.ws()
            if self.s[self.i] == "}":
                self.i += 1
                return out
            if self.s[self.i] in "\"'":
                key = self.value()
            else:
                m = re.match(r"[A-Za-z_$][A-Za-z0-9_$]*", self.s[self.i:])
                if not m:
                    raise JsParseError("객체 키 오류: %r" % self.s[self.i:self.i + 30])
                key = m.group(0)
                self.i += m.end()
            self.ws()
            if self.s[self.i] != ":":
                raise JsParseError("':' 기대: %r" % self.s[self.i:self.i + 20])
            self.i += 1
            out[key] = self.value()
            self.ws()
            if self.s[self.i] == ",":
                self.i += 1
                continue
            if self.s[self.i] == "}":
                self.i += 1
                return out
            raise JsParseError("객체 구분 오류: %r" % self.s[self.i:self.i + 20])

    def arr(self):
        self.i += 1
        out = []
        while True:
            self.ws()
            if self.s[self.i] == "]":
                self.i += 1
                return out
            out.append(self.value())
            self.ws()
            if self.s[self.i] == ",":
                self.i += 1
                continue
            if self.s[self.i] == "]":
                self.i += 1
                return out
            raise JsParseError("배열 구분 오류: %r" % self.s[self.i:self.i + 20])


# ── 검사 ──
failures = []
warnings = []


def check(cond, msg):
    if not cond:
        failures.append(msg)


def main():
    qs_path = os.path.join(ROOT, "quest-story.js")
    src = open(qs_path, encoding="utf-8").read()
    chapters = JsParser(extract_literal(src, "var CHAPTERS =")).parse()

    # 소스 상수 확인
    check(re.search(r"var NEVER = 13;", src) is not None, "quest-story.js: var NEVER = 13 이 아니다")
    check("migrateLegacyStory" in src and "schema: 1" in src, "quest-story.js: 옛 저장 마이그레이션이 없다")
    check("subsubsRead" in src, "quest-story.js: subsubsRead 저장칸이 없다")
    check("chapterRewards" in src, "quest-story.js: chapterRewards 저장칸이 없다")

    # 장 수·번호
    check(len(chapters) == 13, "장 수 %d != 13" % len(chapters))
    check([c.get("n") for c in chapters] == list(range(1, 14)), "장 번호가 1~13 순서가 아니다")
    check([c.get("guide") for c in chapters] == EXPECTED_GUIDES, "장별 가이드 매핑이 다르다: %r" % [c.get("guide") for c in chapters])

    main_counts = [len(c.get("quests", [])) for c in chapters]
    check(main_counts == EXPECTED_MAIN_COUNTS, "장별 메인 수 %r != %r" % (main_counts, EXPECTED_MAIN_COUNTS))
    total_main = sum(main_counts)
    check(total_main == EXPECTED_MAIN_TOTAL, "메인 총합 %d != %d" % (total_main, EXPECTED_MAIN_TOTAL))

    # ids 유일성
    all_ids = []
    main_quests = []
    subs = []
    subsubs = []
    for ch in chapters:
        n = ch["n"]
        check(bool(ch.get("title")), "%d장 제목 없음" % n)
        check(bool(ch.get("from")) and bool(ch.get("line")), "%d장 from/line 없음" % n)
        # 장면 그림
        sc = ch.get("scene") or {}
        art = sc.get("art", "")
        # 2026-12-24 — 7장 진입 장면은 2장 조조 재회(비트)와 같은 그림·대사라 뺐다(scene 없음 → line 한 줄로 시작)
        # 2026-12-26 — 4장 진입 '낡은 수첩' 장면도 2장 s2-7 과 겹춘다 없앴다(scene 없음 · 완료 모달은 clearArt).
        check(bool(art) or n in (1, 4, 8), "%d장 scene.art 없음" % n)
        check((not art) or os.path.exists(os.path.join(ROOT, art.split("?")[0])), "%d장 장면 파일 없음: %s" % (n, art))
        if n not in (4, 8):
            check(bool(sc.get("lines")), "%d장 scene.lines 없음" % n)
        clear_art = ch.get("clearArt") or ""
        if clear_art:
            check(os.path.exists(os.path.join(ROOT, clear_art.split("?")[0])), "%d장 clearArt 파일 없음: %s" % (n, clear_art))
        check(sc.get("playRecorder") is True if n == 13 else True, "13장 scene.playRecorder 가 true 가 아니다")
        # 챕터 클리어 보상
        cr = ch.get("clearReward") or {}
        cc = cr.get("coin") or {}
        check(cc.get("kind") == "manager" and cc.get("n") == 1, "%d장 clearReward 가 점장 뽑기권 1장이 아니다" % n)
        for key in ("openingScene", "outroScene"):
            ex = ch.get(key)
            if ex:
                check(os.path.exists(os.path.join(ROOT, ex.get("art", "").split("?")[0])), "%d장 %s 파일 없음: %s" % (n, key, ex.get("art")))
                check(bool(ex.get("lines")), "%d장 %s lines 없음" % (n, key))
        ending = ch.get("ending")
        if ending:
            check(bool(ending.get("badge")), "%d장 ending.badge 없음" % n)
            for sc2 in ending.get("scenes", []):
                check(os.path.exists(os.path.join(ROOT, sc2.get("art", "").split("?")[0])), "%d장 ending 장면 파일 없음: %s" % (n, sc2.get("art")))
        qs = ch.get("quests", [])
        for i, q in enumerate(qs):
            qid = q.get("id")
            all_ids.append(qid)
            main_quests.append((n, q))
            # 2026-12-21 — 1장은 확정된 7단계 순서(빚 3억 → 1호점의 불 → 새로 온 직원 → 노식 점장 배치
            #   → 직원 뽑기로 서하 → 서하 알바 배치 → 현수막 달기), 12장은 마지막(finale) s12-5 를
            #   맨 끝에 둔다(s12-6·s12-7 은 그 앞).
            expected_ids = {
                1: ["s1-0", "s1-1", "s1-3", "s1-2", "s1-8", "s1-9", "s1-10", "s1-4"],
                13: ["s13-1", "s13-2", "s13-3", "s13-4", "s13-6", "s13-7", "s13-5"],
            }.get(n, ["s%d-%d" % (n, k + 1) for k in range(EXPECTED_MAIN_COUNTS[n - 1])])
            check(i < len(expected_ids) and qid == expected_ids[i], "%d장 메인 id 순서 오류: %s" % (n, qid))
            for f in ("title", "desc", "go", "cond"):
                check(bool(q.get(f)), "%s: %s 없음" % (qid, f))
        for sb in ch.get("subs", []):
            all_ids.append(sb.get("id"))
            subs.append((n, sb))
            check(sb.get("lane") in LANES, "%s: 라벨 %r 이 기존 3종이 아니다" % (sb.get("id"), sb.get("lane")))
            for f in ("title", "desc", "go", "cond"):
                check(bool(sb.get(f)), "%s: %s 없음" % (sb.get("id"), f))
            ss_list = sb.get("subsubs", [])
            ss_want = EXPECTED_SUBSUB_OVERRIDE.get(sb.get("id"), EXPECTED_SUBSUB_PER_CHAPTER[n])
            check(len(ss_list) == ss_want, "%s: 서브서브가 %d개 (기대 %d)" % (sb.get("id"), len(ss_list), ss_want))
            want_kinds = ["intro", "after", "after"][:ss_want]
            want_suffixes = ["a", "b", "c"][:ss_want]
            check([x.get("kind") for x in ss_list] == want_kinds, "%s: 서브서브 kind 순서가 %r 가 아니다" % (sb.get("id"), want_kinds))
            for k, ss in enumerate(ss_list):
                all_ids.append(ss.get("id"))
                subsubs.append((n, sb, ss))
                check(ss.get("id") == "%s%s" % (sb.get("id"), want_suffixes[k]),
                      "%s: 서브서브 id 규칙 오류 %s" % (sb.get("id"), ss.get("id")))
                check(bool(ss.get("title")), "%s: 서브서브 제목 없음" % ss.get("id"))
                check(ss.get("who") in HELPERS, "%s: 서브서브 화자 %r 가 조력자 4인이 아니다" % (ss.get("id"), ss.get("who")))
                lines = ss.get("lines", [])
                # 2026-12-21 — c(8~12장 추가분)는 1~2줄의 짧은 미니 스토리. a·b 는 3~4줄.
                # 2026-12-24 — b9-3b(옛 b9-3c 「여덟 이랑의 계절」)는 2줄 후일담 그대로 b 로 옮겼다.
                if k >= 2 or ss.get("id") == "b10-3b":
                    check(2 <= len(lines) <= 4, "%s: 대사 줄 수 %d (2~4줄)" % (ss.get("id"), len(lines)))
                else:
                    check(3 <= len(lines) <= 4, "%s: 대사 줄 수 %d (3~4줄)" % (ss.get("id"), len(lines)))
                for ln in lines:
                    check(isinstance(ln, dict) and bool(ln.get("who")) and bool(ln.get("text")), "%s: 대사 형식 오류" % ss.get("id"))
                    check(ln.get("who") in HELPERS | {"주인공"}, "%s: 대사 화자 %r" % (ss.get("id"), ln.get("who")))
                    check(ln.get("who") != "남화노선", "%s: 남화노선이 서브서브에 나온다" % ss.get("id"))
                check(ss.get("who") == sb.get("subsubs")[k].get("who"), "internal")
                # 서브서브 보상 (13장 재편: 1~4장 3만·30 / 5~9장 5만·40 / 10~13장 10만·50)
                want_cash, want_exp = (30000, 30) if n <= 4 else ((50000, 40) if n <= 9 else (100000, 50))
                check(ss.get("cash") == want_cash and ss.get("exp") == want_exp,
                      "%s: 서브서브 보상 %r/%r != %d/%d" % (ss.get("id"), ss.get("cash"), ss.get("exp"), want_cash, want_exp))
                check("coin" not in ss, "%s: 서브서브에 뽑기권이 있다" % ss.get("id"))
                # 18자 권고 — 참고 경고만
                for ln in lines:
                    if len(ln.get("text", "")) > 30:
                        warnings.append("%s 대사 30자 초과: %r" % (ss.get("id"), ln.get("text")))

    # 중복 id 0
    dups = sorted({x for x in all_ids if all_ids.count(x) > 1})
    check(not dups, "중복 id: %r" % dups)
    check(len(all_ids) == len(set(all_ids)), "전체 id 중복")
    check(len(main_quests) == 92, "메인 %d개" % len(main_quests))
    check(len(subs) == 39, "서브 %d개" % len(subs))
    check(len(subsubs) == EXPECTED_SUBSUB_TOTAL, "서브서브 %d개 (기대 %d)" % (len(subsubs), EXPECTED_SUBSUB_TOTAL))
    for n in range(1, 14):
        check(sum(1 for c, _ in subs if c == n) == 3, "%d장 서브 3개 아님" % n)

    # cond 종류·파라미터 (2026-12-20 — more[] 배열 AND 조건 지원)
    def check_cond(owner, cond):
        kind = (cond or {}).get("kind")
        check(kind in DEFINED_CONDS, "%s: 정의되지 않은 cond kind %r" % (owner, kind))
        if kind in NEEDS_N:
            nval = (cond or {}).get("n")
            if kind == "stake":
                # 지분 단계가 10 → 13 → 15.5 → 18.5% (2026-12-20) — 소수 단계를 허용한다.
                check(isinstance(nval, (int, float)) and not isinstance(nval, bool) and nval > 0,
                      "%s: cond %s 에 n(양수) 없음" % (owner, kind))
            else:
                check(isinstance(nval, int) and not isinstance(nval, bool) and nval > 0,
                      "%s: cond %s 에 n(양의 정수) 없음" % (owner, kind))
        if kind == "check":
            check(bool(cond.get("key")), "%s: check cond 에 key 없음" % owner)
        if kind == "evidence":
            # 2027-01-01 (ch7-13-ev4-0101) — 증거 4 「회계장부」 추가(12장 s12-7).
            check(cond.get("id") in (1, 2, 3, 4), "%s: evidence id 오류" % owner)
        if kind == "stakeSteps":
            check(cond.get("steps") == [13, 15.5], "%s: stakeSteps steps 오류" % owner)
        if kind == "hired":
            check(cond.get("names") == ["황보숭"], "%s: hired names 오류" % owner)
        if kind in ("draw", "chapterDraw"):
            check(cond.get("target") in ("manager", "staff"), "%s: %s target 오류" % (owner, kind))
        if kind == "post":
            check(cond.get("name") in ("노식", "서하"), "%s: post name 오류" % owner)
            check(cond.get("role") in ("manager", "part"), "%s: post role 오류" % owner)
        if kind == "beat":
            check(bool(cond.get("key")), "%s: beat cond 에 key 없음" % owner)
        if kind == "gardenCrew":
            for f in ("grow", "rent", "managers", "staff"):
                v = cond.get(f)
                check(isinstance(v, int) and not isinstance(v, bool) and v > 0, "%s: gardenCrew %s(양의 정수) 없음" % (owner, f))
        if kind == "floor2Crew":
            check(cond.get("name") == "조조", "%s: floor2Crew name 오류" % owner)
            check(isinstance(cond.get("staff"), int) and cond.get("staff") >= 1, "%s: floor2Crew staff 오류" % owner)
        if kind == "banish":
            check(bool(cond.get("id")), "%s: banish cond 에 id 없음" % owner)
            check(isinstance(cond.get("who"), list) and len(cond.get("who")) >= 1, "%s: banish who 오류" % owner)

    def check_quest_conds(owner, q):
        base = q.get("cond") or {}
        check_cond(owner, base)
        more = q.get("more")
        if more is None:
            return [base]
        check(isinstance(more, list), "%s: more 가 배열이 아니다" % owner)
        if not isinstance(more, list):
            return [base]
        out = [base]
        for i, c in enumerate(more):
            check(isinstance(c, dict), "%s: more[%d] 가 객체가 아니다" % (owner, i))
            check_cond("%s.more[%d]" % (owner, i), c)
            out.append(c)
        kinds = [c.get("kind") for c in out if isinstance(c, dict)]
        check(len(kinds) == len(set(kinds)), "%s: 같은 종류의 cond 가 중복이다: %r" % (owner, kinds))
        return out

    main_cond_counts = {}
    for n, q in main_quests:
        cl = check_quest_conds(q["id"], q)
        main_cond_counts[q["id"]] = len([c for c in cl if c])
    for n, sb in subs:
        check_quest_conds(sb["id"], sb)

    # 2026-12-21 — 기존 50개(1/2/3조건 분포 12/20/18) + 새 메인 34개(모두 1조건)
    dist = {1: [], 2: [], 3: []}
    bad_counts = []
    for n, q in main_quests:
        qid = q["id"]
        cnt = main_cond_counts.get(qid, 0)
        if cnt < 1 or cnt > 3:
            bad_counts.append((qid, cnt))
        dist.setdefault(cnt, []).append(qid)
    check(not bad_counts, "메인 조건 개수가 1~3개가 아닌 항목: %r" % bad_counts)
    # 2026-12-21 2장 7단계 새 흐름 — 2장 s2-6(2조건)·s2-7(3조건)로 1/2/3 분포가 44/21/19
    check(len(dist.get(1, [])) == 51 and len(dist.get(2, [])) == 21 and len(dist.get(3, [])) == 19,
          "조건 개수 분포 %d/%d/%d != 51/21/19" % (len(dist.get(1, [])), len(dist.get(2, [])), len(dist.get(3, []))))

    # 보상 합계 (스티어링 최종 확정)
    # 2026-12-21 — s1-1(빚 3억의 시작)은 대출 수령 보상으로 점장 뽑기권 1장을,
    # s1-8(노식을 점장 자리에 앉히기)은 직원 뽑기 코인 1장을 준다(story-1221c: 1장 노식→서하 흐름).
    main_manager = [q["id"] for _, q in main_quests if (q.get("coin") or {}).get("kind") == "manager" and q["id"] not in ("s1-1",)]
    main_staff = [q["id"] for _, q in main_quests if (q.get("coin") or {}).get("kind") == "staff"]
    chapter_manager = sum((((c.get("clearReward") or {}).get("coin") or {}).get("n", 0))
                          for c in chapters if ((c.get("clearReward") or {}).get("coin") or {}).get("kind") == "manager")
    def _bad_clear_reward(c):
        coin = ((c.get("clearReward") or {}).get("coin") or {})
        return bool(set(coin.keys()) - {"kind", "n"}) or coin.get("n") != 1
    other_chapter_coin = [c["n"] for c in chapters if _bad_clear_reward(c)]
    sub_coin = [sb["id"] for _, sb in subs if "coin" in sb or "join" in sb]
    subsub_coin = [ss["id"] for _, _, ss in subsubs if "coin" in ss or "join" in ss]
    joins = [(q["id"], q["join"]) for _, q in main_quests if q.get("join")]
    check(main_manager == [], "메인 중간에 점장 뽑기권이 남아 있다: %r" % main_manager)
    check(chapter_manager == 13, "챕터 클리어 점장 뽑기권 합계 %d != 13" % chapter_manager)
    check(other_chapter_coin == [], "챕터 clearReward 형식 오류: %r" % other_chapter_coin)
    check(sorted(main_staff) == sorted(EXPECTED_STAFF_COUPON_IDS), "직원 뽑기권 위치 %r" % main_staff)
    check(len(main_staff) == 13, "직원 뽑기권 %d != 13" % len(main_staff))
    check(not sub_coin, "서브에 뽑기권: %r" % sub_coin)
    check(not subsub_coin, "서브서브에 뽑기권: %r" % subsub_coin)
    check(joins == [("s13-5", "남화노선")], "남화노선 합류 보상 %r" % joins)
    m50 = [q for _, q in main_quests if q["id"] == "s13-5"][0]
    check(m50.get("exp") == 1500, "M50 경험치 %r != 1500" % m50.get("exp"))
    check(not m50.get("coin"), "M50 에 뽑기권이 있다")
    # 특례 (환불·상환·흑화)
    m37 = [q for _, q in main_quests if q["id"] == "s11-1"][0]
    check(m37.get("pay") == 200000000 and m37.get("say") == "returnMoney" and m37.get("dark") is True, "s11-1 반환 특례 오류")
    m20 = [q for _, q in main_quests if q["id"] == "s7-1"][0]
    check(m20.get("pay") == 100000000, "s7-1 상환 pay 오류")

    # 가이드·장면 자산
    expected_assets = [
        "assets/story/new-shop-day.webp", "assets/story/new-neighborhood-festival.webp",
        "assets/story/new-namhwa-hq.webp", "assets/story/story-11-seoha-confession.webp",
        "assets/story/story-12-choseon-arrive.webp", "assets/story/story-12-season2-dongtak.webp",
        "assets/story/story-12-season2-yeopo.webp",
    ]
    for rel in expected_assets:
        check(os.path.exists(os.path.join(ROOT, rel)), "그림 파일 없음: %s" % rel)
    # 장면 매핑 (기존 재활용)
    # 2027-01-01 (ch7-13-ev4-0101) — 7~13장 새 시나리오 개편 초안으로 7·8·9·10·12장 장면 그림을 바꿨다.
    #   7 흥행의 시작 → new-shop-day · 8 아버지의 이름으로 → story-5-fathers-debt(진입 장면 재개)
    #   9 서하 → open-seoha-knock · 10 말 없는 대화 → new-namhwa-hq · 12 증거 확보 → story-7-betrayal-truth
    #   (11장 story-8-declaration · 13장 story-9-board-meeting 은 그대로)
    expected_scene_art = {
        1: "story-1-fathers-legacy", 2: "story-2-first-opening", 3: "story-3-revival", 4: "story-4-old-notebook",
        5: "new-shop-day", 6: "janggak-opening-1226", 7: "new-shop-day", 8: "story-5-fathers-debt",
        9: "open-seoha-knock", 10: "new-namhwa-hq", 11: "story-8-declaration", 12: "story-7-betrayal-truth",
        13: "story-9-board-meeting",
    }
    for ch in chapters:
        art = ((ch.get("scene") or {}).get("art") or "").split("?")[0]
        if not art and ch["n"] in (1, 4, 8):
            continue   # 1장 장면은 글 전용(art 없음) · 4·8장은 중복 진입 장면 삭제(2026-12-24 · 2026-12-26)
        check(os.path.basename(art) == expected_scene_art[ch["n"]] + ".webp",
              "%d장 장면 파일 매핑 %s != %s" % (ch["n"], os.path.basename(art), expected_scene_art[ch["n"]] + ".webp"))
    try:
        from PIL import Image
        for rel in expected_assets:
            path = os.path.join(ROOT, rel)
            if os.path.exists(path):
                im = Image.open(path)
                check(im.size == (1280, 720) and im.format == "WEBP", "%s 규격 %r %s (1280×720 WEBP 아님)" % (rel, im.size, im.format))
    except ImportError:
        warnings.append("PIL 없음 — 그림 규격(1280×720)은 확인하지 못함")

    # 2026-12-21 — '아버지의 유산' 완료 영상은 1장 완료에만, 2장은 2장 시작 장면을 6번(s2-6) 보상 직후로 미룸
    film1 = chapters[0].get("clearFilm") or {}
    check(film1.get("chapter") == 1, "1장 clearFilm.chapter 가 1이 아니다: %r" % film1.get("chapter"))
    check(film1.get("art") == "assets/story/films/legacy.webp", "1장 clearFilm.art 가 legacy.webp 가 아니다: %r" % film1.get("art"))
    check(bool(film1.get("lines")), "1장 clearFilm.lines 없음")
    check(os.path.exists(os.path.join(ROOT, (film1.get("art") or "").split("?")[0])), "1장 clearFilm.art 파일 없음")
    check(chapters[1].get("clearFilm") is None, "2장 clearFilm 이 아직 붙어 있다")
    check(chapters[1].get("titleCard") is True, "2장 titleCard 가 true 가 아니다")
    check(chapters[1].get("sceneAt") == "s2-6", "2장 sceneAt 이 s2-6 이 아니다: %r" % chapters[1].get("sceneAt"))
    check(any(q.get("id") == chapters[1].get("sceneAt") for q in chapters[1].get("quests", [])),
          "2장 sceneAt 퀘스트 id 가 2장 quests 에 없다")

    # 2026-12-21 — 2장 7단계 새 흐름(부점장 모집 → 부동산 → 텃밭 만남 → 조조 합류 → 2층 개업 → 2층 배치·회식비 → 낡은 수첩)
    ch2 = chapters[1]
    ch2q = {q.get("id"): q for q in ch2.get("quests", [])}
    check([q.get("title") for q in ch2.get("quests", [])] ==
          ["부점장 모집", "부동산", "텃밭에서의 만남", "조조의 합류", "2층 개업", "2층에 조조·직원 배치", "낡은 수첩 발견"],
          "2장 새 흐름 제목이 다르다: %r" % [q.get("title") for q in ch2.get("quests", [])])
    check([q.get("go") for q in ch2.get("quests", [])] == ["hire", "estate", "garden", "garden", "bld", "floor2", "myeongmul"],
          "2장 새 흐름 go 가 다르다: %r" % [q.get("go") for q in ch2.get("quests", [])])
    check((ch2q["s2-1"].get("cond") or {}).get("kind") == "vice", "s2-1 cond 가 vice 가 아니다")
    check((ch2q["s2-2"].get("cond") or {}).get("key") == "estateMoran", "s2-2 beat key 가 estateMoran 이 아니다")
    check((ch2q["s2-3"].get("cond") or {}).get("key") == "jojoReunion", "s2-3 beat key 가 jojoReunion 이 아니다")
    check((ch2q["s2-4"].get("cond") or {}).get("kind") == "gardenCrew" and ch2q["s2-4"].get("helper") == "jojo",
          "s2-4 가 gardenCrew/helper jojo 가 아니다")
    check((ch2q["s2-5"].get("coin") or {}) == {"kind": "staff", "n": 1}, "s2-5 직원 뽑기권 보상 오류")
    check((ch2q["s2-6"].get("cond") or {}).get("kind") == "floor2Crew" and
          any((c or {}).get("kind") == "beat" and (c or {}).get("key") == "diningTreat" for c in ch2q["s2-6"].get("more") or []),
          "s2-6 이 floor2Crew + 회식비(beat diningTreat) 가 아니다")
    check((ch2q["s2-7"].get("cond") or {}).get("kind") == "evidence" and (ch2q["s2-7"].get("cond") or {}).get("id") == 1,
          "s2-7 cond 가 evidence 1 이 아니다")
    s27_kinds = [c.get("kind") for c in [ch2q["s2-7"].get("cond")] + list(ch2q["s2-7"].get("more") or [])]
    check(s27_kinds == ["evidence", "equip", "beat"], "s2-7 조건이 evidence+equip+beat 가 아니다: %r" % s27_kinds)
    check("var BEATS =" in src and "estateMoran" in src and "jojoReunion" in src and "notebookFound" in src and "diningTreat" in src,
          "quest-story.js: 2장 비트(BEATS) 데이터가 없다")
    check("case \"vice\"" in src and "case \"beat\"" in src and "case \"gardenCrew\"" in src and "case \"floor2Crew\"" in src,
          "quest-story.js: 새 cond 판정 case 가 없다")

    # items.js EVIDENCE_SPECS.chapter = 2·7·10·12 (2026-12-26 13장 재편 — 옛 2·6·9장 → 2·7·10장 ·
    #   2027-01-01 증거 4 회계장부 = 12장)
    items_src = open(os.path.join(ROOT, "items.js"), encoding="utf-8").read()
    for eid, want in ((1, 2), (2, 7), (3, 10), (4, 12)):
        m = re.search(r"\b%d:\s*\{\s*chapter:\s*(\d+)" % eid, items_src)
        check(bool(m) and int(m.group(1)) == want, "items.js EVIDENCE_SPECS[%d].chapter != %d" % (eid, want))

    # 관리 화면 상수
    mgmt_src = open(os.path.join(ROOT, "management.js"), encoding="utf-8").read()
    check("Math.min(13, Math.max(1, chapter))" in mgmt_src, "management.js storyChapterOf 상한이 13이 아니다")
    check("state.chapter === 13 && typeof qs.boardGate" in mgmt_src, "management.js renderStory 이사회 게이트가 13장이 아니다")
    check("alley: \"alley\", catalog: \"catalog\", market: \"market\"" in mgmt_src, "management.js storyCheckKey 새 키 3개 없음")
    check("chapter >= 10 ? (roleText(person.role)" in mgmt_src, "management.js 서하 '학생' 공개 기준이 10장이 아니다")
    check("\"mentor\",1]" not in mgmt_src and "\"mentor\"," not in mgmt_src, "management.js QUEST_MAIN 에 mentor 보상이 남아 있다")
    guide_src = open(os.path.join(ROOT, "guide.js"), encoding="utf-8").read()
    check("if (chapter >= 10) return note;" in guide_src, "guide.js 서하 '학생' 공개 기준이 10장이 아니다")

    # 결과 출력
    print("== 13챕터 스토리 데이터 검증 ==")
    print("장:", len(chapters), "| 메인:", total_main, "| 서브:", len(subs), "| 서브서브:", len(subsubs))
    print("장별 메인:", main_counts)
    print("점장 뽑기권: 챕터 클리어 %d (메인 중간 %d)" % (chapter_manager, len(main_manager)))
    print("직원 뽑기권: 메인 중간 %d %s" % (len(main_staff), main_staff))
    print("남화노선 합류:", joins, "| M50 경험치:", m50.get("exp"))
    print("서브서브 화자 분포:", {k: sum(1 for _, _, ss in subsubs if ss.get("who") == k) for k in sorted(HELPERS)})
    print("cond 종류(사용):", len({(c.get("kind")) for _, q in main_quests for c in [q.get("cond")] + list(q.get("more") or [])} |
                              {(c.get("kind")) for _, sb in subs for c in [sb.get("cond")] + list(sb.get("more") or [])}), "/ 정의 %d종" % len(DEFINED_CONDS))
    print("메인 조건 개수 분포(1/2/3):", len(dist.get(1, [])), "/", len(dist.get(2, [])), "/", len(dist.get(3, [])),
          "| more[] 사용:", sum(1 for _, q in main_quests if q.get("more")) + sum(1 for _, sb in subs if sb.get("more")), "개")
    if warnings:
        print("참고 경고 %d건:" % len(warnings))
        for w in warnings[:10]:
            print("  -", w)
    if failures:
        print("실패 %d건:" % len(failures))
        for f in failures:
            print("  ✗", f)
        return 1
    print("모든 검사 통과 ✓")
    return 0


if __name__ == "__main__":
    sys.exit(main())
