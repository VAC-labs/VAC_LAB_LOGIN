"use client";

import { useEffect, useState } from "react";

/** 개인키는 이 브라우저에서만 만들어지고 어디로도 전송되지 않음 */
export default function KeyMaker() {
  const [key, setKey] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    crypto.subtle
      .generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])
      .then((k) => crypto.subtle.exportKey("jwk", k.privateKey))
      .then((j) => setKey(JSON.stringify({ kty: j.kty, crv: j.crv, x: j.x, y: j.y, d: j.d })));
  }, []);

  return (
    <>
      <p className="setup-text">
        아래 값을 Vercel → Settings → Environment Variables 에 <b>AUTH_PRIVATE_KEY</b> 이름으로 넣고 Redeploy 하세요.
        이 값은 이 브라우저에서 방금 만들어졌고 어디에도 저장·전송되지 않습니다. 새로고침하면 새 값이 만들어집니다.
      </p>
      <textarea className="setup-key" readOnly value={key} rows={4} onFocus={(e) => e.target.select()} />
      <button
        className="login-btn"
        onClick={() => {
          navigator.clipboard?.writeText(key);
          setCopied(true);
        }}
      >
        {copied ? "복사됨" : "복사"}
      </button>
    </>
  );
}
