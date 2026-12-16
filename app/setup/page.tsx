import { publicJwk } from "@/lib/token";
import KeyMaker from "./KeyMaker";

export const dynamic = "force-dynamic";

/** 처음 설정용: AUTH_PRIVATE_KEY 가 없을 때만 브라우저에서 키를 만들어 보여 줌 */
export default function SetupPage() {
  let configured = false;
  try {
    configured = !!publicJwk().x;
  } catch {
    configured = false;
  }
  return (
    <div className="login">
      <div className="login-box setup">
        <h1 className="login-title">설정</h1>
        {configured ? (
          <p className="setup-text">입장권 서명키(AUTH_PRIVATE_KEY)가 이미 설정되어 있습니다.</p>
        ) : (
          <KeyMaker />
        )}
      </div>
    </div>
  );
}
