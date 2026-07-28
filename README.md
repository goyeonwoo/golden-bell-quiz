# 🔔 IT Golden Bell Quiz

수료식용 실시간 참여형 도전 골든벨 웹앱입니다.
선생님 1명이 진행하고, 학생 22명이 각자 PC/스마트폰으로 접속해 5×5 퀴즈판(5개 분야 × 10~50점)의 문제를 풀며 점수를 얻습니다. Supabase Realtime으로 모든 화면이 실시간 동기화됩니다.

- 기술 스택: **React + TypeScript + Vite + Tailwind CSS + Supabase (PostgreSQL + Realtime)**
- 로그인 없음: 학생은 명단에서 이름 선택, 선생님은 비밀번호로 입장
- 총 25문제 중 22문제 진행 (학생 1인당 1회 문제 선택, 3문제는 남음)

---

## 1. 폴더 구조

```
golden-bell-quiz/
├─ src/
│  ├─ components/        # board(퀴즈판) / game / host / common UI
│  ├─ pages/             # Home, Join, StudentGame, HostLogin, HostGame, Results
│  ├─ data/
│  │  ├─ students.ts     # ★ 학생 22명 명단
│  │  └─ questions.ts    # ★ 25개 문제 (여기만 고치면 문제 수정 끝)
│  ├─ hooks/             # 실시간 동기화, 학생 세션, 타이머
│  ├─ services/          # Supabase 클라이언트, 게임/답안/채점 로직
│  ├─ types/             # 공용 타입, 게임 상태 머신
│  └─ utils/             # 답안 정규화, 랜덤 선정, 순위 계산
├─ supabase/
│  ├─ schema.sql         # 테이블 + 함수 + Realtime 설정
│  ├─ policies.sql       # RLS 정책
│  └─ seed.sql           # 학생 명단 + 문제 사용상태 초기 데이터
├─ .env.example          # 환경 변수 예시
└─ README.md
```

## 2. 준비물

- Node.js 18 이상 (`node -v`로 확인)
- 무료 Supabase 계정 → https://supabase.com

## 3. Supabase 설정 (약 5분)

1. https://supabase.com → **New project** 생성 (리전은 Singapore 권장 — 스리랑카/한국 모두 가까움)
2. 왼쪽 메뉴 **SQL Editor** → New query → 아래 순서대로 파일 내용을 붙여넣고 **Run**
   1. `supabase/schema.sql`
   2. `supabase/policies.sql`
   3. `supabase/seed.sql`
3. **Project Settings → API**에서 두 값을 복사
   - `Project URL`
   - `anon public` key

> 참고: 이 앱은 수료식 1회용이라 RLS를 개방형으로 설정합니다. 민감한 데이터를 이 프로젝트에 넣지 마세요.

## 4. 로컬 실행

```bash
# 1) 의존성 설치
npm install

# 2) 환경 변수
cp .env.example .env
# .env를 열어 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY 입력
# VITE_HOST_PASSWORD는 원하는 교사용 비밀번호로 변경 (기본값: goldenbell)

# 3) 개발 서버
npm run dev
# → http://localhost:5173
```

## 5. 배포 (Vercel 권장)

1. 이 폴더를 GitHub 저장소로 push
2. https://vercel.com → **Add New Project** → 저장소 선택 (Vite 자동 인식)
3. **Environment Variables**에 3개 입력
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_HOST_PASSWORD`
4. Deploy → 나온 주소를 WhatsApp으로 학생들에게 공지

Netlify도 동일하게 동작합니다 (`public/_redirects` 포함되어 있음). 새로고침 시 404가 나지 않도록 SPA 리다이렉트 설정(`vercel.json`)이 이미 들어 있습니다.

## 6. 접속 방법

| 역할 | 주소 | 방법 |
|---|---|---|
| 학생 | `https://주소/join` | 명단에서 자기 이름 선택 → **Join Game** |
| 선생님 | `https://주소/host` | 비밀번호 입력. 또는 `https://주소/host?pw=비밀번호` 북마크 |
| 결과 보기 | `https://주소/results` | 게임 종료 후 누구나 열람 가능 |

- 같은 이름으로 두 기기 동시 입장은 차단됩니다. 학생 기기가 바뀌면 Host 화면 → 해당 학생 → **Release name** 후 재입장시키세요.
- 학생이 새로고침해도 이름·점수·제출한 답안이 자동 복구됩니다 (localStorage + DB).

## 7. 게임 진행 순서 (Host 화면 기준)

1. **Start Game** — 5×5 퀴즈판 공개
2. **Pick a Student** — 미선택 학생 중 랜덤 선정 (룰렛 애니메이션). 잘못 뽑았으면 **Pick Again**
3. **Let ○○ choose a question** — 선정된 학생 화면에서만 퀴즈판 활성화 (기본 15초, 사이드 패널에서 변경). 시간이 지나면 선생님이 판을 눌러 대신 선택
4. 문제 공개 — 학생은 읽기만 가능. **Open Answering**을 눌러야 입력 시작 (문제별 기본 시간 자동 설정, 수정 가능)
5. 답안 제출 — 제출 현황 `n / 22` 실시간 표시. 시간 종료 또는 전원 제출 시 자동 마감, **Close Answers**로 수동 마감도 가능
6. **Reveal Student Answers** — 전체 답안 동시 공개 (그 전에는 서로의 답이 절대 안 보임)
7. **Reveal Correct Answer** → **Start Grading** — 자동 채점 결과가 미리 표시되고, 학생별 ✓/✗ 수정·일괄 처리 가능
8. **Award Points** — 정답자 전원에게 해당 점수 지급 (중복 지급은 DB에서 원천 차단, 재채점해도 안전)
9. 라운드 결과 확인 → **Next Round**
10. 22라운드 종료(또는 **End Game**) → **Show Final Results** — 종이 꽃가루 + 포디움 + 전체 순위 + 특별상 지정

부가 기능: 결석 처리(Mark absent, 랜덤 선정에서 제외), 점수 수동 보정(±10), 리더보드 공개 범위(숨김/Top 3/전체 — 기본 Top 3), 일시정지, Reset Game.

## 8. 문제 수정 방법 (코딩 몰라도 OK)

`src/data/questions.ts` 파일 하나만 수정하면 됩니다. 파일 맨 위에 수정 가이드 주석이 있습니다.

- 문제 찾기: id가 `분야-점수` 형식 (예: `python1-30`, `fun-50`)
- 바꿀 수 있는 것: `question`(문제), `code`(코드 블록), `options`(객관식 보기 4개), `correctAnswer`(정답), `acceptedAnswers`(인정할 다른 표기), `explanation`(해설), `answerTimeSeconds`(제한 시간), `gradingMode`(`automatic`/`manual`)
- **`?` 분야(teachers) 5문제는 placeholder입니다. 수료식 전에 반드시 실제 문제로 교체하세요.**
- 수정 후 저장 → 재배포(Vercel이면 git push만 하면 자동)

학생 명단 수정은 `src/data/students.ts`와 `supabase/seed.sql` 두 곳을 함께 수정하세요.

## 9. 게임 초기화 방법

- Host 화면 우측 상단 **Reset Game** (확인 모달 있음), 또는
- Supabase SQL Editor에서 `select reset_game();`

점수·답안·문제 사용 상태·선정 이력이 모두 초기화됩니다. 리허설 후 본 게임 전에 꼭 한 번 실행하세요.

## 10. 테스트 방법 (수업 전 리허설 체크리스트)

브라우저 일반 창(Host) + 시크릿/다른 브라우저 창 여러 개(학생)로 혼자서도 전체 흐름을 테스트할 수 있습니다.

1. [ ] Host 로그인 → 학생 2~3명 입장 → 대기 화면에 인원수 표시 확인
2. [ ] Start Game → 모든 창에 퀴즈판이 동시에 뜨는지
3. [ ] Pick a Student → 선정된 학생 창에서만 판이 눌리는지
4. [ ] 문제 선택 확인 모달 → 전 화면 문제 동시 공개
5. [ ] Open Answering 전에는 입력 불가, 후에는 타이머 작동
6. [ ] 제출 후 수정 불가 + 다른 학생 답이 안 보이는지
7. [ ] 전원 제출 시 자동 마감되는지
8. [ ] Reveal → 채점 → Award Points → 점수 반영 확인
9. [ ] **같은 문제를 다시 채점해도 점수가 두 배로 늘지 않는지** (Edit grading 후 재-Award)
10. [ ] 학생 창 새로고침 → 이름/점수/답안 복구 확인
11. [ ] 같은 이름으로 다른 시크릿 창 입장 → 차단 확인 → Release name 후 입장 확인
12. [ ] End Game → 최종 순위 + 꽃가루 + 특별상 표시
13. [ ] Reset Game → 처음 상태로 복귀

## 11. 문제 해결 (수업 중)

| 증상 | 대처 |
|---|---|
| 화면이 안 바뀜 | 7초마다 자동 폴링으로 따라옵니다. 급하면 해당 학생만 새로고침 |
| 학생 이름이 "In use"로 잠김 | Host → 학생 목록 → **Release name** |
| 학생 인터넷 끊김 | 게임은 멈추지 않습니다. 재접속하면 자동 복구. 놓친 문제는 ±10 보정으로 구제 |
| 실수로 잘못 채점 | Round result → **Edit grading** → 수정 → 다시 Award (안전함) |
| 문제를 잘못 선택 | 문제 공개 단계에서 **Cancel Question** → 판으로 복귀 |
| 게임을 잘못 시작 | **Reset Game** |

---

만든 팀: WFK IT CLASS · Ctrl+Sisters 💛
