import React, { useMemo, useState } from 'react';
import { Download, Edit3, Key, Plus, Shield, Trash2, Upload, Wrench } from 'lucide-react';
import {
  AppModal,
  AppTable,
  GovernanceSummaryBar,
  PageContainer,
  SearchToolbar,
} from '../../../../components';

interface PermCatalogItem {
  code: string;
  domain: 'system' | 'auth' | 'lowcode';
  module: string;
  action: string;
  riskLevel: 'high' | 'normal' | 'readonly';
  boundRoles: number;
}

const INITIAL_PERMS: PermCatalogItem[] = [
  { code: 'system:user:list', domain: 'system', module: '用户管理', action: '分页查询用户', riskLevel: 'normal', boundRoles: 2 },
  { code: 'system:user:reset', domain: 'system', module: '用户管理', action: '重置登录密码', riskLevel: 'high', boundRoles: 1 },
  { code: 'system:role:update', domain: 'system', module: '角色管理', action: '变更角色授权矩阵', riskLevel: 'high', boundRoles: 1 },
  { code: 'system:dept:list', domain: 'system', module: '部门管理', action: '查询部门组织树', riskLevel: 'normal', boundRoles: 3 },
  { code: 'system:post:list', domain: 'system', module: '岗位管理', action: '查询与维护岗位', riskLevel: 'normal', boundRoles: 2 },
  { code: 'system:tenant:list', domain: 'system', module: '多租户运营', action: '租户与套餐配额管理', riskLevel: 'high', boundRoles: 1 },
  { code: 'system:session:delete', domain: 'auth', module: '在线会话', action: '强制踢除在线令牌', riskLevel: 'high', boundRoles: 1 },
  { code: 'system:module:purge', domain: 'lowcode', module: '动态模块', action: '彻底清理动态模块', riskLevel: 'high', boundRoles: 1 },
  { code: 'system:generator:use', domain: 'lowcode', module: '代码生成器', action: '执行双端代码生成', riskLevel: 'high', boundRoles: 1 },
  { code: 'system:operation-log:list', domain: 'system', module: '操作审计', action: '只读查阅审计流水', riskLevel: 'readonly', boundRoles: 4 },
];

const INITIAL_POLICIES = [
  { code: 'SCOPE_ALL', name: '全平台全局数据 (ALL)', sqlRule: '1 = 1', appliedModules: '全部系统表与业务表', roles: 'admin, readonly_auditor' },
  { code: 'SCOPE_TENANT', name: '当前租户严格隔离 (TENANT_ID)', sqlRule: 'tenant_id = :ctx_tenant_id', appliedModules: '全部带租户标识资源', roles: 'tenant_admin' },
  { code: 'SCOPE_DEPT_TREE', name: '本部门及下级子部门 (DEPT_AND_CHILD)', sqlRule: 'dept_id IN (:dept_subtree_ids)', appliedModules: 'sys_users, sys_posts', roles: 'dept_manager' },
  { code: 'SCOPE_SELF', name: '仅本人创建记录 (SELF_ONLY)', sqlRule: 'created_by = :ctx_user_id', appliedModules: '个人工单与草稿', roles: 'standard_member' },
];

export interface PermissionWorkbenchPageProps {
  onToast: (title: string, desc: string) => void;
}

export const PermissionWorkbenchPage: React.FC<PermissionWorkbenchPageProps> = ({
  onToast,
}) => {
  const [tab, setTab] = useState<'catalog' | 'datascope'>('catalog');
  const [query, setQuery] = useState('');
  const [perms, setPerms] = useState<PermCatalogItem[]>(INITIAL_PERMS);
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [editingPermOrigin, setEditingPermOrigin] = useState<string | null>(null);
  const [permCode, setPermCode] = useState('');
  const [permDomain, setPermDomain] = useState<'system' | 'auth' | 'lowcode'>('system');
  const [permModule, setPermModule] = useState('用户管理');
  const [permAction, setPermAction] = useState('');
  const [permRisk, setPermRisk] = useState<'high' | 'normal' | 'readonly'>('normal');

  const [policies, setPolicies] = useState(INITIAL_POLICIES);
  const [addPolicyOpen, setAddPolicyOpen] = useState(false);
  const [editingPolicyOrigin, setEditingPolicyOrigin] = useState<string | null>(null);
  const [policyCode, setPolicyCode] = useState('');
  const [policyName, setPolicyName] = useState('');
  const [policySql, setPolicySql] = useState('');

  const filteredPerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return perms;
    return perms.filter(
      (p) =>
        p.code.toLowerCase().includes(q) ||
        p.module.toLowerCase().includes(q) ||
        p.action.toLowerCase().includes(q),
    );
  }, [perms, query]);

  return (
    <PageContainer
      title="权限工作台"
      description="管理三段式接口/按钮权限码目录、孤儿权限巡检以及行级数据域（DataScope）隔离规则。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('孤儿权限巡检完成', '全部权限码均已关联有效模块与角色')}
          >
            <Wrench size={13} />
            <span>巡检与修复</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('已校验权限 CSV', '支持批量导入权限策略')}
          >
            <Upload size={13} />
            <span>导入 CSV</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('已导出权限目录', 'CSV 导出成功')}
          >
            <Download size={13} />
            <span>导出 CSV</span>
          </button>
          {tab === 'catalog' ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingPermOrigin(null);
                setPermCode('');
                setPermDomain('system');
                setPermModule('用户管理');
                setPermAction('');
                setPermRisk('normal');
                setPermModalOpen(true);
              }}
            >
              <Plus size={13} />
              <span>新增权限码</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingPolicyOrigin(null);
                setPolicyCode('');
                setPolicyName('');
                setPolicySql('');
                setAddPolicyOpen(true);
              }}
            >
              <Plus size={13} />
              <span>新增数据域策略</span>
            </button>
          )}
        </>
      }
    >
      <section className="panel">
        <div className="tab-bar px-4 pt-2">
          <button
            type="button"
            className={tab === 'catalog' ? 'active' : ''}
            onClick={() => setTab('catalog')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Key size={13} />
              权限码目录 ({perms.length})
            </span>
          </button>
          <button
            type="button"
            className={tab === 'datascope' ? 'active' : ''}
            onClick={() => setTab('datascope')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Shield size={13} />
              行级数据权限策略 ({policies.length})
            </span>
          </button>
        </div>

        {tab === 'catalog' ? (
          <>
            <SearchToolbar
              value={query}
              onChange={setQuery}
              placeholder="搜索权限码或所属模块…"
            />
            <AppTable>
              <thead>
                <tr>
                  <th>权限标识符</th>
                  <th>分层域</th>
                  <th>模块</th>
                  <th>动作</th>
                  <th>等级</th>
                  <th>绑定角色</th>
                  <th className="whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredPerms.map((p) => (
                  <tr key={p.code}>
                    <td className="mono font-semibold">{p.code}</td>
                    <td className="mono">{p.domain}</td>
                    <td>{p.module}</td>
                    <td>{p.action}</td>
                    <td>
                      <span
                        className={`status-chip ${
                          p.riskLevel === 'high'
                            ? 'warn'
                            : p.riskLevel === 'readonly'
                              ? 'idle'
                              : 'ok'
                        }`}
                      >
                        {p.riskLevel === 'high'
                          ? '高危'
                          : p.riskLevel === 'readonly'
                            ? '只读'
                            : '常规'}
                      </span>
                    </td>
                    <td className="tabular">{p.boundRoles} 个</td>
                    <td className="whitespace-nowrap">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setEditingPermOrigin(p.code);
                            setPermCode(p.code);
                            setPermDomain(p.domain);
                            setPermModule(p.module);
                            setPermAction(p.action);
                            setPermRisk(p.riskLevel);
                            setPermModalOpen(true);
                          }}
                        >
                          <Edit3 size={12} />
                          <span>编辑</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm text-[var(--danger)]"
                          onClick={() => {
                            setPerms((prev) => prev.filter((x) => x.code !== p.code));
                            onToast('已删除权限码', p.code);
                          }}
                        >
                          <Trash2 size={12} />
                          <span>删除</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </AppTable>
          </>
        ) : (
          <AppTable>
            <thead>
              <tr>
                <th>策略编码</th>
                <th>策略名称</th>
                <th>SQL 行级过滤表达式</th>
                <th>作用表范围</th>
                <th>绑定角色</th>
                <th className="whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody>
              {policies.map((ds) => (
                <tr key={ds.code}>
                  <td className="mono font-semibold">{ds.code}</td>
                  <td className="font-medium text-[var(--text-primary)]">{ds.name}</td>
                  <td className="mono text-[var(--primary)]">{ds.sqlRule}</td>
                  <td className="mono text-[12px]">{ds.appliedModules}</td>
                  <td className="mono">{ds.roles}</td>
                  <td className="whitespace-nowrap">
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setEditingPolicyOrigin(ds.code);
                          setPolicyCode(ds.code);
                          setPolicyName(ds.name);
                          setPolicySql(ds.sqlRule);
                          setAddPolicyOpen(true);
                        }}
                      >
                        <Edit3 size={12} />
                        <span>编辑</span>
                      </button>
                      {ds.code !== 'SCOPE_ALL' && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm text-[var(--danger)]"
                          onClick={() => {
                            setPolicies((prev) => prev.filter((x) => x.code !== ds.code));
                            onToast('已移除数据域策略', ds.code);
                          }}
                        >
                          <Trash2 size={12} />
                          <span>删除</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AppTable>
        )}
      </section>

      <AppModal
        visible={permModalOpen}
        size="sm"
        title={editingPermOrigin ? `编辑权限码 · ${editingPermOrigin}` : '新增权限码'}
        onCancel={() => setPermModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setPermModalOpen(false)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!permCode.trim() || !permAction.trim()) return;
                const entry: PermCatalogItem = {
                  code: permCode.trim(),
                  domain: permDomain,
                  module: permModule.trim() || '自定义模块',
                  action: permAction.trim(),
                  riskLevel: permRisk,
                  boundRoles: 1,
                };
                if (editingPermOrigin) {
                  setPerms((prev) =>
                    prev.map((x) => (x.code === editingPermOrigin ? entry : x)),
                  );
                  onToast('权限码已更新', entry.code);
                } else {
                  setPerms((prev) => [entry, ...prev]);
                  onToast('已新增权限码', entry.code);
                }
                setPermModalOpen(false);
              }}
            >
              保存
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>三段式权限标识符 *</span>
            <input
              type="text"
              className="mono"
              value={permCode}
              onChange={(e) => setPermCode(e.target.value)}
              placeholder="system:user:export"
            />
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="form-field m-0">
              <span>分层域</span>
              <select
                value={permDomain}
                onChange={(e) =>
                  setPermDomain(e.target.value as 'system' | 'auth' | 'lowcode')
                }
              >
                <option value="system">system</option>
                <option value="auth">auth</option>
                <option value="lowcode">lowcode</option>
              </select>
            </label>
            <label className="form-field m-0">
              <span>风险等级</span>
              <select
                value={permRisk}
                onChange={(e) =>
                  setPermRisk(e.target.value as 'high' | 'normal' | 'readonly')
                }
              >
                <option value="normal">常规</option>
                <option value="high">高危</option>
                <option value="readonly">只读</option>
              </select>
            </label>
          </div>
          <label className="form-field m-0">
            <span>所属模块</span>
            <input
              type="text"
              value={permModule}
              onChange={(e) => setPermModule(e.target.value)}
            />
          </label>
          <label className="form-field m-0">
            <span>动作描述 *</span>
            <input
              type="text"
              value={permAction}
              onChange={(e) => setPermAction(e.target.value)}
              placeholder="导出用户数据清单"
            />
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={addPolicyOpen}
        size="sm"
        title={editingPolicyOrigin ? `编辑行级策略 · ${editingPolicyOrigin}` : '新增 DataScope 行级策略'}
        onCancel={() => setAddPolicyOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setAddPolicyOpen(false)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!policyCode.trim() || !policyName.trim()) return;
                if (editingPolicyOrigin) {
                  setPolicies((prev) =>
                    prev.map((x) =>
                      x.code === editingPolicyOrigin
                        ? {
                            ...x,
                            code: policyCode.trim(),
                            name: policyName.trim(),
                            sqlRule: policySql.trim() || x.sqlRule,
                          }
                        : x,
                    ),
                  );
                  onToast('数据域策略已更新', policyCode.trim());
                } else {
                  setPolicies((prev) => [
                    ...prev,
                    {
                      code: policyCode.trim(),
                      name: policyName.trim(),
                      sqlRule: policySql.trim() || 'biz_scope_id IN (:authorized_ids)',
                      appliedModules: '自定义业务表',
                      roles: 'ops_engineer',
                    },
                  ]);
                  onToast('数据域策略已添加', policyCode.trim());
                }
                setPolicyCode('');
                setPolicyName('');
                setPolicySql('');
                setEditingPolicyOrigin(null);
                setAddPolicyOpen(false);
              }}
            >
              保存
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>策略编码 *</span>
            <input
              type="text"
              value={policyCode}
              onChange={(e) => setPolicyCode(e.target.value)}
              placeholder="SCOPE_BIZSCOPE"
              className="mono"
            />
          </label>
          <label className="form-field m-0">
            <span>策略名称 *</span>
            <input
              type="text"
              value={policyName}
              onChange={(e) => setPolicyName(e.target.value)}
              placeholder="授权业务域隔离"
            />
          </label>
          <label className="form-field m-0">
            <span>过滤条件</span>
            <input
              type="text"
              value={policySql}
              onChange={(e) => setPolicySql(e.target.value)}
              placeholder="biz_scope_id IN (:authorized_ids)"
              className="mono"
            />
          </label>
        </div>
      </AppModal>
    </PageContainer>
  );
};

export default PermissionWorkbenchPage;
