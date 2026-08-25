#!/usr/bin/env python3
"""Project ChatDB candidates to graph/book views only after confirmation."""
from __future__ import annotations
import argparse, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

def load(p): return json.loads(Path(p).read_text(encoding='utf-8'))

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('run')
    ap.add_argument('--confirmed',action='store_true')
    args=ap.parse_args()
    run=ROOT/args.run
    report_path=run/'chatdb-report.json'
    if not report_path.exists(): raise SystemExit('REFUSED: ChatDB report missing; no projection')
    report=load(report_path)
    if not args.confirmed: raise SystemExit('REFUSED: candidates are not owner-confirmed; Graph/book projection blocked')
    candidates=load(run/'tabular-candidates.json')['candidates']
    relations=load(run/'relation-candidates.json')['relations']
    bad=[c['id'] for c in candidates if c.get('state') not in {'confirmed','verified'}]
    if bad: raise SystemExit('REFUSED: unconfirmed candidates: '+', '.join(bad))
    nodes={}
    for c in candidates:
        entity=c.get('entity_id')
        if entity: nodes[entity]={'id':entity,'source_record_id':c['source_record_id'],'kind':c['kind']}
    edges=[]
    for r in relations:
        if r.get('state') not in {'confirmed','verified'}: raise SystemExit('REFUSED: unconfirmed relation')
        edges.append(r)
    projection=[]
    for c in candidates:
        projection.append({'candidate_id':c['id'],'destination':c['destination'],'source_record_id':c['source_record_id'],'state':'verified'})
    (run/'graph-projection.json').write_text(json.dumps({'schema':'graph-projection-v1','nodes':list(nodes.values()),'edges':edges},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    (run/'book-field-projection.json').write_text(json.dumps({'schema':'book-field-projection-v1','mappings':projection},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'projected_nodes':len(nodes),'projected_edges':len(edges),'book_fields':len(projection),'status':'projected'},ensure_ascii=False))

if __name__=='__main__': main()
