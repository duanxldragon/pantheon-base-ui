import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import {
  AppTable,
  DateTimeMeta,
  GovernanceSummaryBar,
  PageContainer,
  SensitiveText,
} from '../../../../components';
import { INITIAL_SYS_USERS, type SysUserRecord } from './UserListPage';

export interface UserDetailPageProps {
  user: SysUserRecord | null;
  onBack: () => void;
  onToast: (title: string, desc: string) => void;
}

export const UserDetailPage: React.FC<UserDetailPageProps> = ({
  user,
  onBack,
  onToast,
}) => {
  const detail = user ?? INITIAL_SYS_USERS[0];

  return (
    <PageContainer
      title={`用户详情 · ${detail.nickname} (/system/user/${detail.id})`}
      description="对齐 pantheon-base system/user/UserDetail 二级路由页：聚合用户身份、组织岗位、角色权限与活跃登录记录。"
      actions={
        <>
          <button type="button" className="btn" onClick={onBack}>
            <ArrowLeft size={13} />
            <span>返回用户管理</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              onToast('权限快照已刷新', `@${detail.username} 的角色与数据域缓存已重算`)
            }
          >
            <ShieldCheck size={13} />
            <span>刷新权限快照</span>
          </button>
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '用户 ID', value: `#${detail.id}` },
          {
            label: '账号状态',
            value: detail.status === 'enabled' ? '启用中' : '已停用',
            tone: detail.status === 'enabled' ? 'ok' : 'warn',
          },
          {
            label: 'TOTP MFA',
            value: detail.mfaEnabled ? '已绑定' : '未绑定',
            tone: detail.mfaEnabled ? 'ok' : 'warn',
          },
          { label: '绑定角色数', value: detail.roles.length },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mb-3.5">
        <section className="panel p-4">
          <div className="panel-heading">
            <span>身份与组织归属</span>
          </div>
          <dl className="kv-dl m-0">
            <dt>用户名</dt>
            <dd className="mono">@{detail.username}</dd>
            <dt>姓名</dt>
            <dd>{detail.nickname}</dd>
            <dt>所属部门</dt>
            <dd>{detail.deptName}</dd>
            <dt>任职岗位</dt>
            <dd>{detail.posts.join('、')}</dd>
            <dt>联系电话</dt>
            <dd>
              <SensitiveText value={detail.phone} kind="phone" writeOnly={false} />
            </dd>
            <dt>电子邮箱</dt>
            <dd>
              <SensitiveText value={detail.email} kind="email" writeOnly={false} />
            </dd>
          </dl>
        </section>

        <section className="panel p-4">
          <div className="panel-heading">
            <span>RBAC 角色与最近认证</span>
          </div>
          <dl className="kv-dl m-0">
            <dt>绑定角色</dt>
            <dd>{detail.roles.join('、')}</dd>
            <dt>最近登录时间</dt>
            <dd className="mono">{detail.lastLoginAt}</dd>
            <dt>最近登录 IP</dt>
            <dd className="mono">{detail.lastLoginIp}</dd>
            <dt>数据域策略</dt>
            <dd>{detail.username === 'admin' ? 'ALL (全平台)' : 'BIZSCOPE / DEPT_TREE'}</dd>
          </dl>
        </section>
      </div>

      <section className="panel">
        <div className="card-head">
          <div className="card-head-title">
            <strong>最近操作审计摘要</strong>
          </div>
        </div>
        <AppTable>
          <thead>
            <tr>
              <th>动作</th>
              <th>接口路径</th>
              <th>来源 IP</th>
              <th>状态</th>
              <th>时间</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>登录认证与拉取菜单契约</td>
              <td className="mono">POST /api/v1/auth/login</td>
              <td className="mono">{detail.lastLoginIp}</td>
              <td>
                <span className="status-chip ok">HTTP 200</span>
              </td>
              <td>
                <DateTimeMeta value={detail.lastLoginAt} />
              </td>
            </tr>
            <tr>
              <td>查询当前授权菜单树</td>
              <td className="mono">GET /api/v1/system/menu/user-menus</td>
              <td className="mono">{detail.lastLoginIp}</td>
              <td>
                <span className="status-chip ok">HTTP 200</span>
              </td>
              <td>
                <DateTimeMeta value={detail.lastLoginAt} />
              </td>
            </tr>
          </tbody>
        </AppTable>
      </section>
    </PageContainer>
  );
};

export default UserDetailPage;
