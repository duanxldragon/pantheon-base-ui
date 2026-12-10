import React, { useMemo, useState } from 'react';
import {
  Building2,
  Download,
  Edit3,
  Eye,
  KeyRound,
  Plus,
  Power,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import {
  AppModal,
  AppTable,
  DateTimeMeta,
  GovernanceSummaryBar,
  PageContainer,
  PasswordInput,
  SearchToolbar,
  SecondaryVerifyModal,
  SensitiveText,
  TableBatchActionBar,
} from '../../../../components';
import { usePublicSettings } from '../../../../core/shellState';

export interface SysUserRecord {
  id: number;
  username: string;
  nickname: string;
  deptId: string;
  deptName: string;
  posts: string[];
  roles: string[];
  email: string;
  phone: string;
  mfaEnabled: boolean;
  status: 'enabled' | 'disabled';
  lastLoginAt: string;
  lastLoginIp: string;
}

export const DEPT_TREE = [
  { id: 'all', name: '全部组织部门' },
  { id: 'tech', name: '平台技术与架构中心' },
  { id: 'product', name: '产品与数字化运营部' },
  { id: 'delivery', name: '企业客户交付部' },
  { id: 'audit', name: '内控与安全合规部' },
];

export const INITIAL_SYS_USERS: SysUserRecord[] = [
  {
    id: 1,
    username: 'admin',
    nickname: 'Administrator',
    deptId: 'tech',
    deptName: '平台技术与架构中心',
    posts: ['首席平台架构师'],
    roles: ['平台超级管理员'],
    email: 'admin@pantheon.internal',
    phone: '13800138000',
    mfaEnabled: true,
    status: 'enabled',
    lastLoginAt: '2026-12-09 09:02:14',
    lastLoginIp: '10.24.1.18',
  },
  {
    id: 102,
    username: 'chenming',
    nickname: '陈明',
    deptId: 'product',
    deptName: '产品与数字化运营部',
    posts: ['产品运营负责人'],
    roles: ['部门业务主管'],
    email: 'chenming@pantheon.internal',
    phone: '13900196201',
    mfaEnabled: true,
    status: 'enabled',
    lastLoginAt: '2026-12-09 09:35:08',
    lastLoginIp: '10.24.6.45',
  },
  {
    id: 108,
    username: 'chentuo',
    nickname: '陈拓',
    deptId: 'tech',
    deptName: '平台技术与架构中心',
    posts: ['首席平台架构师'],
    roles: ['租户运营管理员'],
    email: 'chentuo@pantheon.internal',
    phone: '13600167845',
    mfaEnabled: true,
    status: 'enabled',
    lastLoginAt: '2026-12-09 08:12:51',
    lastLoginIp: '172.18.92.14',
  },
  {
    id: 115,
    username: 'linfeng',
    nickname: '林峰',
    deptId: 'delivery',
    deptName: '企业客户交付部',
    posts: ['企业交付专家'],
    roles: ['部门业务主管', '租户运营管理员'],
    email: 'linfeng@pantheon.internal',
    phone: '13500154410',
    mfaEnabled: false,
    status: 'enabled',
    lastLoginAt: '2026-12-09 10:04:32',
    lastLoginIp: '10.24.7.21',
  },
  {
    id: 205,
    username: 'sec_auditor',
    nickname: '赵敏',
    deptId: 'audit',
    deptName: '内控与安全合规部',
    posts: ['安全内控审计师'],
    roles: ['只读合规审计员'],
    email: 'auditor@pantheon.internal',
    phone: '13700173309',
    mfaEnabled: true,
    status: 'enabled',
    lastLoginAt: '2026-12-09 08:50:19',
    lastLoginIp: '10.24.3.90',
  },
];

export interface UserListPageProps {
  onOpenUserDetail: (user: SysUserRecord) => void;
  onToast: (title: string, desc: string) => void;
}

export const UserListPage: React.FC<UserListPageProps> = ({
  onOpenUserDetail,
  onToast,
}) => {
  const publicSettings = usePublicSettings();
  const [users, setUsers] = useState<SysUserRecord[]>(INITIAL_SYS_USERS);
  const [deptFilter, setDeptFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newNickname, setNewNickname] = useState('');
  const [newDept, setNewDept] = useState('product');
  const [newRole, setNewRole] = useState('部门业务主管');
  const [newPassword, setNewPassword] = useState('');

  const [resetTarget, setResetTarget] = useState<SysUserRecord | null>(null);
  const [resetPwd, setResetPwd] = useState('');
  const [verifyResetOpen, setVerifyResetOpen] = useState(false);

  const [editTarget, setEditTarget] = useState<SysUserRecord | null>(null);
  const [editNickname, setEditNickname] = useState('');
  const [editDept, setEditDept] = useState('tech');
  const [editRole, setEditRole] = useState('部门业务主管');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<SysUserRecord | null>(null);

  const openEditModal = (u: SysUserRecord) => {
    setEditTarget(u);
    setEditNickname(u.nickname);
    setEditDept(u.deptId);
    setEditRole(u.roles[0] || '部门业务主管');
    setEditEmail(u.email);
    setEditPhone(u.phone);
  };

  const handleSaveEdit = () => {
    if (!editTarget || !editNickname.trim()) return;
    const deptObj = DEPT_TREE.find((d) => d.id === editDept) || DEPT_TREE[1];
    setUsers((prev) =>
      prev.map((item) =>
        item.id === editTarget.id
          ? {
              ...item,
              nickname: editNickname.trim(),
              deptId: deptObj.id,
              deptName: deptObj.name,
              roles: [editRole],
              email: editEmail.trim() || item.email,
              phone: editPhone.trim() || item.phone,
            }
          : item,
      ),
    );
    onToast('用户信息已更新', `@${editTarget.username} (${editNickname.trim()})`);
    setEditTarget(null);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (deptFilter !== 'all' && u.deptId !== deptFilter) return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.nickname.toLowerCase().includes(q) ||
        u.deptName.toLowerCase().includes(q)
      );
    });
  }, [deptFilter, query, users]);

  const handleCreateUser = () => {
    if (!newUsername.trim() || !newNickname.trim() || !newPassword.trim()) {
      onToast('请补全必填项', '账号、姓名与初始密码不能为空');
      return;
    }
    const deptObj = DEPT_TREE.find((d) => d.id === newDept) || DEPT_TREE[1];
    const created: SysUserRecord = {
      id: Date.now(),
      username: newUsername.trim(),
      nickname: newNickname.trim(),
      deptId: deptObj.id,
      deptName: deptObj.name,
      posts: ['业务域发布工程师'],
      roles: [newRole],
      email: `${newUsername.trim()}@pantheon.internal`,
      phone: '13800009988',
      mfaEnabled: false,
      status: 'enabled',
      lastLoginAt: '待首次登录',
      lastLoginIp: '—',
    };
    setUsers((prev) => [created, ...prev]);
    setNewUsername('');
    setNewNickname('');
    setNewPassword('');
    setCreateOpen(false);
    onToast('用户已创建', `@${created.username}`);
  };

  return (
    <PageContainer
      title="用户管理"
      description="按组织部门检索与维护系统账号，支持批量启停、CSV 导入导出及二次核身重置密码。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('CSV 导入模板已校验', '支持按部门/角色批量导入用户')}
          >
            <Upload size={13} />
            <span>导入 CSV</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('已导出用户清单', `共 ${filtered.length} 条记录 (CSV)`)}
          >
            <Download size={13} />
            <span>导出 CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCreateOpen(true)}
          >
            <UserPlus size={13} />
            <span>新建用户</span>
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[192px_minmax(0,1fr)] gap-3 items-start">
        <aside className="panel p-2.5">
          <div className="flex items-center gap-2 px-2 py-1.5 mb-1 border-b border-[var(--border-subtle)]">
            <Building2 size={14} className="text-[var(--primary)]" />
            <strong className="text-[13px]">组织部门</strong>
          </div>
          <div className="flex flex-col gap-0.5">
            {DEPT_TREE.map((dept) => {
              const active = deptFilter === dept.id;
              const count =
                dept.id === 'all'
                  ? users.length
                  : users.filter((u) => u.deptId === dept.id).length;
              return (
                <button
                  type="button"
                  key={dept.id}
                  onClick={() => setDeptFilter(dept.id)}
                  className={`shell-menu-item justify-between text-[13px] ${
                    active ? 'active' : ''
                  }`}
                >
                  <span className="truncate">{dept.name}</span>
                  <span className="mono text-[11px] text-[var(--text-muted)]">{count}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="panel min-w-0">
          <SearchToolbar
            value={query}
            onChange={setQuery}
            placeholder="搜索账号、姓名或部门…"
          />

          <TableBatchActionBar
            selectedCount={selectedIds.length}
            onClear={() => setSelectedIds([])}
            actions={
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const rm = new Set(selectedIds);
                    setUsers((prev) =>
                      prev.map((u) => (rm.has(u.id) ? { ...u, status: 'enabled' } : u)),
                    );
                    setSelectedIds([]);
                    onToast('已批量启用用户', `共启用 ${rm.size} 个账号`);
                  }}
                >
                  <span>批量启用</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    const rm = new Set(selectedIds);
                    setUsers((prev) =>
                      prev.map((u) =>
                        u.username !== 'admin' && rm.has(u.id)
                          ? { ...u, status: 'disabled' }
                          : u,
                      ),
                    );
                    setSelectedIds([]);
                    onToast('已批量停用用户', `共停用 ${rm.size} 个账号`);
                  }}
                >
                  <span>批量停用</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => {
                    const rm = new Set(selectedIds);
                    setUsers((prev) =>
                      prev.filter((u) => u.username === 'admin' || !rm.has(u.id)),
                    );
                    setSelectedIds([]);
                    onToast('已执行批量删除', '内置 admin 账号自动受保护保留');
                  }}
                >
                  <Trash2 size={12} />
                  <span>批量删除</span>
                </button>
              </div>
            }
          />

          <AppTable>
            <thead>
              <tr>
                <th className="w-9">
                  <input
                    type="checkbox"
                    aria-label="全选用户"
                    checked={
                      filtered.filter((u) => u.username !== 'admin').length > 0 &&
                      filtered
                        .filter((u) => u.username !== 'admin')
                        .every((u) => selectedIds.includes(u.id))
                    }
                    onChange={(e) =>
                      setSelectedIds(
                        e.target.checked
                          ? filtered
                              .filter((u) => u.username !== 'admin')
                              .map((u) => u.id)
                          : [],
                      )
                    }
                  />
                </th>
                <th>用户身份</th>
                <th>部门 / 岗位</th>
                <th>角色</th>
                <th>联系方式 (脱敏)</th>
                <th>MFA</th>
                <th>状态</th>
                <th>最近登录</th>
                <th className="whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <input
                      type="checkbox"
                      disabled={u.username === 'admin'}
                      checked={selectedIds.includes(u.id)}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          prev.includes(u.id)
                            ? prev.filter((x) => x !== u.id)
                            : [...prev, u.id],
                        )
                      }
                      aria-label={`选择 ${u.username}`}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="border-0 bg-transparent p-0 text-left hover:underline text-[var(--primary)] font-semibold"
                      onClick={() => onOpenUserDetail(u)}
                    >
                      {u.nickname}
                    </button>
                    <small className="block mono text-[11px] text-[var(--text-muted)]">
                      @{u.username} · #{u.id}
                    </small>
                  </td>
                  <td>
                    <span className="block">{u.deptName}</span>
                    <small className="text-[11px] text-[var(--text-muted)]">
                      {u.posts.join('、')}
                    </small>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {u.roles.map((r) => (
                        <span
                          key={r}
                          className="text-[12px] px-2 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] font-medium whitespace-nowrap"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-col gap-0.5">
                      <SensitiveText value={u.phone} kind="phone" writeOnly={false} />
                      <SensitiveText value={u.email} kind="email" writeOnly={false} />
                    </div>
                  </td>
                  <td>
                    <span className={`status-chip ${u.mfaEnabled ? 'ok' : 'warn'}`}>
                      {u.mfaEnabled ? '已绑定' : '未绑定'}
                    </span>
                  </td>
                  <td>
                    <span className={`status-chip ${u.status === 'enabled' ? 'ok' : 'idle'}`}>
                      {u.status === 'enabled' ? '启用' : '停用'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap">
                    <span className="block mono text-[12px] text-[var(--text-primary)]">
                      {u.lastLoginAt.split(' ')[0]}
                    </span>
                    <small className="block mono text-[12px] text-[var(--text-muted)]">
                      {u.lastLoginAt.split(' ')[1] ?? ''}
                    </small>
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onOpenUserDetail(u)}
                      >
                        <Eye size={12} />
                        <span>详情</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => openEditModal(u)}
                      >
                        <Edit3 size={12} />
                        <span>编辑</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setResetTarget(u);
                          setResetPwd('');
                        }}
                      >
                        <KeyRound size={12} />
                        <span>改密</span>
                      </button>
                      {u.username !== 'admin' && (
                        <>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => {
                              const nextStatus =
                                u.status === 'enabled' ? 'disabled' : 'enabled';
                              setUsers((prev) =>
                                prev.map((item) =>
                                  item.id === u.id
                                    ? { ...item, status: nextStatus }
                                    : item,
                                ),
                              );
                              onToast(
                                `账号已${nextStatus === 'enabled' ? '启用' : '停用'}`,
                                `@${u.username}`,
                              );
                            }}
                          >
                            <Power size={12} />
                            <span>{u.status === 'enabled' ? '停用' : '启用'}</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm text-[var(--danger)]"
                            onClick={() => setDeleteTarget(u)}
                          >
                            <Trash2 size={12} />
                            <span>删除</span>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AppTable>
        </section>
      </div>

      <AppModal
        visible={createOpen}
        title="新建系统用户"
        onCancel={() => setCreateOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setCreateOpen(false)}>
              取消
            </button>
            <button type="button" className="btn btn-primary" onClick={handleCreateUser}>
              <Plus size={13} />
              <span>创建</span>
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="form-field m-0">
            <span>用户名 *</span>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="middleware_sre"
            />
          </label>
          <label className="form-field m-0">
            <span>姓名 *</span>
            <input
              type="text"
              value={newNickname}
              onChange={(e) => setNewNickname(e.target.value)}
              placeholder="周航"
            />
          </label>
          <label className="form-field m-0">
            <span>所属部门</span>
            <select value={newDept} onChange={(e) => setNewDept(e.target.value)}>
              {DEPT_TREE.filter((d) => d.id !== 'all').map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field m-0">
            <span>角色</span>
            <select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
              <option value="部门业务主管">部门业务主管</option>
              <option value="租户运营管理员">租户运营管理员</option>
              <option value="只读合规审计员">只读合规审计员</option>
            </select>
          </label>
          <label className="form-field sm:col-span-2 m-0">
            <span>初始密码 (Write-Only) *</span>
            <PasswordInput
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
              placeholder={`至少 ${publicSettings.passwordMinLength} 位`}
            />
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={resetTarget !== null && !verifyResetOpen}
        size="sm"
        title={resetTarget ? `重置密码 · @${resetTarget.username}` : ''}
        onCancel={() => setResetTarget(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setResetTarget(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (resetPwd.length < publicSettings.passwordMinLength) {
                  onToast('密码长度不足', `至少 ${publicSettings.passwordMinLength} 位`);
                  return;
                }
                setVerifyResetOpen(true);
              }}
            >
              <ShieldCheck size={13} />
              <span>下一步：二次核身</span>
            </button>
          </>
        }
      >
        <label className="form-field m-0">
          <span>新初始密码 *</span>
          <PasswordInput
            value={resetPwd}
            onChange={setResetPwd}
            autoComplete="new-password"
            placeholder={`至少 ${publicSettings.passwordMinLength} 位`}
          />
        </label>
      </AppModal>

      <SecondaryVerifyModal
        visible={verifyResetOpen}
        actionTitle={`重置账号 @${resetTarget?.username || ''} 密码`}
        onCancel={() => setVerifyResetOpen(false)}
        onVerified={() => {
          const targetName = resetTarget?.username || '';
          setVerifyResetOpen(false);
          setResetTarget(null);
          setResetPwd('');
          onToast('密码已安全重置', `@${targetName}`);
        }}
      />

      <AppModal
        visible={editTarget !== null}
        title={editTarget ? `编辑用户 · @${editTarget.username}` : ''}
        onCancel={() => setEditTarget(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setEditTarget(null)}>
              取消
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSaveEdit}>
              保存修改
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="form-field m-0">
            <span>姓名 *</span>
            <input
              type="text"
              value={editNickname}
              onChange={(e) => setEditNickname(e.target.value)}
            />
          </label>
          <label className="form-field m-0">
            <span>所属部门</span>
            <select value={editDept} onChange={(e) => setEditDept(e.target.value)}>
              {DEPT_TREE.filter((d) => d.id !== 'all').map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field m-0">
            <span>主角色</span>
            <select
              value={editRole}
              disabled={editTarget?.username === 'admin'}
              onChange={(e) => setEditRole(e.target.value)}
            >
              <option value="平台超级管理员">平台超级管理员</option>
              <option value="部门业务主管">部门业务主管</option>
              <option value="租户运营管理员">租户运营管理员</option>
              <option value="只读合规审计员">只读合规审计员</option>
            </select>
          </label>
          <label className="form-field m-0">
            <span>手机号</span>
            <input
              type="text"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
            />
          </label>
          <label className="form-field sm:col-span-2 m-0">
            <span>电子邮箱</span>
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
            />
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={deleteTarget !== null}
        size="sm"
        title="确认删除用户"
        onCancel={() => setDeleteTarget(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setDeleteTarget(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                if (!deleteTarget) return;
                setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
                setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
                onToast('已删除用户', `@${deleteTarget.username} (${deleteTarget.nickname})`);
                setDeleteTarget(null);
              }}
            >
              确认删除
            </button>
          </>
        }
      >
        <p className="m-0 text-[14px] text-[var(--text-secondary)]">
          确认删除系统账号 <strong>{deleteTarget?.nickname}</strong>（@{deleteTarget?.username}）吗？删除后该账号的在线会话与角色绑定将立即失效。
        </p>
      </AppModal>
    </PageContainer>
  );
};

export default UserListPage;
