import React, { useState } from 'react';
import { Building2, Download, Network, Plus, Upload } from 'lucide-react';
import {
  AppModal,
  AppTable,
  GovernanceSummaryBar,
  PageContainer,
} from '../../../components';

interface DeptNodeRow {
  id: string;
  name: string;
  level: number;
  leader: string;
  members: number;
  posts: number;
  status: '正常' | '待补岗位';
}

const INITIAL_DEPTS: DeptNodeRow[] = [
  { id: 'D-100', name: 'Pantheon 技术与基础架构中心', level: 0, leader: 'Administrator', members: 44, posts: 4, status: '正常' },
  { id: 'D-110', name: '平台架构与 SRE 部', level: 1, leader: '陈拓 (k8s_oncall)', members: 14, posts: 2, status: '正常' },
  { id: 'D-120', name: '订单核心交付组', level: 1, leader: '王晨 (order_ops)', members: 12, posts: 2, status: '正常' },
  { id: 'D-130', name: '支付结算运维组', level: 1, leader: '林峰 (payment_sre)', members: 10, posts: 2, status: '正常' },
  { id: 'D-140', name: '内控与安全合规部', level: 1, leader: '赵敏 (sec_auditor)', members: 8, posts: 1, status: '正常' },
  { id: 'D-150', name: '边缘创新实验室', level: 1, leader: '许航 (iot_dev)', members: 3, posts: 0, status: '待补岗位' },
];

export interface DeptListPageProps {
  onToast: (title: string, desc: string) => void;
}

export const DeptListPage: React.FC<DeptListPageProps> = ({ onToast }) => {
  const [tab, setTab] = useState<'tree' | 'orgChart'>('tree');
  const [depts, setDepts] = useState<DeptNodeRow[]>(INITIAL_DEPTS);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLeader, setNewLeader] = useState('');

  const rootDept = depts[0];
  const childDepts = depts.slice(1);

  return (
    <PageContainer
      title="部门管理 (/system/dept)"
      description="对齐 pantheon-base DeptList + DeptOrgTab：维护企业部门层级树、组织架构拓扑视图与部门治理待办。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('部门 CSV 已校验', '支持批量导入组织树')}
          >
            <Upload size={13} />
            <span>导入 CSV</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('已导出部门树', `共 ${depts.length} 个部门 (CSV)`)}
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
            <span>新增子部门</span>
          </button>
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '组织部门数', value: depts.length },
          { label: '在岗总人数', value: 47, tone: 'ok' },
          {
            label: '无岗位待办部门',
            value: depts.filter((d) => d.posts === 0).length,
            tone: depts.some((d) => d.posts === 0) ? 'warn' : 'ok',
          },
          { label: '缺负责人部门', value: 0, tone: 'ok' },
        ]}
      />

      <section className="panel">
        <div className="tab-bar px-4 pt-2">
          <button
            type="button"
            className={tab === 'tree' ? 'active' : ''}
            onClick={() => setTab('tree')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Building2 size={13} />
              部门层级树 (DeptList)
            </span>
          </button>
          <button
            type="button"
            className={tab === 'orgChart' ? 'active' : ''}
            onClick={() => setTab('orgChart')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Network size={13} />
              组织架构图 (DeptOrgTab)
            </span>
          </button>
        </div>

        {tab === 'tree' ? (
          <AppTable>
            <thead>
              <tr>
                <th>部门名称</th>
                <th>编码</th>
                <th>部门负责人</th>
                <th>成员数</th>
                <th>关联岗位</th>
                <th>治理状态</th>
              </tr>
            </thead>
            <tbody>
              {depts.map((d) => (
                <tr key={d.id}>
                  <td style={{ paddingLeft: d.level === 1 ? '32px' : undefined }}>
                    <strong className="text-[var(--text-primary)]">
                      {d.level === 1 ? '├─ ' : ''}
                      {d.name}
                    </strong>
                  </td>
                  <td className="mono">{d.id}</td>
                  <td>{d.leader}</td>
                  <td className="tabular">{d.members} 人</td>
                  <td className="tabular">{d.posts} 个</td>
                  <td>
                    <span
                      className={`status-chip ${
                        d.status === '正常' ? 'ok' : 'warn'
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </AppTable>
        ) : (
          <div className="p-6 flex flex-col items-center gap-5 bg-[var(--surface-subtle)]">
            <div className="panel px-5 py-3 border-2 border-[var(--primary)] text-center">
              <strong className="block text-[14px] text-[var(--text-primary)]">
                {rootDept.name}
              </strong>
              <small className="text-[11.5px] text-[var(--text-muted)]">
                负责人：{rootDept.leader} · {rootDept.members} 人
              </small>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 w-full">
              {childDepts.map((cd) => (
                <div key={cd.id} className="panel p-3 text-left">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="mono text-[11px] text-[var(--text-muted)]">
                      {cd.id}
                    </span>
                    <span
                      className={`status-chip ${
                        cd.status === '正常' ? 'ok' : 'warn'
                      }`}
                    >
                      {cd.status}
                    </span>
                  </div>
                  <strong className="block text-[13px] text-[var(--text-primary)]">
                    {cd.name}
                  </strong>
                  <small className="block text-[11.5px] text-[var(--text-muted)] mt-1">
                    {cd.leader} · {cd.members} 人
                  </small>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <AppModal
        visible={createOpen}
        size="sm"
        title="新增子部门"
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
                if (!newName.trim()) return;
                setDepts((prev) => [
                  ...prev,
                  {
                    id: `D-${100 + prev.length * 10}`,
                    name: newName.trim(),
                    level: 1,
                    leader: newLeader.trim() || 'Administrator',
                    members: 1,
                    posts: 1,
                    status: '正常',
                  },
                ]);
                setNewName('');
                setNewLeader('');
                setCreateOpen(false);
                onToast('子部门已创建', newName.trim());
              }}
            >
              创建
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>部门名称 *</span>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="云原生数据库组"
            />
          </label>
          <label className="form-field m-0">
            <span>部门负责人</span>
            <input
              type="text"
              value={newLeader}
              onChange={(e) => setNewLeader(e.target.value)}
              placeholder="林峰 (payment_sre)"
            />
          </label>
        </div>
      </AppModal>
    </PageContainer>
  );
};

export default DeptListPage;
