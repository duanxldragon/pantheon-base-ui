import React, { useState } from 'react';
import {
  Code2,
  Eye,
  Power,
  Puzzle,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  AppModal,
  AppTable,
  DateTimeMeta,
  GovernanceSummaryBar,
  PageContainer,
  SecondaryVerifyModal,
} from '../../components';
import { usePermission } from '../../hooks/usePermission';

export interface DynamicModuleRecord {
  id: string;
  code: string;
  name: string;
  kind: 'foundation' | 'business_static' | 'dynamic_generated';
  layer: string;
  tableName: string;
  routePrefix: string;
  permPrefix: string;
  status: 'mounted' | 'unmounted';
  updatedAt: string;
}

export const INITIAL_DYNAMIC_MODULES: DynamicModuleRecord[] = [
  {
    id: 'mod-iam',
    code: 'system-iam',
    name: '身份与访问控制核心域',
    kind: 'foundation',
    layer: 'system/iam',
    tableName: 'sys_users, sys_roles, sys_menus',
    routePrefix: '/system/user · /system/role',
    permPrefix: 'system:user:*',
    status: 'mounted',
    updatedAt: '2026-12-01 09:00:00',
  },
  {
    id: 'mod-org-tenant',
    code: 'system-org-tenant',
    name: '组织岗位与多租户运营域',
    kind: 'foundation',
    layer: 'system/org · system/tenant',
    tableName: 'sys_depts, sys_posts, sys_tenants',
    routePrefix: '/system/dept · /system/tenant',
    permPrefix: 'system:tenant:*',
    status: 'mounted',
    updatedAt: '2026-12-01 09:00:00',
  },
  {
    id: 'mod-enterprise-notice',
    code: 'biz-notice-board',
    name: '企业公告与通知发布',
    kind: 'dynamic_generated',
    layer: 'business/notice',
    tableName: 'biz_notices',
    routePrefix: '/business/notice',
    permPrefix: 'business:notice:*',
    status: 'mounted',
    updatedAt: '2026-12-08 16:45:10',
  },
  {
    id: 'mod-approval-ticket',
    code: 'biz-approval-ticket',
    name: '通用流程审批单据',
    kind: 'dynamic_generated',
    layer: 'business/approval',
    tableName: 'biz_approval_tickets',
    routePrefix: '/business/approval-ticket',
    permPrefix: 'business:approval-ticket:*',
    status: 'unmounted',
    updatedAt: '2026-12-07 14:20:00',
  },
];

export interface ModuleManagerPageProps {
  modules: DynamicModuleRecord[];
  onToggleMount: (id: string) => void;
  onPurgeModule: (id: string) => void;
  onOpenWizard: () => void;
  onToast: (title: string, desc: string) => void;
}

export const ModuleManagerPage: React.FC<ModuleManagerPageProps> = ({
  modules,
  onToggleMount,
  onPurgeModule,
  onOpenWizard,
  onToast,
}) => {
  const { canWrite } = usePermission();
  const [kindFilter, setKindFilter] = useState<'all' | DynamicModuleRecord['kind']>('all');
  const [purgeTarget, setPurgeTarget] = useState<DynamicModuleRecord | null>(null);
  const [detailTarget, setDetailTarget] = useState<DynamicModuleRecord | null>(null);

  const filtered =
    kindFilter === 'all'
      ? modules
      : modules.filter((m) => m.kind === kindFilter);

  const dynamicCount = modules.filter(
    (m) => m.kind === 'dynamic_generated',
  ).length;
  const mountedCount = modules.filter((m) => m.status === 'mounted').length;

  return (
    <PageContainer
      title="动态模块管理"
      description="统一管理底座内置模块、业务静态扩展与低代码生成模块的挂载状态及注册表一致性。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            disabled={!canWrite}
            onClick={() =>
              onToast(
                '模块注册表修复完成',
                '菜单种子、权限码目录与路由注册表一致性校验零漂移',
              )
            }
          >
            <Wrench size={13} />
            <span>修复注册表</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenWizard}
          >
            <Code2 size={13} />
            <span>打开代码生成器向导</span>
          </button>
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '已纳管模块总数', value: `${modules.length} 个` },
          { label: '运行挂载中', value: `${mountedCount} 个`, tone: 'ok' },
          { label: '低代码生成模块', value: `${dynamicCount} 个` },
          { label: '注册表健康度', value: '路由 / 权限 100% 对齐', tone: 'ok' },
        ]}
      />

      <div className="card p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(
            [
              { key: 'all', label: '全部模块' },
              { key: 'foundation', label: 'Base 内置模块' },
              { key: 'business_static', label: '业务静态扩展' },
              { key: 'dynamic_generated', label: '低代码生成模块' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setKindFilter(tab.key)}
              className={`btn btn-sm ${
                kindFilter === tab.key ? 'btn-primary' : ''
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-[var(--muted-2)]">
          Base 内置模块受保护不可卸载；动态模块彻底清理需二次核验
        </span>
      </div>

      <div className="card">
        <AppTable
          data={filtered}
          rowKey={(r) => r.id}
          columns={[
            {
              key: 'name',
              title: '模块名称 / 编码',
              render: (r) => (
                <div className="flex items-center gap-2">
                  <Puzzle size={14} className="text-[var(--primary)] shrink-0" />
                  <div>
                    <div className="text-[12px] font-semibold text-[var(--ink)]">
                      {r.name}
                    </div>
                    <div className="mono text-[11px] text-[var(--muted-2)]">
                      {r.code} · {r.layer}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'kind',
              title: '模块类型',
              width: '130px',
              render: (r) => {
                const map: Record<
                  DynamicModuleRecord['kind'],
                  { label: string; cls: string }
                > = {
                  foundation: { label: 'Base 底座内置', cls: 'badge-info' },
                  business_static: { label: '业务静态扩展', cls: 'badge-neutral' },
                  dynamic_generated: { label: '低代码动态生成', cls: 'badge-success' },
                };
                return (
                  <span className={`badge ${map[r.kind].cls}`}>
                    {map[r.kind].label}
                  </span>
                );
              },
            },
            {
              key: 'contract',
              title: '数据表 / 路由前缀',
              render: (r) => (
                <div className="mono text-[11px]">
                  <div className="text-[var(--ink-2)]">{r.routePrefix}</div>
                  <div className="text-[var(--muted-2)]">{r.tableName}</div>
                </div>
              ),
            },
            {
              key: 'permPrefix',
              title: '权限命名空间',
              width: '185px',
              render: (r) => (
                <span className="mono text-[12px]">{r.permPrefix}</span>
              ),
            },
            {
              key: 'status',
              title: '挂载状态',
              width: '105px',
              render: (r) => (
                <span
                  className={`badge ${
                    r.status === 'mounted' ? 'badge-success' : 'badge-warning'
                  }`}
                >
                  {r.status === 'mounted' ? '已挂载' : '已卸载'}
                </span>
              ),
            },
            {
              key: 'updatedAt',
              title: '更新时间',
              width: '160px',
              render: (r) => <DateTimeMeta value={r.updatedAt} />,
            },
            {
              key: 'actions',
              title: '操作',
              width: '210px',
              render: (r) => (
                <div className="table-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setDetailTarget(r)}
                  >
                    <Eye size={12} />
                    <span>详情</span>
                  </button>
                  {r.kind !== 'foundation' && (
                    <button
                      type="button"
                      disabled={!canWrite}
                      className="btn btn-ghost btn-sm"
                      onClick={() => onToggleMount(r.id)}
                    >
                      <Power size={12} />
                      <span>{r.status === 'mounted' ? '卸载' : '挂载'}</span>
                    </button>
                  )}
                  {r.kind === 'dynamic_generated' && (
                    <button
                      type="button"
                      disabled={!canWrite}
                      className="btn btn-ghost btn-sm text-[var(--danger)]"
                      onClick={() => setPurgeTarget(r)}
                    >
                      <Trash2 size={12} />
                      <span>彻底清理</span>
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      <AppModal
        visible={detailTarget !== null}
        size="sm"
        title={detailTarget ? `模块契约详情 · ${detailTarget.name}` : ''}
        onCancel={() => setDetailTarget(null)}
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setDetailTarget(null)}
          >
            关闭
          </button>
        }
      >
        {detailTarget && (
          <dl className="kv-dl">
            <dt>模块编码</dt>
            <dd className="mono">{detailTarget.code}</dd>
            <dt>所属分层</dt>
            <dd className="mono">{detailTarget.layer}</dd>
            <dt>数据表集合</dt>
            <dd className="mono">{detailTarget.tableName}</dd>
            <dt>路由前缀</dt>
            <dd className="mono">{detailTarget.routePrefix}</dd>
            <dt>权限前缀</dt>
            <dd className="mono">{detailTarget.permPrefix}</dd>
            <dt>挂载状态</dt>
            <dd>{detailTarget.status === 'mounted' ? '运行挂载中' : '已卸载'}</dd>
          </dl>
        )}
      </AppModal>

      <SecondaryVerifyModal
        visible={Boolean(purgeTarget)}
        actionTitle="彻底清理动态模块"
        targetDescription={
          purgeTarget
            ? `即将永久移除动态模块「${purgeTarget.name} (${purgeTarget.code})」的菜单种子、权限码与模块注册元数据。`
            : undefined
        }
        onCancel={() => setPurgeTarget(null)}
        onVerified={() => {
          if (purgeTarget) {
            onPurgeModule(purgeTarget.id);
          }
          setPurgeTarget(null);
        }}
      />
    </PageContainer>
  );
};
