# VAC lab 공통 로그인 (VAC_LAB_LOGIN)

VAC lab 사이트 전체가 함께 쓰는 비밀번호(4자리) 로그인 사이트입니다.
한 번 입력하면 다른 VAC lab 사이트로 옮겨 가도 다시 묻지 않습니다.

## 동작
1. 각 사이트는 로그인 쿠키가 없으면 이 사이트로 보냅니다: `https://{로그인 사이트}/?return={원래 주소}`
2. 비밀번호가 맞으면 서명된 입장권을 만들어 `{원래 사이트}/api/auth/callback?token=…`으로 돌려보냅니다.
3. 원래 사이트는 이 사이트의 공개키(`/api/public-key`)로 입장권 서명을 확인하고 자기 쿠키로 저장합니다.
4. 이미 로그인한 상태(이 사이트 쿠키가 살아 있음)면 비밀번호를 묻지 않고 바로 돌려보냅니다.

- 화면: 번호 4칸만. 네 번째 숫자를 넣으면 바로 확인하고 맞으면 원래 사이트로 이동
- 입장권: ES256 서명, 12시간(브라우저를 닫으면 해제)
- 돌아갈 수 있는 사이트 = 공통 메뉴(menu.json)에 등록된 사이트 + `ALLOWED_HOSTS` (다른 주소로는 보내지 않음)
- 주소 없이 들어와 로그인하면 메뉴의 사이트 목록을 보여 줍니다. `/logout` 으로 이 사이트 로그인 해제

## 환경변수 (Vercel)
| 이름 | 설명 |
|---|---|
| `SITE_PASSWORD` | 접속 비밀번호 4자리 |
| `AUTH_PRIVATE_KEY` | 입장권 서명용 개인키 (EC P-256 JWK 한 줄). 아래 명령으로 새로 만들 수 있음 |
| `MENU_URL` | (선택) 공통 메뉴 주소 |
| `ALLOWED_HOSTS` | (선택) 추가로 허용할 사이트 호스트, 쉼표 구분 |

개인키 만들기: 처음 배포 후 `https://{로그인 사이트}/setup` 을 열면 브라우저에서 키를 만들어 보여 줍니다(키가 이미 설정되어 있으면 표시 안 함).
또는 아래 명령으로 만들 수 있습니다. 바꾸면 모든 사이트 로그인이 풀립니다.
```bash
node -e 'crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign"]).then(k=>crypto.subtle.exportKey("jwk",k.privateKey)).then(j=>console.log(JSON.stringify({kty:j.kty,crv:j.crv,x:j.x,y:j.y,d:j.d})))'
```

## 사이트에 연결하는 법
각 사이트(Next.js)에 아래 3개 파일을 넣습니다. VAC_LAB_PJT1 저장소에 같은 파일이 있습니다.
- `lib/sso.ts` — 입장권 확인 (로그인 사이트 주소는 `LOGIN_URL` 환경변수, 없으면 menu.json 의 `"login"`)
- `middleware.ts` — 쿠키 없으면 로그인 사이트로, `/api/*`는 401
- `app/api/auth/callback/route.ts` — 입장권 받아 쿠키 저장

사이트에는 비밀값이 필요 없습니다. 공통 메뉴(menu.json)의 `"login"`에 이 사이트 주소만 넣으면 됩니다.
