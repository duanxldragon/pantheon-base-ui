import React, { useMemo, useState } from 'react';
import {
  Building2,
  Download,
  Eye,
  KeyRound,
  Plus,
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
  { id: 'sre', name: '平台架构与 SRE 部' },
  { id: 'order', name: '订单核心交付组' },
  { id: 'pay', name: '支付结算运维组' },
  { id: 'audit', name: '内控与安全合规部' },
];

export const INITIAL_SYS_USERS: SysUserRecord[] = [
  {
    id: 1,
    username: 'admin',
    nickname: 'Administrator',
    deptId: 'sre',
    deptName: '平台架构与 SRE 部',
    posts: ['SRE 值班指挥长'],
    roles: ['平台超级管理员'],
    email: 'ops-admin@pantheon.internal',
    phone: '13800138000',
    mfaEnabled: true,
    status: 'enabled',
    lastLoginAt: '2026-12-09 09:02:14',
    lastLoginIp: '10.24.1.18',
  },
  {
    id: 102,
    username: 'order_ops',
    nickname: '王晨',
    deptId: 'order',
    deptName: '订单核心交付组',
    posts: ['业务域发布工程师'],
    roles: ['业务域发布工程师'],
    email: 'wangchen@pantheon.internal',
    phone: '13900196201',
    mfaEnabled: true,
    status: 'enabled',
    lastLoginAt: '2026-12-09 09:35:08',
    lastLoginIp: '10.24.6.45',
  },
  {
    id: 108,
    username: 'k8s_oncall',
    nickname: '陈拓',
    deptId: 'sre',
    deptName: '平台架构与 SRE 部',
    posts: ['SRE 值班指挥长'],
    roles: ['容器平台 SRE'],
    email: 'chentuo@pantheon.internal',
    phone: '13600167845',
    mfaEnabled: true,
    status: 'enabled',
    lastLoginAt: '2026-12-09 08:12:51',
    lastLoginIp: '172.18.92.14',
  },
  {
    id: 115,
    username: 'payment_sre',
    nickname: '林峰',
    deptId: 'pay',
    deptName: '支付结算运维组',
    posts: ['数据与中间件 SRE'],
    roles: ['业务域发布工程师', '容器平台 SRE'],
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
    roles: ['只读合规审计角色'],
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
  const [newDept, setNewDept] = useState('order');
  const [newRole, setNewRole] = useState('业务域发布工程师');
  const [newPassword, setNewPassword] = useState('');

  const [resetTarget, setResetTarget] = useState<SysUserRecord | null>(null);
  const [resetPwd, setResetPwd] = useState('');
  const [verifyResetOpen, setVerifyResetOpen] = useState(false);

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
      title="用户管理 (/system/user)"
      description="对齐 pantheon-base UserList：组织树过滤、CSV 导入导出、批量启停删除、二次核身重置密码及二级用户详情页钻取。"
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
      <GovernanceSummaryBar
        metrics={[
          { label: '注册用户总数', value: users.length },
          {
            label: 'MFA 覆盖率',
            value: `${Math.round(
              (users.filter((u) => u.mfaEnabled).length / users.length) * 100,
            )}%`,
            tone: users.some((u) => !u.mfaEnabled) ? 'warn' : 'ok',
          },
          { label: '关联部门', value: 4 },
          { label: '密码基线', value: `${publicSettings.passwordMinLength} 位` },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[224px_minmax(0,1fr)] gap-3.5 items-start">
        <aside className="panel p-2.5">
          <div className="flex items-center gap-2 px-2 py-1.5 mb-1 border-b border-[var(--border-subtle)]">
            <Building2 size={14} className="text-[var(--primary)]" />
            <strong className="text-[12.5px]">组织部门</strong>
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
                  className={`shell-menu-item justify-between text-[12.5px] ${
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
                <th className="text-right">操作</th>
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
                          className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] font-medium"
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
                  <td>
                    <DateTimeMeta value={u.lastLoginAt} />
                  </td>
                  <td className="text-right">
                    <div className="inline-flex items-center gap-1">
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
                        onClick={() => {
                          setResetTarget(u);
                          setResetPwd('');
                        }}
                      >
                        <KeyRound size={12} />
                        <span>改密</span>
                      </button>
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
              <option value="业务域发布工程师">业务域发布工程师</option>
              <option value="容器平台 SRE">容器平台 SRE</option>
              <option value="只读合规审计角色">只读合规审计角色</option>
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
    </PageContainer>
  );
};

export default UserListPage;
