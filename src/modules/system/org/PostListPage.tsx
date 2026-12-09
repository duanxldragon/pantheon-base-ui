import React, { useMemo, useState } from 'react';
import { Download, Plus, Trash2, Upload } from 'lucide-react';
import {
  AppModal,
  AppTable,
  GovernanceSummaryBar,
  PageContainer,
  SearchToolbar,
  TableBatchActionBar,
} from '../../../components';

interface PostRecord {
  id: string;
  code: string;
  name: string;
  deptName: string;
  sort: number;
  holders: number;
  status: 'enabled' | 'disabled';
}

const INITIAL_POSTS: PostRecord[] = [
  { id: 'p-1', code: 'POST_SRE_LEAD', name: 'SRE 值班指挥长', deptName: '平台架构与 SRE 部', sort: 1, holders: 4, status: 'enabled' },
  { id: 'p-2', code: 'POST_RELEASE_ENG', name: '业务域发布工程师', deptName: '订单核心交付组', sort: 2, holders: 18, status: 'enabled' },
  { id: 'p-3', code: 'POST_DBA_ARCH', name: '数据与中间件 SRE', deptName: '支付结算运维组', sort: 3, holders: 6, status: 'enabled' },
  { id: 'p-4', code: 'POST_SEC_AUDITOR', name: '安全内控审计师', deptName: '内控与安全合规部', sort: 4, holders: 3, status: 'enabled' },
];

export interface PostListPageProps {
  onToast: (title: string, desc: string) => void;
}

export const PostListPage: React.FC<PostListPageProps> = ({ onToast }) => {
  const [posts, setPosts] = useState<PostRecord[]>(INITIAL_POSTS);
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [deptName, setDeptName] = useState('平台架构与 SRE 部');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.deptName.toLowerCase().includes(q),
    );
  }, [posts, query]);

  return (
    <PageContainer
      title="岗位管理 (/system/post)"
      description="对齐 pantheon-base 独立 PostModule (/system/post)：管理岗位编码、所属部门、在岗人数、CSV 导入导出与批量删除。"
      actions={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('岗位 CSV 已校验', '支持批量导入岗位')}
          >
            <Upload size={13} />
            <span>导入 CSV</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onToast('已导出岗位字典', `共 ${posts.length} 个岗位 (CSV)`)}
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
            <span>新增岗位</span>
          </button>
        </>
      }
    >
      <GovernanceSummaryBar
        metrics={[
          { label: '岗位总数', value: posts.length },
          {
            label: '启用岗位',
            value: posts.filter((p) => p.status === 'enabled').length,
            tone: 'ok',
          },
          {
            label: '绑定在岗成员',
            value: posts.reduce((a, p) => a + p.holders, 0),
          },
          { label: '空置岗位', value: posts.filter((p) => p.holders === 0).length },
        ]}
      />

      <section className="panel">
        <SearchToolbar
          value={query}
          onChange={setQuery}
          placeholder="搜索岗位编码、岗位名称或部门…"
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
                setPosts((prev) => prev.filter((p) => !rm.has(p.id)));
                setSelectedIds([]);
                onToast('已批量删除岗位', `移除 ${rm.size} 项`);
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
                  aria-label="全选岗位"
                  checked={
                    filtered.length > 0 &&
                    filtered.every((p) => selectedIds.includes(p.id))
                  }
                  onChange={(e) =>
                    setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])
                  }
                />
              </th>
              <th>排序</th>
              <th>岗位编码</th>
              <th>岗位名称</th>
              <th>归属部门</th>
              <th>在岗人数</th>
              <th>状态</th>
              <th className="text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(p.id)}
                    onChange={() =>
                      setSelectedIds((prev) =>
                        prev.includes(p.id)
                          ? prev.filter((x) => x !== p.id)
                          : [...prev, p.id],
                      )
                    }
                    aria-label={`勾选 ${p.code}`}
                  />
                </td>
                <td className="tabular">{p.sort}</td>
                <td className="mono font-semibold">{p.code}</td>
                <td className="font-medium text-[var(--text-primary)]">{p.name}</td>
                <td>{p.deptName}</td>
                <td className="tabular">{p.holders} 人</td>
                <td>
                  <span
                    className={`status-chip ${
                      p.status === 'enabled' ? 'ok' : 'idle'
                    }`}
                  >
                    {p.status === 'enabled' ? '启用' : '停用'}
                  </span>
                </td>
                <td className="text-right">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setPosts((prev) =>
                        prev.map((item) =>
                          item.id === p.id
                            ? {
                                ...item,
                                status:
                                  item.status === 'enabled' ? 'disabled' : 'enabled',
                              }
                            : item,
                        ),
                      );
                      onToast('岗位状态已切换', p.name);
                    }}
                  >
                    {p.status === 'enabled' ? '停用' : '启用'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </AppTable>
      </section>

      <AppModal
        visible={createOpen}
        size="sm"
        title="新增岗位"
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
                if (!code.trim() || !name.trim()) return;
                setPosts((prev) => [
                  ...prev,
                  {
                    id: `p-${Date.now()}`,
                    code: code.trim(),
                    name: name.trim(),
                    deptName,
                    sort: prev.length + 1,
                    holders: 0,
                    status: 'enabled',
                  },
                ]);
                setCode('');
                setName('');
                setCreateOpen(false);
                onToast('岗位已新增', name.trim());
              }}
            >
              创建
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <label className="form-field m-0">
            <span>岗位编码 *</span>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="POST_EDGE_OPS"
              className="mono"
            />
          </label>
          <label className="form-field m-0">
            <span>岗位名称 *</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="边缘节点运维工程师"
            />
          </label>
          <label className="form-field m-0">
            <span>归属部门</span>
            <select value={deptName} onChange={(e) => setDeptName(e.target.value)}>
              <option value="平台架构与 SRE 部">平台架构与 SRE 部</option>
              <option value="订单核心交付组">订单核心交付组</option>
              <option value="支付结算运维组">支付结算运维组</option>
              <option value="边缘创新实验室">边缘创新实验室</option>
            </select>
          </label>
        </div>
      </AppModal>
    </PageContainer>
  );
};

export default PostListPage;
