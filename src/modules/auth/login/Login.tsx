import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Moon,
  QrCode,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { PasswordInput } from '../../../components';
import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  usePublicSettings,
  useShellLocale,
  type SupportedLocale,
} from '../../../core/shellState';
import { usePantheonColorMode } from '../../../core/theme/colorMode';
import ThemeSwitcher from '../../../core/theme/ThemeSwitcher';
import {
  PERSONA_PROFILES,
  setAuthPersona,
  type OperatorPersonaKey,
} from '../../../store/useAuthStore';

export interface LoginBrandCopy {
  subtitle?: string;
  tag?: string;
  headline?: string;
  desc?: string;
}

export interface LoginProps {
  notice?: string | null;
  onLoginSuccess: (username: string) => void;
  brandOverride?: LoginBrandCopy;
}

interface MFAChallengeState {
  challengeId: string;
  setupRequired: boolean;
  totpSecret: string;
  persona: OperatorPersonaKey;
}

const LOGIN_COPY: Record<
  SupportedLocale,
  {
    subtitle: string;
    tag: string;
    headline: string;
    desc: string;
    signInTitle: string;
    userLabel: string;
    passLabel: string;
    submit: string;
    mfaVerifyBtn: string;
  }
> = {
  'zh-CN': {
    subtitle: '企业级标准后台底座',
    tag: 'Pantheon Base Foundation',
    headline: '统一身份认证、RBAC 权限契约与多租户审计治理底座',
    desc: '内置 TOTP 双因素认证、二次密码核身、行级数据域、5 语种热覆盖与双端低代码生成引擎。',
    signInTitle: '平台账号登录',
    userLabel: '登录账号',
    passLabel: '登录密码',
    submit: '登录控制台',
    mfaVerifyBtn: '验证 TOTP 并进入控制台',
  },
  'en-US': {
    subtitle: 'Enterprise Admin Foundation',
    tag: 'Pantheon Base Foundation',
    headline: 'Unified IAM, RBAC Menu Contract, and Multi-Tenant Governance',
    desc: 'Built-in TOTP MFA, secondary operation verification, row-level DataScope, 5-locale i18n, and dual-stack generator.',
    signInTitle: 'Sign In',
    userLabel: 'Username',
    passLabel: 'Password',
    submit: 'Sign In',
    mfaVerifyBtn: 'Verify TOTP & Sign In',
  },
  'ja-JP': {
    subtitle: 'エンタープライズ管理基盤',
    tag: 'Pantheon Base Foundation',
    headline: '統合IAM・RBAC権限契約・マルチテナント監査基盤',
    desc: 'TOTP MFA、二次認証、5言語i18n、ローコード生成エンジンを標準搭載。',
    signInTitle: 'ログイン',
    userLabel: 'ユーザー名',
    passLabel: 'パスワード',
    submit: 'サインイン',
    mfaVerifyBtn: 'MFA 認証してログイン',
  },
  'ko-KR': {
    subtitle: '엔터프라이즈 표준 관리 플랫폼',
    tag: 'Pantheon Base Foundation',
    headline: '통합 IAM, RBAC 메뉴 계약 및 멀티테넌트 거버넌스 베이스',
    desc: 'TOTP MFA, 2차 인증, 5개 국어 i18n 및 코드 생성 엔진 내장.',
    signInTitle: '로그인',
    userLabel: '아이디',
    passLabel: '비밀번호',
    submit: '로그인',
    mfaVerifyBtn: 'MFA 확인 후 로그인',
  },
  'fr-FR': {
    subtitle: 'Socle d’administration d’entreprise',
    tag: 'Pantheon Base Foundation',
    headline: 'IAM unifié, contrat RBAC et gouvernance multi-locataire',
    desc: 'MFA TOTP intégré, vérification secondaire, i18n 5 langues et générateur low-code.',
    signInTitle: 'Connexion',
    userLabel: 'Identifiant',
    passLabel: 'Mot de passe',
    submit: 'Se connecter',
    mfaVerifyBtn: 'Vérifier TOTP et entrer',
  },
};

const PseudoQrMatrixSvg: React.FC = () => {
  const cells: Array<[number, number]> = [];
  for (let r = 0; r < 21; r += 1) {
    for (let c = 0; c < 21; c += 1) {
      const inTopLeft = r < 7 && c < 7;
      const inTopRight = r < 7 && c >= 14;
      const inBottomLeft = r >= 14 && c < 7;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const rr = inBottomLeft ? r - 14 : r;
        const cc = inTopRight ? c - 14 : c;
        const border = rr === 0 || rr === 6 || cc === 0 || cc === 6;
        const center = rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4;
        if (border || center) cells.push([r, c]);
      } else if ((r * 17 + c * 31 + r * c) % 3 === 0) {
        cells.push([r, c]);
      }
    }
  }
  return (
    <svg viewBox="0 0 23 23" className="w-32 h-32 bg-white p-2 rounded border border-[#dcdee5]">
      {cells.map(([r, c]) => (
        <rect key={`${r}-${c}`} x={c + 1} y={r + 1} width={0.92} height={0.92} fill="#111827" />
      ))}
    </svg>
  );
};

const Login: React.FC<LoginProps> = ({ notice, onLoginSuccess, brandOverride }) => {
  const publicSettings = usePublicSettings();
  const [locale, setLocale] = useShellLocale();
  const { isDark, setColorMode } = usePantheonColorMode();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin@123');
  const [selectedPersona, setSelectedPersona] = useState<OperatorPersonaKey>('admin');
  const [simulateMfaMode, setSimulateMfaMode] = useState<'none' | 'verify' | 'setup'>('none');
  const [mfaChallenge, setMfaChallenge] = useState<MFAChallengeState | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const copy = LOGIN_COPY[locale] ?? LOGIN_COPY['zh-CN'];
  const subtitle = locale === 'zh-CN' && brandOverride?.subtitle ? brandOverride.subtitle : copy.subtitle;
  const tag = locale === 'zh-CN' && brandOverride?.tag ? brandOverride.tag : copy.tag;
  const headline = locale === 'zh-CN' && brandOverride?.headline ? brandOverride.headline : copy.headline;
  const desc = locale === 'zh-CN' && brandOverride?.desc ? brandOverride.desc : copy.desc;

  const selectQuickPersona = (
    persona: OperatorPersonaKey,
    mfaMode: 'none' | 'verify' | 'setup' = 'none',
  ) => {
    const profile = PERSONA_PROFILES[persona];
    setSelectedPersona(persona);
    setUsername(profile.username);
    setPassword('Pantheon#2026');
    setSimulateMfaMode(mfaMode);
    setMfaChallenge(null);
    setMfaCode('');
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mfaChallenge) {
      if (!/^\d{6}$/.test(mfaCode.trim())) {
        setErrorMsg('请输入 6 位数字 TOTP 动态口令');
        return;
      }
      setSubmitting(true);
      window.setTimeout(() => {
        setSubmitting(false);
        setAuthPersona(mfaChallenge.persona);
        onLoginSuccess(PERSONA_PROFILES[mfaChallenge.persona].username);
      }, 150);
      return;
    }

    if (!username.trim() || !password.trim()) {
      setErrorMsg('请输入登录账号与密码');
      return;
    }

    if (simulateMfaMode !== 'none') {
      setMfaChallenge({
        challengeId: `chal-${Date.now().toString().slice(-6)}`,
        setupRequired: simulateMfaMode === 'setup',
        totpSecret: 'JBSWY3DPEHPK3PXP7Q2M4N8K',
        persona: selectedPersona,
      });
      setMfaCode('628491');
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      const matchedPersona: OperatorPersonaKey =
        username.trim() === 'order_ops'
          ? 'ops_engineer'
          : username.trim() === 'sec_auditor'
            ? 'readonly_auditor'
            : selectedPersona;
      setAuthPersona(matchedPersona);
      onLoginSuccess(PERSONA_PROFILES[matchedPersona].username);
    }, 140);
  };

  return (
    <div className="auth-login-page">
      <section className="auth-login-page__brand-pane">
        <div className="auth-login-page__brand-inner">
          <div className="auth-login-page__brand">
            <span className="auth-login-page__brand-mark" aria-hidden="true">
              {(publicSettings.siteName || 'P').slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong className="block text-[18px] font-bold text-[var(--text-primary)]">
                {publicSettings.siteName}
              </strong>
              <span className="text-[13px] text-[var(--text-secondary)]">
                {subtitle}
              </span>
            </div>
          </div>

          <span className="status-chip run w-fit">
            <Sparkles size={13} />
            <span>{tag}</span>
          </span>

          <h1 className="auth-login-page__headline">{headline}</h1>
          <p className="auth-login-page__description">{desc}</p>

          <div className="auth-login-page__features">
            <span className="auth-login-feature-pill">
              <CheckCircle2 size={13} className="text-[#16a34a]" />
              <span>IAM + RBAC 菜单契约</span>
            </span>
            <span className="auth-login-feature-pill">
              <ShieldCheck size={13} className="text-[var(--primary)]" />
              <span>TOTP MFA 与二次验证</span>
            </span>
            <span className="auth-login-feature-pill">
              <CheckCircle2 size={13} className="text-[#16a34a]" />
              <span>多租户与 5 语种引擎</span>
            </span>
          </div>

          <div className="auth-login-page__footer">{publicSettings.footerText}</div>
        </div>
      </section>

      <section className="auth-login-page__form-pane" aria-label="登录表单区域">
        <div className="auth-login-page__tools">
          <ThemeSwitcher />
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setColorMode(isDark ? 'light' : 'dark')}
            aria-label="切换深浅色模式"
          >
            {isDark ? <Sun size={13} /> : <Moon size={13} />}
            <span>{isDark ? '浅色' : '深色'}</span>
          </button>
          <div className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface)]">
            <Globe size={13} className="text-[var(--text-muted)]" />
            <select
              className="border-0 bg-transparent text-[12px] font-medium text-[var(--text-primary)] outline-none cursor-pointer"
              value={locale}
              onChange={(e) => setLocale(e.target.value as SupportedLocale)}
              aria-label="切换登录页语言"
            >
              {SUPPORTED_LOCALES.map((lang) => (
                <option key={lang} value={lang}>
                  {LOCALE_LABELS[lang]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="auth-login-card">
          <div className="mb-4">
            <h2 className="text-[20px] font-bold text-[var(--text-primary)] m-0">
              {copy.signInTitle}
            </h2>
          </div>

          {notice && (
            <div className="insight-box mb-3 flex items-start gap-2">
              <AlertCircle size={15} className="text-[#b54708] shrink-0 mt-0.5" />
              <p className="m-0">{notice}</p>
            </div>
          )}

          {errorMsg && (
            <div className="insight-box danger mb-3 flex items-start gap-2">
              <AlertCircle size={15} className="text-[#d92d20] shrink-0 mt-0.5" />
              <p className="text-[#b42318] m-0">{errorMsg}</p>
            </div>
          )}

          {!mfaChallenge && (
            <div className="p-2.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)] mb-3.5">
              <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1.5">
                快捷角色与 MFA 预览：
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  className={`btn btn-sm justify-start ${
                    selectedPersona === 'admin' && simulateMfaMode === 'none'
                      ? 'btn-primary'
                      : ''
                  }`}
                  onClick={() => selectQuickPersona('admin', 'none')}
                >
                  <span>超级管理员</span>
                </button>
                <button
                  type="button"
                  className={`btn btn-sm justify-start ${
                    selectedPersona === 'ops_engineer' ? 'btn-primary' : ''
                  }`}
                  onClick={() => selectQuickPersona('ops_engineer', 'none')}
                >
                  <span>业务角色</span>
                </button>
                <button
                  type="button"
                  className={`btn btn-sm justify-start ${
                    selectedPersona === 'readonly_auditor' ? 'btn-primary' : ''
                  }`}
                  onClick={() => selectQuickPersona('readonly_auditor', 'none')}
                >
                  <span>只读审计 (403)</span>
                </button>
                <button
                  type="button"
                  className={`btn btn-sm justify-start ${
                    simulateMfaMode === 'setup' ? 'btn-primary' : ''
                  }`}
                  onClick={() => selectQuickPersona('admin', 'setup')}
                >
                  <QrCode size={12} />
                  <span>首次绑定 MFA</span>
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <label className="form-field m-0">
              <span>{copy.userLabel}</span>
              <div className="login-input-box w-full">
                <User size={15} className="shrink-0 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={username}
                  disabled={Boolean(mfaChallenge)}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入登录账号"
                  autoComplete="username"
                />
              </div>
            </label>

            <label className="form-field m-0">
              <span>{copy.passLabel}</span>
              <PasswordInput
                value={password}
                disabled={Boolean(mfaChallenge)}
                onChange={setPassword}
                placeholder="请输入登录密码"
              />
            </label>

            {mfaChallenge && (
              <div className="p-3 rounded border border-[var(--primary)] bg-[var(--primary-soft)] flex flex-col gap-2.5">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--primary)]">
                  <ShieldCheck size={14} />
                  <span>
                    {mfaChallenge.setupRequired
                      ? '首次登录扫码绑定 TOTP MFA'
                      : '输入 6 位 TOTP 动态口令'}
                  </span>
                </div>

                {mfaChallenge.setupRequired && (
                  <div className="flex items-center gap-3 flex-wrap">
                    <PseudoQrMatrixSvg />
                    <div className="flex-1 min-w-[160px] text-[12px]">
                      <span className="block text-[var(--text-muted)] mb-1">
                        手动绑定密钥：
                      </span>
                      <div className="px-2 py-1 rounded bg-[var(--surface)] border border-[var(--border)] mono flex items-center justify-between gap-2">
                        <span className="truncate">{mfaChallenge.totpSecret}</span>
                        <button
                          type="button"
                          className="border-0 bg-transparent text-[var(--primary)] p-0.5 cursor-pointer"
                          onClick={() => {
                            void navigator.clipboard?.writeText(mfaChallenge.totpSecret);
                            setCopiedSecret(true);
                          }}
                          aria-label="复制密钥"
                        >
                          {copiedSecret ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <label className="form-field m-0">
                  <span>6 位动态验证码 *</span>
                  <input
                    type="text"
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    className="mono tracking-widest text-[14px] font-bold"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="6 位数字"
                  />
                </label>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary h-10 w-full font-semibold mt-1 text-[14px]"
              disabled={submitting}
            >
              {submitting
                ? '正在登录…'
                : mfaChallenge
                  ? copy.mfaVerifyBtn
                  : simulateMfaMode !== 'none'
                    ? '下一步：进入 MFA 动态口令挑战'
                    : copy.submit}
            </button>

            {mfaChallenge && (
              <button
                type="button"
                className="btn btn-ghost w-full"
                onClick={() => setMfaChallenge(null)}
              >
                <ArrowLeft size={13} />
                <span>返回账号密码</span>
              </button>
            )}
          </form>
        </div>
      </section>
    </div>
  );
};

export default Login;
