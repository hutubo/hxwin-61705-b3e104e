import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import "./styles.css";

const project = {
  "id": "hxwin-61705",
  "port": 61705,
  "framework": "react",
  "title": "船舶航海值班日志",
  "subtitle": "航次值班、船位航速、海况气象与特殊事件记录。",
  "stack": "React + Vite + TypeScript",
  "accent": "#2f608c",
  "filters": [
    "全部",
    "避碰",
    "锚泊",
    "改向",
    "引航"
  ],
  "metrics": [
    [
      "今日日志",
      "16条"
    ],
    [
      "特殊事件",
      "4次"
    ],
    [
      "平均航速",
      "12.8kn"
    ],
    [
      "待交接备注",
      "3条"
    ]
  ],
  "fields": [
    "时间",
    "船位",
    "航向",
    "航速",
    "海况",
    "事件"
  ],
  "records": [
    [
      "08:00 UTC",
      "31°12.4N 122°44.1E",
      "086°",
      "13.2kn",
      "3级浪",
      "正常航行"
    ],
    [
      "10:20 UTC",
      "31°18.0N 123°05.6E",
      "092°",
      "11.6kn",
      "能见度下降",
      "避碰"
    ],
    [
      "12:00 UTC",
      "31°25.9N 123°40.8E",
      "101°",
      "12.4kn",
      "轻浪",
      "交接班"
    ]
  ],
  "details": [
    [
      "时间切换",
      "支持UTC和当地时间显示，避免跨时区航次记录混乱。"
    ],
    [
      "事件标记",
      "避碰、改向、锚泊、引航员登离船可快速标记。"
    ],
    [
      "值班交接",
      "主机状态、航行风险和未完成事项集中在交接备注。"
    ]
  ],
  "chart": [
    52,
    58,
    47,
    64,
    60
  ],
  "form": [
    "船位",
    "航向",
    "航速",
    "交接备注"
  ]
} as const;

const DRAFT_KEY = "ship-log-draft";

export default function App() {
  const [filter, setFilter] = useState<string>(project.filters[0]);
  const [selected, setSelected] = useState(0);
  const [formData, setFormData] = useState({
    船位: "",
    航向: "",
    航速: "",
    交接备注: "",
    补充备注: ""
  });
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const skipAutoSave = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) {
      try {
        const { data, savedAt } = JSON.parse(saved);
        skipAutoSave.current = true;
        setFormData(data);
        setLastSavedTime(savedAt);
      } catch (_e) {
        // 忽略解析错误
      }
    }
  }, []);

  useEffect(() => {
    if (skipAutoSave.current) {
      skipAutoSave.current = false;
      return;
    }
    const hasContent = Object.values(formData).some((v) => v.trim() !== "");
    if (hasContent) {
      const savedAt = new Date().toLocaleString("zh-CN");
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ data: formData, savedAt })
      );
      setLastSavedTime(savedAt);
    }
  }, [formData]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    localStorage.removeItem(DRAFT_KEY);
    setFormData({
      船位: "",
      航向: "",
      航速: "",
      交接备注: "",
      补充备注: ""
    });
    setLastSavedTime(null);
  };

  const visibleRecords = useMemo(() => {
    if (filter === project.filters[0]) return project.records;
    return project.records.filter((row) => row.join(" ").includes(filter));
  }, [filter]);
  const rows = visibleRecords.length ? visibleRecords : project.records;

  return (
    <main className="app-shell" style={{ "--accent": project.accent } as CSSProperties}>
      <header className="topbar">
        <div>
          <p className="eyebrow">{project.stack}</p>
          <h1>{project.title}</h1>
          <p className="subtitle">{project.subtitle}</p>
        </div>
        <div className="port-card">
          <span>本地开发端口</span>
          <strong>{project.port}</strong>
          <span>{project.id}</span>
        </div>
      </header>

      <section className="workspace">
        <div>
          <div className="metric-grid">
            {project.metrics.map(([label, value]) => (
              <article className="metric" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </article>
            ))}
          </div>

          <section className="panel">
            <h2>专业记录列表</h2>
            <div className="filters">
              {project.filters.map((item) => (
                <button className={"chip " + (filter === item ? "active" : "")} key={item} onClick={() => setFilter(item)}>
                  {item}
                </button>
              ))}
            </div>
            <table className="data-table">
              <thead>
                <tr>{project.fields.map((field) => <th key={field}>{field}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr className={selected === index ? "selected" : ""} key={row.join("-")} onClick={() => setSelected(index)}>
                    {row.map((cell) => <td key={cell}>{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="panel">
            <h2>指标趋势</h2>
            <div className="chart" aria-label="指标趋势图">
              {project.chart.map((value, index) => (
                <div className="bar" style={{ height: value + "%" }} key={index}>
                  <span>{value}</span>
                </div>
              ))}
            </div>
            <p className="mini-note">图表使用前端mock数据展示关键指标变化，适合作为后续接口联调的UI骨架。</p>
          </section>
        </div>

        <aside>
          <section className="panel">
            <h2>详情工作区</h2>
            <div className="detail-list">
              {project.details.map(([title, text]) => (
                <div className="detail-item" key={title}>
                  <strong>{title}</strong>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>快速录入</h2>
              {lastSavedTime && <span className="draft-status">草稿已保存 · {lastSavedTime}</span>}
            </div>
            <div className="form-grid">
              {project.form.map((field) => (
                <label key={field}>{field}<input
                  placeholder={"填写" + field}
                  value={formData[field as keyof typeof formData]}
                  onChange={(e) => handleInputChange(field, e.target.value)}
                /></label>
              ))}
              <textarea
                placeholder="补充专业备注"
                value={formData.补充备注}
                onChange={(e) => handleInputChange("补充备注", e.target.value)}
              />
            </div>
            <div className="actions">
              <button className="primary" onClick={handleSubmit}>保存记录</button>
              <button className="secondary">导出JSON</button>
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}
