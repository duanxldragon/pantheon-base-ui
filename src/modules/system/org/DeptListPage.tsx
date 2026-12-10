import React, { useState } from 'react';
import { Building2, Download, Edit3, Network, Plus, Trash2, Upload } from 'lucide-react';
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
  { id: 'D-100', name: '集团数字化与企业技术总部', level: 0, leader: 'Administrator', members: 44, posts: 4, status: '正常' },
  { id: 'D-110', name: '平台技术与架构中心', level: 1, leader: '陈拓 (chentuo)', members: 14, posts: 2, status: '正常' },
  { id: 'D-120', name: '产品与数字化运营部', level: 1, leader: '陈明 (chenming)', members: 12, posts: 2, status: '正常' },
  { id: 'D-130', name: '企业客户交付部', level: 1, leader: '林峰 (linfeng)', members: 10, posts: 2, status: '正常' },
  { id: 'D-140', name: '内控与安全合规部', level: 1, leader: '赵敏 (sec_auditor)', members: 8, posts: 1, status: '正常' },
  { id: 'D-150', name: '数字化创新实验室', level: 1, leader: '许航 (xuhang)', members: 3, posts: 0, status: '待补岗位' },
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
  const [editDept, setEditDept] = useState<DeptNodeRow | null>(null);
  const [deleteDept, setDeleteDept] = useState<DeptNodeRow | null>(null);

  const rootDept = depts[0];
  const childDepts = depts.slice(1);

  return (
    <PageContainer
      title="部门管理"
      description="维护企业组织层级树、部门负责人及组织架构图视图。"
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
      <section className="panel">
        <div className="tab-bar px-4 pt-2">
          <button
            type="button"
            className={tab === 'tree' ? 'active' : ''}
            onClick={() => setTab('tree')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Building2 size={13} />
              部门层级树 ({depts.length})
            </span>
          </button>
          <button
            type="button"
            className={tab === 'orgChart' ? 'active' : ''}
            onClick={() => setTab('orgChart')}
          >
            <span className="inline-flex items-center gap-1.5">
              <Network size={13} />
              组织架构图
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
                <th className="whitespace-nowrap">操作</th>
              </tr>
            </thead>
            <tbody>
              {depts.map((d) => (
                <tr key={d.id}>
                  <td style={{ paddingLeft: d.level === 1 ? '32px' : d.level >= 2 ? '56px' : undefined }}>
                    <strong className="text-[var(--text-primary)]">
                      {d.level >= 1 ? '├─ ' : ''}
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
                  <td className="whitespace-nowrap">
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setCreateOpen(true)}
                      >
                        <Plus size={12} />
                        <span>新增下级</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setEditDept({ ...d })}
                      >
                        <Edit3 size={12} />
                        <span>编辑</span>
                      </button>
                      {d.level > 0 && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm text-[var(--danger)]"
                          onClick={() => setDeleteDept(d)}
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
        ) : (
          <div className="p-6 flex flex-col items-center gap-5 bg-[var(--surface-subtle)]">
            <div className="panel px-5 py-3 border-2 border-[var(--primary)] text-center">
              <strong className="block text-[14px] text-[var(--text-primary)]">
                {rootDept.name}
              </strong>
              <small className="text-[12px] text-[var(--text-muted)]">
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
                  <small className="block text-[12px] text-[var(--text-muted)] mt-1">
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
              placeholder="企业应用架构组"
            />
          </label>
          <label className="form-field m-0">
            <span>部门负责人</span>
            <input
              type="text"
              value={newLeader}
              onChange={(e) => setNewLeader(e.target.value)}
              placeholder="林峰 (linfeng)"
            />
          </label>
        </div>
      </AppModal>

      <AppModal
        visible={editDept !== null}
        size="sm"
        title={editDept ? `编辑部门 · ${editDept.name}` : ''}
        onCancel={() => setEditDept(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setEditDept(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!editDept || !editDept.name.trim()) return;
                setDepts((prev) =>
                  prev.map((d) => (d.id === editDept.id ? editDept : d)),
                );
                onToast('部门信息已更新', editDept.name);
                setEditDept(null);
              }}
            >
              保存修改
            </button>
          </>
        }
      >
        {editDept && (
          <div className="flex flex-col gap-3">
            <label className="form-field m-0">
              <span>部门名称 *</span>
              <input
                type="text"
                value={editDept.name}
                onChange={(e) => setEditDept({ ...editDept, name: e.target.value })}
              />
            </label>
            <label className="form-field m-0">
              <span>部门负责人</span>
              <input
                type="text"
                value={editDept.leader}
                onChange={(e) => setEditDept({ ...editDept, leader: e.target.value })}
              />
            </label>
            <label className="form-field m-0">
              <span>治理状态</span>
              <select
                value={editDept.status}
                onChange={(e) =>
                  setEditDept({
                    ...editDept,
                    status: e.target.value as '正常' | '待补岗位',
                  })
                }
              >
                <option value="正常">正常</option>
                <option value="待补岗位">待补岗位</option>
              </select>
            </label>
          </div>
        )}
      </AppModal>

      <AppModal
        visible={deleteDept !== null}
        size="sm"
        title="确认删除部门"
        onCancel={() => setDeleteDept(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setDeleteDept(null)}>
              取消
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                if (!deleteDept) return;
                setDepts((prev) => prev.filter((d) => d.id !== deleteDept.id));
                onToast('已删除部门', `${deleteDept.name} (${deleteDept.id})`);
                setDeleteDept(null);
              }}
            >
              确认删除
            </button>
          </>
        }
      >
        <p className="m-0 text-[14px] text-[var(--text-secondary)]">
          确认删除部门 <strong>{deleteDept?.name}</strong>（{deleteDept?.id}）吗？
        </p>
      </AppModal>
    </PageContainer>
  );
};

export default DeptListPage;
