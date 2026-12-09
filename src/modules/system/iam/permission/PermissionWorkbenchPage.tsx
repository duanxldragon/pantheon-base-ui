import React, { useMemo, useState } from 'react';
import { Download, Key, Plus, Shield, Upload, Wrench } from 'lucide-react';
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
  const [policies, setPolicies] = useState(INITIAL_POLICIES);
  const [addPolicyOpen, setAddPolicyOpen] = useState(false);
  const [policyCode, setPolicyCode] = useState('');
  const [policyName, setPolicyName] = useState('');
  const [policySql, setPolicySql] = useState('');

  const filteredPerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INITIAL_PERMS;
    return INITIAL_PERMS.filter(
      (p) =>
        p.code.toLowerCase().includes(q) ||
        p.module.toLowerCase().includes(q) ||
        p.action.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <PageContainer
      title="权限工作台 (/system/permission)"
      description="对齐 pantheon-base PermissionWorkbenchTab + PermissionDataScopeTab：统一管理权限码修复、CSV 导入导出与行级 DataScope 规则。"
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
          {tab === 'datascope' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setAddPolicyOpen(true)}
            >
              <Plus size={13} />
              <span>新增数据域策略</span>
            </button>
          )}
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '注册权限码', value: INITIAL_PERMS.length },
          {
            label: '高危受控动作',
            value: INITIAL_PERMS.filter((p) => p.riskLevel === 'high').length,
            tone: 'warn',
          },
          { label: 'DataScope 策略', value: policies.length },
          { label: '未绑定孤儿项', value: 0, tone: 'ok' },
        ]}
      />

      <section className="panel">
        <div className="tab-bar px-4 pt-2">
          <button
            type="button"
            className={tab === 'catalog' ? 'active' : ''}
            onClick={() => setTab('catalog')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Key size={13} />
              权限码治理目录 (PermissionWorkbenchTab)
            </span>
          </button>
          <button
            type="button"
            className={tab === 'datascope' ? 'active' : ''}
            onClick={() => setTab('datascope')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Shield size={13} />
              行级数据权限策略 (PermissionDataScopeTab)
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
                </tr>
              ))}
            </tbody>
          </AppTable>
        )}
      </section>

      <AppModal
        visible={addPolicyOpen}
        size="sm"
        title="新增 DataScope 行级策略"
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
                setPolicyCode('');
                setPolicyName('');
                setPolicySql('');
                setAddPolicyOpen(false);
                onToast('数据域策略已添加', policyCode.trim());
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
