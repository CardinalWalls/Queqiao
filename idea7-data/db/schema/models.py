"""
《1001 个晚安》三库数据模型 — Pydantic 权威定义（v1）

用途：
  1. 本地校验引擎：跑校验脚本，检查 idea7-data/db/** 与 pages-content.json 的
     字段完整性 + 引用完整性 + 映射一致性（JSON Schema 表达不强的跨字段逻辑在这层做）。
  2. 导出 canonical JSON Schema：model_json_schema() 生成 db/schema/*.schema.json，
     作为跨环境合同（dsc-1 纯 JS 插件 / Eazo Zod 都消费它）。

分层约定：
  - 第 1 层（结构）：JSON Schema（required / enum / additionalProperties:false）
  - 第 2 层（引用/映射）：本文件 validator（跨文件存在性、destination 命中槽位、
    边 from/to 存在、value=null 必须带 note）

运行：_tools/venv/bin/python  idea7-data/db/schema/models.py
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

BASE = Path(__file__).resolve().parents[2]  # idea7-data/
DB = BASE / "db"

# ─────────────────────────────────────────────────────────────────────
# 枚举（与 DATA-STORE.md / 实际数据对齐；治理后收敛，见 CHECK 输出）
# ─────────────────────────────────────────────────────────────────────

Level = Literal["status", "plan", "event", "fact", "time", "candidate"]
State = Literal["confirmed", "candidate", "pending", "reference", "candidate-only"]
NodeKind = Literal["person", "event", "period", "plan", "topic", "challenge", "slot", "material", "interpretation", "sidewrite"]

ID_PATTERN = r"^[a-zA-Z][a-zA-Z0-9.\-\[\]:]*$"


# ─────────────────────────────────────────────────────────────────────
# 1 · Tabular Field
# ─────────────────────────────────────────────────────────────────────

class TabularField(BaseModel):
    model_config = {"extra": "forbid"}  # additionalProperties: false

    id: str = Field(pattern=ID_PATTERN, description="字段唯一 id，如 people.me.alias")
    value: str | int | float | bool | None
    source: str = Field(min_length=1, description="来源：blob:xxx 或 creator-stated（+日期）")
    destination: str = Field(min_length=1, description="去向：页面 Schema 槽位，如 we.people[0].alias")
    level: Level
    state: State
    note: str | None = None

    @field_validator("value")
    @classmethod
    def null_value_needs_note(cls, v, info):
        """跨字段规则 1：value 为 null（缺数据）必须带 note 说明为什么缺。"""
        if v is None and not info.data.get("note"):
            raise ValueError(f"{info.data.get('id', '?')}: value 为 null 时必须带 note 说明为什么缺")
        return v

    @field_validator("source")
    @classmethod
    def source_blob_must_be_wellformed(cls, v):
        """source 若是 blob 引用，格式必须规范（存在性检查在校验脚本层）。"""
        if v.startswith("blob:"):
            m = re.fullmatch(r"blob:[a-z0-9.\-]+", v)
            if not m:
                raise ValueError(f"source 格式不合法（blob 引用应为 blob:xxx）：{v}")
        return v


# ─────────────────────────────────────────────────────────────────────
# 2 · Graph Node / Edge
# ─────────────────────────────────────────────────────────────────────

class Node(BaseModel):
    model_config = {"extra": "forbid"}

    id: str = Field(pattern=ID_PATTERN)
    kind: NodeKind
    label: str = Field(min_length=1)


class Edge(BaseModel):
    model_config = {"extra": "forbid"}

    from_: str = Field(pattern=ID_PATTERN, alias="from", description="起始节点 id")
    to: str = Field(pattern=ID_PATTERN)
    relation: str = Field(min_length=1)
    source: str = Field(min_length=1)

    @model_validator(mode="after")
    def edge_refs_known_nodes(self, info):
        """跨文件规则 2：边的 from/to 必须存在于 nodes。实际存在性检查在
        校验脚本（需要先加载 nodes 全集），这里先做形状检查。"""
        return self


# ─────────────────────────────────────────────────────────────────────
# 3 · Page Slot（页面 Schema 槽位 — 映射一致性的关键）
# ─────────────────────────────────────────────────────────────────────

class PageSlot(BaseModel):
    model_config = {"extra": "forbid"}

    id: str = Field(pattern=ID_PATTERN, description="槽位 id，如 cover.premise / we.people[0].alias")
    page: Literal["cover", "we", "tonight", "timeline", "topics"]
    label: str = Field(min_length=1, description="这个槽位显示什么（人话）")
    required: bool = Field(default=False, description="页面渲染必需（缺则显示'缺'）")
    source_levels: list[Level] = Field(default_factory=list, description="允许的层级")
    meaning: str | None = Field(default=None, description="读者意义职责（哪个字段服务哪个读者意义）")
    note: str | None = Field(default=None, description="备注（如反重复约束）")


# ─────────────────────────────────────────────────────────────────────
# 4 · 文件容器
# ─────────────────────────────────────────────────────────────────────

class FieldsFile(BaseModel):
    model_config = {"extra": "forbid"}
    schema_: str = Field(alias="schema")
    note: str | None = None
    fields: list[TabularField]
    removed_invented: list[str] = Field(default_factory=list, alias="removed-invented")


class GraphFile(BaseModel):
    model_config = {"extra": "forbid"}
    schema_: str = Field(alias="schema")
    note: str | None = None
    nodes: list[Node]
    edges: list[Edge]


class ProjectionFile(BaseModel):
    """投影图：槽位节点 + projects_to 边（素材/主体 → 页面槽位）。"""

    model_config = {"extra": "forbid"}
    schema_: str = Field(alias="schema")
    note: str | None = None
    nodes: list[Node]
    edges: list[Edge]


class PageSlotsFile(BaseModel):
    model_config = {"extra": "forbid"}
    schema_: str = Field(alias="schema")
    note: str | None = None
    slots: list[PageSlot]
    destination_mappings: dict[str, str] = Field(default_factory=dict)


class ReaderQuestions(BaseModel):
    model_config = {"extra": "forbid"}
    entry: str = Field(min_length=1)
    stay: str = Field(min_length=1)
    feel: str = Field(min_length=1)
    next: str = Field(min_length=1)


class Hierarchy(BaseModel):
    model_config = {"extra": "forbid"}
    subject: str = Field(min_length=1)
    sub: str = Field(min_length=1)
    body: str = Field(min_length=1)
    meta: str = Field(min_length=1)


class PageDefinition(BaseModel):
    """整本书的一页定义（第一层：布局）。综合 PAGES-DESIGN/PAGES-SCHEMA/
    READER-GUIDE-OUTPUT/BOOK-DESIGN-PRINCIPLES/COVER-DESIGN/WE-DYNAMIC/PITCH。"""

    model_config = {"extra": "forbid"}
    id: str = Field(pattern=r"^[a-z]+$")
    role: str = Field(min_length=1)
    goal: str = Field(min_length=1)
    reader: ReaderQuestions
    hierarchy: Hierarchy
    slots: list[str] = Field(min_length=1)
    source_level: Literal["project", "interview"]
    design_doc: str = Field(min_length=1)
    state: str = Field(min_length=1)


class PageDefinitionsFile(BaseModel):
    model_config = {"extra": "forbid"}
    schema_: str = Field(alias="schema")
    note: str | None = None
    order: list[str] = Field(default_factory=list)
    pages: list[PageDefinition]


# ─────────────────────────────────────────────────────────────────────
# 5 · 导出 canonical JSON Schema + 校验主流程
# ─────────────────────────────────────────────────────────────────────

def export_schemas() -> None:
    """导出 canonical JSON Schema 到 db/schema/（第 1 层结构合同）。"""
    out = DB / "schema"
    out.mkdir(parents=True, exist_ok=True)
    (out / "field.schema.json").write_text(
        json.dumps(TabularField.model_json_schema(), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (out / "graph.schema.json").write_text(
        json.dumps(
            {"nodes": Node.model_json_schema(), "edges": Edge.model_json_schema()},
            ensure_ascii=False, indent=2,
        ) + "\n",
        encoding="utf-8",
    )
    (out / "page-slot.schema.json").write_text(
        json.dumps(PageSlot.model_json_schema(), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"✅ 已导出 canonical JSON Schema 到 {out}/")


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def check_references(fields: list[TabularField], nodes: list[Node], edges: list[Edge],
                     slots: list[PageSlot], mappings: dict[str, str] | None = None,
                     projection: ProjectionFile | None = None,
                     page_defs: PageDefinitionsFile | None = None) -> list[str]:
    """第 2 层：引用完整性 + 映射一致性（JSON Schema 表达不强的部分）。"""
    problems: list[str] = []
    mappings = mappings or {}

    node_ids = {n.id for n in nodes}
    blob_dir = DB / "blob"
    blob_files = {p.name for p in blob_dir.iterdir()} if blob_dir.is_dir() else set()

    # 2.1 source → blob 存在
    for f in fields:
        if f.source.startswith("blob:"):
            name = f.source.removeprefix("blob:")
            if not any(name in b for b in blob_files):
                problems.append(f"tabular.{f.id}: source 引用 blob 不存在：{f.source}")

    # 2.2 边 from/to 存在
    for e in edges:
        if e.from_ not in node_ids:
            problems.append(f"graph.edge {e.from_}->{e.to}: from 节点不存在")
        if e.to not in node_ids:
            problems.append(f"graph.edge {e.from_}->{e.to}: to 节点不存在")

    # 2.3 投影图一致性：projects_to 边 from=主体节点、to=槽位节点；槽位必须都来自 page-slots
    if projection is not None:
        proj_nodes = {n.id for n in projection.nodes}
        proj_slot_ids = {n.id.removeprefix("slot:") for n in projection.nodes if n.kind == "slot"}
        slot_ids = {s.id for s in slots}
        for e in projection.edges:
            if e.from_ not in node_ids:
                problems.append(f"projection.edge {e.from_}->{e.to}: from 主体不存在于 graph.nodes")
            if e.to not in proj_nodes:
                problems.append(f"projection.edge {e.from_}->{e.to}: to 槽位不存在于投影图节点")
        missing_slots = proj_slot_ids - slot_ids
        if missing_slots:
            problems.append(f"projection: 槽位节点不在 page-slots 清单中：{sorted(missing_slots)}")

    # 2.4 destination → 页面槽位（映射一致性核心）
    for f in fields:
        dest = f.destination.strip()
        if dest not in slot_ids and dest not in mappings:
            problems.append(f"tabular.{f.id}: destination '{f.destination}' 不在页面槽位清单或映射表中")

    # 2.5 页面定义集：每页定义的槽位必须存在；页面 id 唯一
    if page_defs is not None:
        seen_ids = set()
        for p in page_defs.pages:
            if p.id in seen_ids:
                problems.append(f"page-definitions: 页面 id 重复：{p.id}")
            seen_ids.add(p.id)
            for s in p.slots:
                if s not in slot_ids:
                    problems.append(f"page-definitions.{p.id}: 槽位 '{s}' 不在 page-slots 清单中")

    return problems


def run_checks() -> dict:
    """执行全部校验，返回机器可读结果（Plugin 通过 shell 调用时解析这个）。
    数据非法时也返回结构化结果（consistent=false + 具体问题），不裸崩溃。"""
    try:
        export_schemas()

        fields = FieldsFile.model_validate(load(DB / "tabular" / "fields.json"))
        graph = GraphFile.model_validate(load(DB / "graph" / "nodes.json"))
        projection_path = DB / "graph" / "projection.json"
        projection = None
        if projection_path.exists():
            projection = ProjectionFile.model_validate(load(projection_path))

        slots_file = DB / "schema" / "page-slots.json"
        if slots_file.exists():
            slots_data = PageSlotsFile.model_validate(load(slots_file))
            slots = slots_data.slots
            mappings = slots_data.destination_mappings
        else:
            slots, mappings = [], []

        page_defs_path = BASE / "pages" / "page-definitions.json"
        page_defs = None
        if page_defs_path.exists():
            page_defs = PageDefinitionsFile.model_validate(load(page_defs_path))

        problems = check_references(fields.fields, graph.nodes, graph.edges, slots, mappings, projection, page_defs)
        return {
            "engine": "pydantic-v1",
            "fields": len(fields.fields),
            "nodes": len(graph.nodes),
            "edges": len(graph.edges),
            "slots": len(slots),
            "projection_nodes": len(projection.nodes) if projection else 0,
            "projection_edges": len(projection.edges) if projection else 0,
            "pages": len(page_defs.pages) if page_defs else 0,
            "problems": problems,
            "consistent": len(problems) == 0,
        }
    except Exception as e:
        # 结构校验失败（ValidationError 等）：把具体错误转成问题列表，不退出崩溃
        return {
            "engine": "pydantic-v1",
            "problems": [f"结构校验失败：{e}"],
            "consistent": False,
            "error_class": type(e).__name__,
        }


def main() -> None:
    import sys

    if "--json" in sys.argv:
        print(json.dumps(run_checks(), ensure_ascii=False, indent=2))
        return

    result = run_checks()
    print(f"\n校验结果：fields={result['fields']} nodes={result['nodes']} "
          f"edges={result['edges']} slots={result['slots']} pages={result.get('pages', 0)} "
          f"problems={len(result['problems'])}")
    for p in result["problems"]:
        print("  ❌", p)
    if result["consistent"]:
        print("✅ 第 2 层引用/映射检查通过")


if __name__ == "__main__":
    main()
