import React, { useState } from 'react';
import {
  CheckSquare,
  Download,
  Edit3,
  Plus,
  Shield,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  AppDrawer,
  AppModal,
  AppTable,
  GovernanceSummaryBar,
  PageContainer,
} from '../../../../components';
import {
  useAuthStore,
  type OperatorPersonaKey,
} from '../../../../store/useAuthStore';

interface SysRoleItem {
  id: string;
  code: string;
  name: string;
  dataScope: string;
  members: string[];
  permCount: number;
  personaLink?: OperatorPersonaKey;
  checkedPerms: string[];
}

const PERMISSION_GROUPS = [
  {
    domain: 'Pantheon Base · IAM / 组织 / 租户',
    perms: [
      { code: 'system:user:list', label: '用户查询与管理' },
      { code: 'system:role:list', label: '角色与授权矩阵' },
      { code: 'system:menu:list', label: '菜单与组件契约' },
      { code: 'system:permission:list', label: '权限与数据域工作台' },
      { code: 'system:dept:list', label: '部门与岗位管理' },
      { code: 'system:tenant:list', label: '多租户与配额运营' },
    ],
  },
  {
    domain: 'Pantheon Base · 配置 / 审计 / 低代码',
    perms: [
      { code: 'system:setting:list', label: '系统参数设置' },
      { code: 'system:dict:list', label: '数据字典管理' },
      { code: 'system:i18n:list', label: '多语言词条热覆写' },
      { code: 'system:operation-log:list', label: '全局操作审计查看' },
      { code: 'system:module:list', label: '动态模块注册治理' },
      { code: 'system:generator:use', label: '代码生成器向导' },
    ],
  },
];

const INITIAL_ROLES: SysRoleItem[] = [
  {
    id: 'r-1',
    code: 'admin',
    name: '平台超级管理员',
    dataScope: '全部数据 (ALL)',
    members: ['admin (Administrator)', 'chentuo (陈拓)'],
    permCount: 12,
    personaLink: 'admin',
    checkedPerms: PERMISSION_GROUPS.flatMap((g) => g.perms.map((p) => p.code)),
  },
  {
    id: 'r-2',
    code: 'dept_manager',
    name: '部门业务主管',
    dataScope: '本部门及下级 (DEPT_TREE)',
    members: ['chenming (陈明)', 'linfeng (林峰)'],
    permCount: 8,
    personaLink: 'ops_engineer',
    checkedPerms: ['system:operation-log:list'],
  },
  {
    id: 'r-3',
    code: 'tenant_admin',
    name: '租户运营管理员',
    dataScope: '当前租户隔离 (TENANT)',
    members: ['chenyao (陈瑶)'],
    permCount: 9,
    checkedPerms: ['system:user:list', 'system:dept:list', 'system:operation-log:list'],
  },
  {
    id: 'r-4',
    code: 'readonly_auditor',
    name: '只读合规审计员',
    dataScope: '全局只读审计 (READONLY)',
    members: ['sec_auditor (赵敏)'],
    permCount: 4,
    personaLink: 'readonly_auditor',
    checkedPerms: ['system:operation-log:list'],
  },
];

export interface RoleListPageProps {
  onToast: (title: string, desc: string) => void;
}

export const RoleListPage: React.FC<RoleListPageProps> = ({ onToast }) => {
  const { userInfo, setPersona } = useAuthStore();
  const [roles, setRoles] = useState<SysRoleItem[]>(INITIAL_ROLES);
  const [editingRole, setEditingRole] = useState<SysRoleItem | null>(null);
  const [draftPerms, setDraftPerms] = useState<string[]>([]);

  const [memberRole, setMemberRole] = useState<SysRoleItem | null>(null);
  const [newMemberInput, setNewMemberInput] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [newRoleCode, setNewRoleCode] = useState('');
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleScope, setNewRoleScope] = useState('本部门及下级 (DEPT_TREE)');

  const [editMetaTarget, setEditMetaTarget] = useState<SysRoleItem | null>(null);
  const [editMetaName, setEditMetaName] = useState('');
  const [editMetaCode, setEditMetaCode] = useState('');
  const [editMetaScope, setEditMetaScope] = useState('本部门及下级 (DEPT_TREE)');
  const [deleteRoleTarget, setDeleteRoleTarget] = useState<SysRoleItem | null>(null);

  return (
    <PageContainer
      title="角色管理"
      description="配置 RBAC 角色授权菜单树、行级数据域范围及角色成员绑定关系。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('已校验角色 CSV 模板', '支持批量导入角色定义')}
          >
            <Upload size={13} />
            <span>导入 CSV</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('已导出角色清单', `共 ${roles.length} 个角色 (CSV)`)}
          >
            <Download size={13} />
            <span>导出 CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCreateOpen(true)}
          >
            <Plus size={13} />
            <span>新建角色</span>
          </button>
        </>
      }
    >
      <section className="panel">
        <AppTable>
          <thead>
            <tr>
              <th>角色名称 / 编码</th>
              <th>数据范围 (DataScope)</th>
              <th>权限集</th>
              <th>成员数</th>
              <th className="whitespace-nowrap">操作</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => {
              const isCurrentPersona =
                role.personaLink && userInfo.persona === role.personaLink;
              return (
                <tr key={role.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <Shield size={14} className="text-[var(--primary)] shrink-0" />
                      <div>
                        <strong className="text-[13px] text-[var(--text-primary)] block">
                          {role.name}
                        </strong>
                        <small className="mono text-[11px] text-[var(--text-muted)]">
                          {role.code}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>{role.dataScope}</td>
                  <td>
                    <span className="status-chip ok">{role.permCount} 项</span>
                  </td>
                  <td className="tabular font-semibold">{role.members.length} 人</td>
                  <td className="whitespace-nowrap">
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setEditMetaTarget(role);
                          setEditMetaName(role.name);
                          setEditMetaCode(role.code);
                          setEditMetaScope(role.dataScope);
                        }}
                      >
                        <Edit3 size={12} />
                        <span>编辑</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setEditingRole(role);
                          setDraftPerms([...role.checkedPerms]);
                        }}
                      >
                        <CheckSquare size={12} />
                        <span>授权矩阵</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setMemberRole(role)}
                      >
                        <Users size={12} />
                        <span>成员 ({role.members.length})</span>
                      </button>
                      {role.personaLink && (
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            isCurrentPersona ? 'btn-primary' : ''
                          }`}
                          onClick={() => {
                            if (!role.personaLink) return;
                            setPersona(role.personaLink);
                            onToast('已切换角色视角', role.name);
                          }}
                        >
                          <UserCheck size={12} />
                          <span>{isCurrentPersona ? '当前视角' : '代入视角'}</span>
                        </button>
                      )}
                      {role.code !== 'admin' && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm text-[var(--danger)]"
                          onClick={() => setDeleteRoleTarget(role)}
                        >
                          <Trash2 size={12} />
                          <span>删除</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </AppTable>
      </section>

      {/* 授权矩阵抽屉 */}
      <AppDrawer
        visible={editingRole !== null}
        title={editingRole ? `角色授权 · ${editingRole.name}` : ''}
        subtitle={editingRole ? `${editingRole.code} · ${editingRole.dataScope}` : undefined}
        onClose={() => setEditingRole(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setEditingRole(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={editingRole?.code === 'admin'}
              onClick={() => {
                if (!editingRole) return;
                setRoles((prev) =>
                  prev.map((r) =>
                    r.id === editingRole.id
                      ? { ...r, checkedPerms: draftPerms, permCount: draftPerms.length }
                      : r,
                  ),
                );
                onToast('角色授权已更新', editingRole.name);
                setEditingRole(null);
              }}
            >
              保存授权
            </button>
          </>
        }
      >
        {editingRole && (
          <div className="p-4 flex flex-col gap-3">
            {PERMISSION_GROUPS.map((grp) => (
              <div key={grp.domain} className="panel p-3">
                <strong className="block text-[13px] mb-2">{grp.domain}</strong>
                <div className="flex flex-col gap-1.5">
                  {grp.perms.map((p) => (
                    <label
                      key={p.code}
                      className="flex items-center justify-between gap-2 p-1.5 rounded bg-[var(--surface-subtle)] text-[12px] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          disabled={editingRole.code === 'admin'}
                          checked={
                            editingRole.code === 'admin' || draftPerms.includes(p.code)
                          }
                          onChange={() =>
                            setDraftPerms((prev) =>
                              prev.includes(p.code)
                                ? prev.filter((x) => x !== p.code)
                                : [...prev, p.code],
                            )
                          }
                        />
                        {p.label}
                      </span>
                      <code className="mono text-[11px] text-[var(--text-muted)]">
                        {p.code}
                      </code>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </AppDrawer>

      {/* RoleMemberDrawer (对齐 pantheon-base RoleMemberDrawer.tsx) */}
      <AppDrawer
        visible={memberRole !== null}
        title={memberRole ? `角色成员管理 · ${memberRole.name}` : ''}
        onClose={() => setMemberRole(null)}
      >
        {memberRole && (
          <div className="p-4 flex flex-col gap-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMemberInput}
                onChange={(e) => setNewMemberInput(e.target.value)}
                placeholder="输入用户名添加成员，如 dba_zhang"
                className="flex-1 h-8 px-2.5 rounded border border-[var(--border)] text-[13px]"
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (!newMemberInput.trim()) return;
                  const entry = newMemberInput.trim();
                  setRoles((prev) =>
                    prev.map((r) =>
                      r.id === memberRole.id
                        ? { ...r, members: [...r.members, entry] }
                        : r,
                    ),
                  );
                  setMemberRole((prev) =>
                    prev ? { ...prev, members: [...prev.members, entry] } : null,
                  );
                  setNewMemberInput('');
                  onToast('已添加角色成员', entry);
                }}
              >
                添加成员
              </button>
            </div>

            <AppTable>
              <thead>
                <tr>
                  <th>成员标识</th>
                  <th className="whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody>
                {memberRole.members.map((m) => (
                  <tr key={m}>
                    <td className="mono">{m}</td>
                    <td className="whitespace-nowrap">
                      {!m.startsWith('admin') && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm text-[var(--danger)]"
                          onClick={() => {
                            setRoles((prev) =>
                              prev.map((r) =>
                                r.id === memberRole.id
                                  ? { ...r, members: r.members.filter((x) => x !== m) }
                                  : r,
                              ),
                            );
                            setMemberRole((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    members: prev.members.filter((x) => x !== m),
                                  }
                                : null,
                            );
                            onToast('已移除成员', m);
                          }}
                        >
                          移除
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </AppTable>
          </div>
        )}
      </AppDrawer>

      <AppModal
        visible={createOpen}
        size="sm"
        title="新建 RBAC 角色"
        onCancel={() => setCreateOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!newRoleCode.trim() || !newRoleName.trim()) {
                  onToast('请填写角色编码与名称', '');
                  return;
                }
                setRoles((prev) => [
                  ...prev,
                  {
                    id: `r-${Date.now()}`,
                    code: newRoleCode.trim(),
                    name: newRoleName.trim(),
                    dataScope: newRoleScope,
                    members: [],
                    permCount: 1,
                    checkedPerms: ['system:operation-log:list'],
                  },
                ]);
                setNewRoleCode('');
                setNewRoleName('');
                setCreateOpen(false);
                onToast('角色已创建', newRoleName.trim());
              }}
            >
              创建
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>角色编码 *</span>
            <input
              type="text"
              value={newRoleCode}
              onChange={(e) => setNewRoleCode(e.target.value)}
              placeholder="dept_auditor"
              className="mono"
            />
          </label>
          <label className="form-field m-0">
            <span>角色名称 *</span>
            <input
              type="text"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="部门审计专员"
            />
          </label>
          <label className="form-field m-0">
            <span>默认数据范围</span>
            <select
              value={newRoleScope}
              onChange={(e) => setNewRoleScope(e.target.value)}
            >
              <option value="本部门及下级 (DEPT_TREE)">本部门及下级 (DEPT_TREE)</option>
              <option value="仅本人数据 (SELF)">仅本人数据 (SELF)</option>
              <option value="授权业务域 (BIZSCOPE)">授权业务域 (BIZSCOPE)</option>
            </select>
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={editMetaTarget !== null}
        size="sm"
        title={editMetaTarget ? `编辑角色 · ${editMetaTarget.name}` : ''}
        onCancel={() => setEditMetaTarget(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setEditMetaTarget(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!editMetaTarget || !editMetaName.trim() || !editMetaCode.trim()) return;
                setRoles((prev) =>
                  prev.map((r) =>
                    r.id === editMetaTarget.id
                      ? {
                          ...r,
                          name: editMetaName.trim(),
                          code: editMetaTarget.code === 'admin' ? 'admin' : editMetaCode.trim(),
                          dataScope: editMetaScope,
                        }
                      : r,
                  ),
                );
                onToast('角色信息已更新', editMetaName.trim());
                setEditMetaTarget(null);
              }}
            >
              保存修改
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>角色编码 *</span>
            <input
              type="text"
              value={editMetaCode}
              disabled={editMetaTarget?.code === 'admin'}
              onChange={(e) => setEditMetaCode(e.target.value)}
              className="mono"
            />
          </label>
          <label className="form-field m-0">
            <span>角色名称 *</span>
            <input
              type="text"
              value={editMetaName}
              onChange={(e) => setEditMetaName(e.target.value)}
            />
          </label>
          <label className="form-field m-0">
            <span>默认数据范围</span>
            <select
              value={editMetaScope}
              disabled={editMetaTarget?.code === 'admin'}
              onChange={(e) => setEditMetaScope(e.target.value)}
            >
              <option value="全部数据 (ALL)">全部数据 (ALL)</option>
              <option value="当前租户隔离 (TENANT)">当前租户隔离 (TENANT)</option>
              <option value="本部门及下级 (DEPT_TREE)">本部门及下级 (DEPT_TREE)</option>
              <option value="仅本人数据 (SELF)">仅本人数据 (SELF)</option>
              <option value="全局只读审计 (READONLY)">全局只读审计 (READONLY)</option>
            </select>
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={deleteRoleTarget !== null}
        size="sm"
        title="确认删除角色"
        onCancel={() => setDeleteRoleTarget(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setDeleteRoleTarget(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                if (!deleteRoleTarget) return;
                setRoles((prev) => prev.filter((r) => r.id !== deleteRoleTarget.id));
                onToast('已删除角色', `${deleteRoleTarget.name} (${deleteRoleTarget.code})`);
                setDeleteRoleTarget(null);
              }}
            >
              确认删除
            </button>
          </>
        }
      >
        <p className="m-0 text-[14px] text-[var(--text-secondary)]">
          确认删除角色 <strong>{deleteRoleTarget?.name}</strong>（{deleteRoleTarget?.code}）吗？已绑定成员将自动回退至基础访问权限。
        </p>
      </AppModal>
    </PageContainer>
  );
};

export default RoleListPage;
