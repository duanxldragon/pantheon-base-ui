import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Download,
  FolderTree,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AppModal,
  AppTable,
  PageContainer,
  PasswordInput,
} from '../../components';
import type { DynamicModuleRecord } from './ModuleManagerPage';

interface GeneratorFieldRow {
  id: string;
  columnName: string;
  label: string;
  goType: 'string' | 'int64' | 'bool' | 'time.Time';
  uiWidget: 'input' | 'select' | 'switch' | 'password' | 'datetime';
  required: boolean;
  queryable: boolean;
  sensitive: boolean;
}

const INITIAL_FIELDS: GeneratorFieldRow[] = [
  { id: 'f-1', columnName: 'title', label: '工单标题', goType: 'string', uiWidget: 'input', required: true, queryable: true, sensitive: false },
  { id: 'f-2', columnName: 'env_code', label: '所属环境', goType: 'string', uiWidget: 'select', required: true, queryable: true, sensitive: false },
  { id: 'f-3', columnName: 'owner_user', label: '负责人账号', goType: 'string', uiWidget: 'input', required: true, queryable: true, sensitive: false },
  { id: 'f-4', columnName: 'webhook_token', label: '回调签名密钥', goType: 'string', uiWidget: 'password', required: false, queryable: false, sensitive: true },
  { id: 'f-5', columnName: 'window_start_at', label: '计划执行时间', goType: 'time.Time', uiWidget: 'datetime', required: true, queryable: false, sensitive: false },
];

interface ExternalDatasourceItem {
  id: string;
  name: string;
  engine: 'MySQL 8.0' | 'PostgreSQL 16';
  dsnMasked: string;
  tables: string[];
}

const INITIAL_DATASOURCES: ExternalDatasourceItem[] = [
  {
    id: 'ds-local',
    name: 'pantheon-dev-mysql',
    engine: 'MySQL 8.0',
    dsnMasked: 'pantheon_ro@[REDACTED]@tcp(127.0.0.1:3306)/pantheon',
    tables: ['biz_maintenance_tickets', 'biz_sla_policies', 'biz_asset_tags'],
  },
  {
    id: 'ds-cmdb-pg',
    name: 'cmdb-warehouse-pg',
    engine: 'PostgreSQL 16',
    dsnMasked: 'readonly@[REDACTED]@10.24.8.15:5432/cmdb_meta',
    tables: ['cmdb_rack_units', 'cmdb_net_subnets'],
  },
];

export interface ModuleWizardPageProps {
  onRegisterGeneratedModule: (mod: Omit<DynamicModuleRecord, 'id' | 'updatedAt'>) => void;
  onBackToModules: () => void;
  onToast: (title: string, desc: string) => void;
}

export const ModuleWizardPage: React.FC<ModuleWizardPageProps> = ({
  onRegisterGeneratedModule,
  onBackToModules,
  onToast,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [moduleCode, setModuleCode] = useState('maintenance-ticket');
  const [moduleTitle, setModuleTitle] = useState('维护窗口变更单');
  const [layerDomain, setLayerDomain] = useState<'business' | 'system'>('business');
  const [tableName, setTableName] = useState('biz_maintenance_tickets');
  const [tenantScoped, setTenantScoped] = useState(true);
  const [auditEnabled, setAuditEnabled] = useState(true);

  const [fields, setFields] = useState<GeneratorFieldRow[]>(INITIAL_FIELDS);
  const [codeTab, setCodeTab] = useState<'go' | 'react' | 'sql'>('go');

  const [dsModalOpen, setDsModalOpen] = useState(false);
  const [datasources, setDatasources] = useState<ExternalDatasourceItem[]>(
    INITIAL_DATASOURCES,
  );
  const [dsName, setDsName] = useState('');
  const [dsHost, setDsHost] = useState('10.24.8.30:3306');
  const [dsPassword, setDsPassword] = useState('');

  const routePrefix = `/${layerDomain}/${moduleCode}`;
  const permPrefix = `${layerDomain}:${moduleCode}`;

  const generatedPreview = useMemo(() => {
    const structName = moduleCode
      .split('-')
      .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ''))
      .join('');

    if (codeTab === 'go') {
      const structFields = fields
        .map((f) => {
          const goField = f.columnName
            .split('_')
            .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ''))
            .join('');
          const jsonTag = f.sensitive ? `json:"-"` : `json:"${f.columnName}"`;
          return `    ${goField} ${f.goType} \`gorm:"column:${f.columnName}" ${jsonTag}\``;
        })
        .join('\n');
      return `package ${moduleCode.replace(/-/g, '')}

// ${structName} 由 Pantheon Lowcode Generator 生成 (${layerDomain}/*)
// TenantIsolation=${tenantScoped} · OperationAudit=${auditEnabled}
type ${structName} struct {
    ID        int64     \`gorm:"primaryKey" json:"id"\`
${tenantScoped ? '    TenantID  int64     `gorm:"index;not null" json:"tenant_id"`\n' : ''}${structFields}
    CreatedAt time.Time \`json:"created_at"\`
}`;
    }

    if (codeTab === 'react') {
      return `import React from 'react';
import { PageContainer, AppTable, SearchToolbar } from '@pantheon/base-ui';

// 路由: ${routePrefix} · 权限: ${permPrefix}:list
export const ${structName}ListPage: React.FC = () => {
  return (
    <PageContainer title="${moduleTitle} (${routePrefix})">
      <SearchToolbar query="" onQueryChange={() => {}} placeholder="检索${moduleTitle}..." />
      {/* 自动装配 ${fields.length} 个标准列与敏感字段写保护 */}
    </PageContainer>
  );
};`;
    }

    return `-- Migration: create ${tableName} & RBAC menu/permission seeds
CREATE TABLE ${tableName} (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  ${tenantScoped ? 'tenant_id BIGINT NOT NULL,\n  ' : ''}${fields
    .map((f) => `${f.columnName} VARCHAR(255) ${f.required ? 'NOT NULL' : 'NULL'}`)
    .join(',\n  ')}
);
-- Permissions: ${permPrefix}:list, ${permPrefix}:create, ${permPrefix}:update, ${permPrefix}:delete`;
  }, [moduleCode, moduleTitle, layerDomain, tableName, tenantScoped, auditEnabled, fields, codeTab, routePrefix, permPrefix]);

  const handleImportTable = (tbl: string) => {
    setTableName(tbl);
    const derivedCode = tbl.replace(/^(biz_|sys_|cmdb_)/, '').replace(/_/g, '-');
    setModuleCode(derivedCode);
    setStep(2);
    setDsModalOpen(false);
    onToast('已从外部数据源逆向导入表结构', `${tbl} 字段元数据已同步至第 2 步字段编辑器`);
  };

  const handleAddDatasource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dsName.trim()) return;
    setDatasources((prev) => [
      ...prev,
      {
        id: `ds-${Date.now()}`,
        name: dsName.trim(),
        engine: 'MySQL 8.0',
        dsnMasked: `readonly@[REDACTED]@tcp(${dsHost})/schema`,
        tables: ['biz_custom_assets', 'biz_deploy_locks'],
      },
    ]);
    setDsName('');
    setDsPassword('');
    onToast('外部数据源已登记', '连接凭据已加密只写保存，支持逆向读取表 DDL');
  };

  return (
    <PageContainer
      title="代码生成器向导 (/system/generator)"
      description="对齐 pantheon-base lowcode/generator/ModuleWizard：4 步完成模型定义、字段校验模板、菜单权限种子预览与 Go + React 双端代码生成。"
      actions={
        <>
          <button type="button" className="btn" onClick={onBackToModules}>
            <ArrowLeft size={13} />
            <span>返回动态模块管理</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setDsModalOpen(true)}
          >
            <Database size={13} />
            <span>外部数据源管理 ({datasources.length})</span>
          </button>
        </>
      }
    >
      <div className="card p-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {(
            [
              { n: 1, title: '1. 模型与分层作用域' },
              { n: 2, title: '2. 字段与校验模板' },
              { n: 3, title: '3. 菜单与权限种子树' },
              { n: 4, title: '4. 双端代码预览与注册' },
            ] as const
          ).map((item) => {
            const active = step === item.n;
            const done = step > item.n;
            return (
              <button
                key={item.n}
                type="button"
                onClick={() => setStep(item.n)}
                className={`flex items-center justify-between rounded-[2px] border px-3 py-2 text-left text-[12px] transition-colors ${
                  active
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] font-semibold text-[var(--primary)]'
                    : done
                      ? 'border-[var(--line)] bg-[var(--bg-subtle)] text-[var(--ink)]'
                      : 'border-[var(--line)] text-[var(--muted)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <span>{item.title}</span>
                {done && <CheckCircle2 size={13} className="text-[var(--success)]" />}
              </button>
            );
          })}
        </div>
      </div>

      {step === 1 && (
        <div className="card p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-[12px] font-medium">模块中文名称</span>
              <input
                className="input w-full"
                value={moduleTitle}
                onChange={(e) => setModuleTitle(e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] font-medium">模块短编码 (kebab-case)</span>
              <input
                className="input w-full mono"
                value={moduleCode}
                onChange={(e) => setModuleCode(e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] font-medium">目标分层归属</span>
              <select
                className="select w-full"
                value={layerDomain}
                onChange={(e) =>
                  setLayerDomain(e.target.value as 'business' | 'system')
                }
              >
                <option value="business">business/* (派生业务仓库扩展层)</option>
                <option value="system">system/* (Pantheon Base 底座系统层)</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] font-medium">数据库物理表名</span>
              <input
                className="input w-full mono"
                value={tableName}
                onChange={(e) => setTableName(e.target.value)}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="flex items-center justify-between rounded-[2px] border border-[var(--line)] px-3 py-2">
              <span className="text-[12px] font-medium">
                自动注入多租户隔离列 (<code className="mono">tenant_id</code>)
              </span>
              <input
                type="checkbox"
                checked={tenantScoped}
                onChange={(e) => setTenantScoped(e.target.checked)}
              />
            </label>
            <label className="flex items-center justify-between rounded-[2px] border border-[var(--line)] px-3 py-2">
              <span className="text-[12px] font-medium">
                自动挂载写操作审计中间件 (<code className="mono">OperationAudit</code>)
              </span>
              <input
                type="checkbox"
                checked={auditEnabled}
                onChange={(e) => setAuditEnabled(e.target.checked)}
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStep(2)}
            >
              下一步：配置字段模板
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="card space-y-0">
          <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5">
            <span className="text-[13px] font-semibold">
              字段与校验模板 (FieldEditor · {tableName})
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                setFields((prev) => [
                  ...prev,
                  {
                    id: `f-${Date.now()}`,
                    columnName: `remark_${prev.length + 1}`,
                    label: '扩展备注',
                    goType: 'string',
                    uiWidget: 'input',
                    required: false,
                    queryable: false,
                    sensitive: false,
                  },
                ])
              }
            >
              <Plus size={12} />
              <span>新增字段</span>
            </button>
          </div>

          <AppTable
            data={fields}
            rowKey={(r) => r.id}
            columns={[
              {
                key: 'columnName',
                title: '列名 (snake_case)',
                render: (r) => (
                  <input
                    className="input mono h-7 w-40 text-[12px]"
                    value={r.columnName}
                    onChange={(e) =>
                      setFields((prev) =>
                        prev.map((x) =>
                          x.id === r.id ? { ...x, columnName: e.target.value } : x,
                        ),
                      )
                    }
                  />
                ),
              },
              {
                key: 'label',
                title: '中文标签',
                render: (r) => (
                  <input
                    className="input h-7 w-36 text-[12px]"
                    value={r.label}
                    onChange={(e) =>
                      setFields((prev) =>
                        prev.map((x) =>
                          x.id === r.id ? { ...x, label: e.target.value } : x,
                        ),
                      )
                    }
                  />
                ),
              },
              {
                key: 'goType',
                title: 'Go 类型',
                width: '120px',
                render: (r) => <span className="mono text-[12px]">{r.goType}</span>,
              },
              {
                key: 'uiWidget',
                title: '前端控件',
                width: '120px',
                render: (r) => <span className="badge badge-neutral">{r.uiWidget}</span>,
              },
              {
                key: 'flags',
                title: '必填 / 检索 / 敏感只写',
                render: (r) => (
                  <div className="flex items-center gap-3 text-[12px]">
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={r.required}
                        onChange={(e) =>
                          setFields((prev) =>
                            prev.map((x) =>
                              x.id === r.id ? { ...x, required: e.target.checked } : x,
                            ),
                          )
                        }
                      />
                      <span>必填</span>
                    </label>
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={r.queryable}
                        onChange={(e) =>
                          setFields((prev) =>
                            prev.map((x) =>
                              x.id === r.id ? { ...x, queryable: e.target.checked } : x,
                            ),
                          )
                        }
                      />
                      <span>检索</span>
                    </label>
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={r.sensitive}
                        onChange={(e) =>
                          setFields((prev) =>
                            prev.map((x) =>
                              x.id === r.id ? { ...x, sensitive: e.target.checked } : x,
                            ),
                          )
                        }
                      />
                      <span>敏感脱敏</span>
                    </label>
                  </div>
                ),
              },
              {
                key: 'del',
                title: '',
                width: '50px',
                align: 'right',
                render: (r) => (
                  <button
                    type="button"
                    className="text-[var(--danger)] hover:opacity-80"
                    onClick={() =>
                      setFields((prev) => prev.filter((x) => x.id !== r.id))
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                ),
              },
            ]}
          />

          <div className="flex justify-between border-t border-[var(--line)] px-4 py-3">
            <button type="button" className="btn" onClick={() => setStep(1)}>
              上一步
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStep(3)}
            >
              下一步：预览菜单与权限种子
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card p-4 space-y-3">
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            <FolderTree size={15} className="text-[var(--primary)]" />
            <span>菜单与 RBAC 权限种子树预览 (MenuPreviewTree)</span>
          </div>

          <div className="rounded-[2px] border border-[var(--line)] bg-[var(--bg-subtle)] p-3 space-y-2 mono text-[12px]">
            <div className="flex items-center justify-between">
              <span>
                [C 页面菜单] <strong>{moduleTitle}</strong> → {routePrefix}
              </span>
              <span className="badge badge-info">{permPrefix}:list</span>
            </div>
            <div className="pl-5 space-y-1 text-[var(--muted)]">
              <div>├─ [F 按钮权限] 新建{moduleTitle} ({permPrefix}:create)</div>
              <div>├─ [F 按钮权限] 编辑{moduleTitle} ({permPrefix}:update)</div>
              <div>├─ [F 按钮权限] 删除{moduleTitle} ({permPrefix}:delete)</div>
              <div>└─ [F 按钮权限] 导出 CSV ({permPrefix}:export)</div>
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <button type="button" className="btn" onClick={() => setStep(2)}>
              上一步
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStep(4)}
            >
              下一步：预览代码并注册
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCodeTab('go')}
                className={`btn btn-sm ${codeTab === 'go' ? 'btn-primary' : ''}`}
              >
                Go 领域实体与接口
              </button>
              <button
                type="button"
                onClick={() => setCodeTab('react')}
                className={`btn btn-sm ${codeTab === 'react' ? 'btn-primary' : ''}`}
              >
                React 标准页面 (@pantheon/base-ui)
              </button>
              <button
                type="button"
                onClick={() => setCodeTab('sql')}
                className={`btn btn-sm ${codeTab === 'sql' ? 'btn-primary' : ''}`}
              >
                SQL 迁移与权限种子
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn"
                onClick={() =>
                  onToast(
                    '代码产物包已导出',
                    `${moduleCode}-bundle.zip (含 Go + React + SQL + 5 语种 i18n)`,
                  )
                }
              >
                <Download size={13} />
                <span>下载产物包 ZIP</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onRegisterGeneratedModule({
                    code: `${layerDomain === 'business' ? 'biz' : 'sys'}-${moduleCode}`,
                    name: moduleTitle,
                    kind: 'dynamic_generated',
                    layer: `${layerDomain}/${moduleCode}`,
                    tableName,
                    routePrefix,
                    permPrefix: `${permPrefix}:*`,
                    status: 'mounted',
                  });
                }}
              >
                <Sparkles size={13} />
                <span>生成并注册到动态模块管理</span>
              </button>
            </div>
          </div>

          <pre className="mono overflow-x-auto rounded-[2px] border border-[var(--line)] bg-[var(--bg-subtle)] p-3 text-[12px] leading-relaxed">
            {generatedPreview}
          </pre>
        </div>
      )}

      <AppModal
        open={dsModalOpen}
        title="外部数据源管理与表逆向导入 (DatasourceManagerModal)"
        onClose={() => setDsModalOpen(false)}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            {datasources.map((ds) => (
              <div
                key={ds.id}
                className="rounded-[2px] border border-[var(--line)] p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[12px] font-semibold">{ds.name}</div>
                    <div className="mono text-[11px] text-[var(--muted-2)]">
                      {ds.dsnMasked}
                    </div>
                  </div>
                  <span className="badge badge-info">{ds.engine}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {ds.tables.map((tbl) => (
                    <button
                      key={tbl}
                      type="button"
                      className="btn btn-sm mono"
                      onClick={() => handleImportTable(tbl)}
                    >
                      导入 {tbl}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddDatasource}
            className="border-t border-[var(--line)] pt-3 space-y-2.5"
          >
            <div className="text-[12px] font-semibold">登记新外部数据源 (只写加密凭据)</div>
            <div className="grid grid-cols-2 gap-2">
              <input
                className="input"
                placeholder="数据源标识 (如 erp-mysql)"
                value={dsName}
                onChange={(e) => setDsName(e.target.value)}
                required
              />
              <input
                className="input mono"
                placeholder="地址 (10.24.8.30:3306)"
                value={dsHost}
                onChange={(e) => setDsHost(e.target.value)}
                required
              />
            </div>
            <PasswordInput
              value={dsPassword}
              onChange={setDsPassword}
              placeholder="数据库只读账号密码（仅单向加密保存，不回显）"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="btn"
                onClick={() => setDsModalOpen(false)}
              >
                关闭
              </button>
              <button type="submit" className="btn btn-primary">
                保存数据源
              </button>
            </div>
          </form>
        </div>
      </AppModal>
    </PageContainer>
  );
};
