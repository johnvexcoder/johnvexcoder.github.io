"use client";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type HCaptcha from "@hcaptcha/react-hcaptcha";
import { integrations } from "@/lib/site";

export type CaptchaHandle = { reset(): void };
type Props = { active: boolean; onToken(token: string): void; error?: string; id: string; ref?: Ref<CaptchaHandle> };

/**
 * hCaptcha, loaded only once the visitor starts using a form, so no third-party request is made on page load.
 * The provider (Web3Forms) verifies the token; the secret never exists in this codebase.
 */
export default function Captcha({ active, onToken, error, id, ref }: Props) {
  const [Widget, setWidget] = useState<typeof HCaptcha | null>(null);
  const [failed, setFailed] = useState(false);
  const [compact, setCompact] = useState(false);
  const widget = useRef<HCaptcha>(null);

  useImperativeHandle(ref, () => ({
    reset() {
      onToken("");
      widget.current?.resetCaptcha();
    },
  }));

  useEffect(() => {
    if (!active || Widget) return;
    let alive = true;
    import("@hcaptcha/react-hcaptcha").then(
      (module) => {
        if (!alive) return;
        setCompact(window.innerWidth < 380);
        setWidget(() => module.default);
      },
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [active, Widget]);

  return (
    <div className="captcha" id={id} tabIndex={-1} data-compact={compact ? "" : undefined}>
      <div className="captcha__slot" aria-describedby={error ? `${id}-error` : undefined}>
        {Widget ? (
          <Widget
            ref={widget}
            sitekey={integrations.hcaptchaSiteKey}
            theme="dark"
            size={compact ? "compact" : "normal"}
            onVerify={(token) => onToken(token)}
            onExpire={() => onToken("")}
            onChalExpired={() => onToken("")}
            onError={() => {
              onToken("");
              setFailed(true);
            }}
          />
        ) : (
          <p className="captcha__wait">{failed ? "" : active ? "Loading verification…" : "A short verification appears here when you start the form."}</p>
        )}
      </div>
      {failed && (
        <p className="field__error" role="alert">
          The verification could not load. Check your connection or content blocker, then reload the page — or use email instead.
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
