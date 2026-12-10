import React, { useMemo, useState } from 'react';
import { Download, Edit3, Globe, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import {
  AppModal,
  AppTable,
  GovernanceSummaryBar,
  PageContainer,
  SearchToolbar,
} from '../../../components';
import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  useShellLocale,
  type SupportedLocale,
} from '../../../core/shellState';

interface I18nEntryRow {
  key: string;
  namespace: 'common' | 'auth' | 'system' | 'lowcode';
  source: 'static' | 'override';
  translations: Record<SupportedLocale, string>;
}

const INITIAL_I18N_ROWS: I18nEntryRow[] = [
  {
    key: 'system.menu.dashboard',
    namespace: 'system',
    source: 'static',
    translations: {
      'zh-CN': '工作台',
      'en-US': 'Dashboard',
      'ja-JP': 'ダッシュボード',
      'ko-KR': '대시보드',
      'fr-FR': 'Tableau de bord',
    },
  },
  {
    key: 'system.menu.user',
    namespace: 'system',
    source: 'static',
    translations: {
      'zh-CN': '用户管理',
      'en-US': 'Users',
      'ja-JP': 'ユーザー管理',
      'ko-KR': '사용자 관리',
      'fr-FR': 'Utilisateurs',
    },
  },
  {
    key: 'auth.security.mfaTitle',
    namespace: 'auth',
    source: 'override',
    translations: {
      'zh-CN': 'TOTP 双因素认证',
      'en-US': 'TOTP Two-Factor Auth',
      'ja-JP': 'TOTP 二要素認証',
      'ko-KR': 'TOTP 2단계 인증',
      'fr-FR': 'Authentification TOTP 2FA',
    },
  },
  {
    key: 'lowcode.module.repairRegistry',
    namespace: 'lowcode',
    source: 'static',
    translations: {
      'zh-CN': '修复注册表',
      'en-US': 'Repair Registries',
      'ja-JP': 'レジストリ修復',
      'ko-KR': '레지스트리 복구',
      'fr-FR': 'Réparer le registre',
    },
  },
  {
    key: 'common.action.exportCsv',
    namespace: 'common',
    source: 'static',
    translations: {
      'zh-CN': '导出 CSV',
      'en-US': 'Export CSV',
      'ja-JP': 'CSV エクスポート',
      'ko-KR': 'CSV 내보내기',
      'fr-FR': 'Exporter CSV',
    },
  },
];

export interface I18nListPageProps {
  onToast: (title: string, desc: string) => void;
}

export const I18nListPage: React.FC<I18nListPageProps> = ({ onToast }) => {
  const [currentLocale, setShellLocale] = useShellLocale();
  const [rows, setRows] = useState<I18nEntryRow[]>(INITIAL_I18N_ROWS);
  const [query, setQuery] = useState('');
  const [nsFilter, setNsFilter] = useState<string>('all');
  const [editing, setEditing] = useState<I18nEntryRow | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [draftKey, setDraftKey] = useState('');
  const [draftNs, setDraftNs] = useState<I18nEntryRow['namespace']>('system');
  const [draftTrans, setDraftTrans] = useState<Record<SupportedLocale, string>>({
    'zh-CN': '',
    'en-US': '',
    'ja-JP': '',
    'ko-KR': '',
    'fr-FR': '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (nsFilter !== 'all' && r.namespace !== nsFilter) return false;
      if (!q) return true;
      return (
        r.key.toLowerCase().includes(q) ||
        Object.values(r.translations).some((v) => v.toLowerCase().includes(q))
      );
    });
  }, [rows, query, nsFilter]);

  const openCreate = () => {
    setIsCreating(true);
    setEditing(null);
    setDraftKey('');
    setDraftNs('system');
    setDraftTrans({
      'zh-CN': '',
      'en-US': '',
      'ja-JP': '',
      'ko-KR': '',
      'fr-FR': '',
    });
  };

  const openEdit = (row: I18nEntryRow) => {
    setIsCreating(false);
    setEditing(row);
    setDraftKey(row.key);
    setDraftNs(row.namespace);
    setDraftTrans({ ...row.translations });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftKey.trim()) return;
    if (isCreating) {
      setRows((prev) => [
        {
          key: draftKey.trim(),
          namespace: draftNs,
          source: 'override',
          translations: { ...draftTrans },
        },
        ...prev,
      ]);
      onToast('词条已新增', `${draftKey.trim()} 已写入 5 语种动态覆写表`);
    } else if (editing) {
      setRows((prev) =>
        prev.map((r) =>
          r.key === editing.key
            ? { ...r, source: 'override', translations: { ...draftTrans } }
            : r,
        ),
      );
      onToast('词条覆写已保存', `${editing.key} 的 5 语种译文已热更新`);
    }
    setIsCreating(false);
    setEditing(null);
  };

  return (
    <PageContainer
      title="国际化词条"
      description="维护中、英、日、韩、法五语种静态基线与运行时动态覆写词条。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() =>
              onToast('语言包缓存已刷新', '5 语种静态 JSON 与数据库覆写词条已重新合并')
            }
          >
            <RefreshCw size={13} />
            <span>刷新语言包缓存</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('词条 CSV 导入就绪', '支持五语种对照 CSV 批量导入')}
          >
            <Upload size={13} />
            <span>导入 CSV</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              onToast('已导出 5 语种 CSV', `共导出 ${rows.length} 条多语言词条`)
            }
          >
            <Download size={13} />
            <span>导出 CSV</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={13} />
            <span>新增词条</span>
          </button>
        </>
      }
    >
      <div className="card p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <SearchToolbar
            query={query}
            onQueryChange={setQuery}
            placeholder="搜索词条 Key 或任意语种译文..."
          />
          <select
            className="select"
            value={nsFilter}
            onChange={(e) => setNsFilter(e.target.value)}
          >
            <option value="all">全部命名空间</option>
            <option value="common">common</option>
            <option value="auth">auth</option>
            <option value="system">system</option>
            <option value="lowcode">lowcode</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <Globe size={13} className="text-[var(--muted-2)]" />
          <span className="text-[11px] text-[var(--muted-2)]">壳层语言预览:</span>
          {SUPPORTED_LOCALES.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => {
                setShellLocale(loc);
                onToast('已切换壳层语言', `${LOCALE_LABELS[loc]} (${loc})`);
              }}
              className={`btn btn-sm ${
                currentLocale === loc ? 'btn-primary' : ''
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <AppTable
          data={filtered}
          rowKey={(r) => r.key}
          columns={[
            {
              key: 'key',
              title: '词条 Key / 来源',
              render: (r) => (
                <div className="flex items-center gap-2">
                  <span className="mono text-[12px] font-medium text-[var(--ink)]">
                    {r.key}
                  </span>
                  <span
                    className={`badge ${
                      r.source === 'override' ? 'badge-info' : 'badge-neutral'
                    }`}
                  >
                    {r.source === 'override' ? '动态覆写' : '静态基线'}
                  </span>
                </div>
              ),
            },
            {
              key: 'zh',
              title: '简体中文 (zh-CN)',
              render: (r) => (
                <span className="text-[12px]">{r.translations['zh-CN']}</span>
              ),
            },
            {
              key: 'en',
              title: 'English (en-US)',
              render: (r) => (
                <span className="text-[12px] text-[var(--muted)]">
                  {r.translations['en-US']}
                </span>
              ),
            },
            {
              key: 'jaKoFr',
              title: 'ja-JP / ko-KR / fr-FR',
              render: (r) => (
                <span className="text-[11px] text-[var(--muted-2)]">
                  {r.translations['ja-JP']} · {r.translations['ko-KR']} ·{' '}
                  {r.translations['fr-FR']}
                </span>
              ),
            },
            {
              key: 'action',
              title: '操作',
              width: '160px',
              render: (r) => (
                <div className="table-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => openEdit(r)}
                  >
                    <Edit3 size={12} />
                    <span>编辑</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm text-[var(--danger)]"
                    onClick={() => {
                      setRows((prev) => prev.filter((item) => item.key !== r.key));
                      onToast('已删除国际化词条', r.key);
                    }}
                  >
                    <Trash2 size={12} />
                    <span>删除</span>
                  </button>
                </div>
              ),
            },
          ]}
        />
      </div>

      <AppModal
        open={isCreating || Boolean(editing)}
        title={isCreating ? '新增多语种词条' : `编辑词条覆写 · ${editing?.key}`}
        onClose={() => {
          setIsCreating(false);
          setEditing(null);
        }}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-[12px] font-medium">词条 Key</span>
              <input
                className="input w-full mono"
                value={draftKey}
                disabled={!isCreating}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="system.module.exampleTitle"
                required
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] font-medium">命名空间</span>
              <select
                className="select w-full"
                value={draftNs}
                disabled={!isCreating}
                onChange={(e) =>
                  setDraftNs(e.target.value as I18nEntryRow['namespace'])
                }
              >
                <option value="common">common</option>
                <option value="auth">auth</option>
                <option value="system">system</option>
                <option value="lowcode">lowcode</option>
              </select>
            </label>
          </div>

          {SUPPORTED_LOCALES.map((loc) => (
            <label key={loc} className="block space-y-1">
              <span className="text-[12px] font-medium">
                {LOCALE_LABELS[loc]} (<code className="mono">{loc}</code>)
              </span>
              <input
                className="input w-full"
                value={draftTrans[loc]}
                onChange={(e) =>
                  setDraftTrans((prev) => ({ ...prev, [loc]: e.target.value }))
                }
                required
              />
            </label>
          ))}

          <div className="flex justify-start gap-2 pt-2">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setIsCreating(false);
                setEditing(null);
              }}
            >
              取消
            </button>
            <button type="submit" className="btn btn-primary">
              保存 5 语种词条
            </button>
          </div>
        </form>
      </AppModal>
    </PageContainer>
  );
};
