import json
from pathlib import Path
import random
from statistics import mean, median
import sys

data_root = Path(sys.argv[1])
output_root = Path(sys.argv[2]) if len(sys.argv)>2 else None
strategy = sys.argv[3] if len(sys.argv)>3 else 'base'
rng = random.Random(5151)

def compare(pairs, metric):
    both = [(metric(a),metric(b)) for a,b in pairs]
    both = [(a,b) for a,b in both if a is not None and b is not None]
    if not both:
        return None
    diff = [b-a for a,b in both]
    intervals = sorted(mean(rng.choices(diff,k=len(diff))) for _ in range(2000))
    return dict(n=len(both),reference=mean(a for a,_ in both),candidat=mean(b for _,b in both),
                delta=mean(diff),ic95=[intervals[50],intervals[1949]])

def event(row, name, key):
    node=row['firstWell'][name]
    return None if node is None else node[key]

def pg_for(row):
    return event(row,'firstDrill','pg')

def selection_percentile(row):
    rank=event(row,'firstDrill','pgRank')
    top=row['firstWell']['prospects']['total']
    return None if rank is None or top==0 else (rank-1)/top

def success(row):
    return int(row['firstWell']['firstPositive'] is not None)

def read(version,mode):
    entries = []
    for offset in range(0,60,12):
        data = (data_root / f'{version}-{mode}-{strategy}-{offset}.log').read_text().splitlines()
        assert 'erreurs []' in data, (version,mode,offset)
        obj = json.loads(data[0])
        assert obj['firstWellHorizon']==60 and len(obj['rows'])==12
        entries += obj['rows']
    assert len({(r['seed'],r['basin']) for r in entries})==60
    return entries

def cash(row,name):
    value=event(row,'firstPositive',name)
    return None if value is None else value/1e6

def summarize(rows):
    reached = [r for r in rows if success(r)]
    not_reached = [r for r in rows if not success(r)]
    return dict(
        reached=len(reached), stoppedEarly=sum(r['firstWell']['stop']=='ended' for r in not_reached),
        stalled=sum(r['firstWell']['stop']=='stalled' for r in not_reached),
        neverDrilled=sum(r['firstWell']['firstDrill'] is None for r in not_reached),
        drilledWithoutProducer=sum(r['firstWell']['firstDrill'] is not None and
                                  r['firstWell']['firstProducer'] is None for r in not_reached),
        producerWithoutMargin=sum(r['firstWell']['firstProducer'] is not None for r in not_reached),
        reachedMedianMonth=median([event(r,'firstPositive','month') for r in reached]) if reached else None,
        reachedMedianNetOutlayM=median([cash(r,'netOutlay') for r in reached]) if reached else None,
        reachedMedianStudySpendM=median([cash(r,'studySpend') for r in reached]) if reached else None,
    )

def campaign_results(mode, pairs):
    # L'appariement est par graine et bassin, quel que soit le découpage en lots.
    result_dir = Path(__file__).resolve().parents[1] / 'docs/development/results'
    reference = ('L2-decouverte-apres-guide-reference.log' if mode=='decouverte'
                 else f'L2-{mode}-reference.log')
    candidate = f'L2-charge-zero-{mode}-candidat.log'
    def read_campaign(file):
        for line in (result_dir / file).read_text().splitlines():
            if line.startswith('{'):
                value=json.loads(line)
                if value.get('version')==1 and 'rows' in value:
                    return {(r['seed'],r['basin']):r for r in value['rows']}
        raise ValueError(f'Pas de campagne complète dans {file}')
    previous, current = read_campaign(reference),read_campaign(candidate)
    match = [(previous[(a['seed'],a['basin'])],current[(b['seed'],b['basin'])],success(a),success(b))
             for a,b in pairs]
    groups = {'toutes':[(a,b) for a,b,_,_ in match],
              'margePositiveDesDeuxCotes':[(a,b) for a,b,x,y in match if x and y],
              'autresPaires':[(a,b) for a,b,x,y in match if not (x and y)]}
    return {group:dict(n=len(rows),referenceWins=sum(a['win'] for a,_ in rows),
                       candidateWins=sum(b['win'] for _,b in rows))
            for group,rows in groups.items()}

def delay_with_cap(r):
    month = event(r,'firstPositive','month')
    return 60 if month is None else month

raw = {}
report = {}
modes = ['decouverte','junior','expert'] if strategy=='base' else ['junior','expert']
for mode in modes:
    try:
        base,candidate = (read(v,mode) for v in ('reference','candidat'))
    except (FileNotFoundError,IndexError):
        if output_root:
            raise
        continue
    candidate_lookup={(r['seed'],r['basin']):r for r in candidate}
    pairs=[(r,candidate_lookup[(r['seed'],r['basin'])]) for r in base]
    raw[mode]={'reference':base,'candidat':candidate}
    report[mode] = {
        'pairs':len(pairs),
        'reference':summarize(base),
        'candidat':summarize(candidate),
        'success':compare(pairs,success),
        'monthsCappedAt60':compare(pairs,delay_with_cap),
        'operatingMarginMonth':compare(pairs,lambda r:event(r,'firstPositive','month')),
        'drillingStartMonth':compare(pairs,lambda r:event(r,'firstDrill','month')),
        'drillCostM':compare(pairs,lambda r:(event(r,'firstDrill','cost')/1e6
                                              if r['firstWell']['firstDrill'] else None)),
        'netOutlayM':compare(pairs,lambda r:cash(r,'netOutlay')),
        'cashUsedM':compare(pairs,lambda r:cash(r,'cashUsed')),
        'studySpendM':compare(pairs,lambda r:cash(r,'studySpend')),
        'attempts':compare(pairs,lambda r:event(r,'firstPositive','attempts')),
        'firstPg':compare(pairs,pg_for),
        'firstEstimatedPg':compare(pairs,lambda r:event(r,'firstDrill','estimatedPg')),
        'firstPgRankRelative':compare(pairs,selection_percentile),
        'mapProspectsAbove40':compare(pairs,lambda r:r['firstWell']['prospects']['above40']),
        **({'campaign':campaign_results(mode,pairs)} if strategy=='base' else {}),
    }
if output_root:
    output_root.mkdir(parents=True,exist_ok=True)
    (output_root/f'L2-premier-puits-{strategy}-paires.json').write_text(json.dumps(report,indent=2)+'\n')
    # One row per seed and version, for direct inspection and independent analysis.
    with (output_root/f'L2-premier-puits-{strategy}.jsonl').open('w') as stream:
        for mode, versions in raw.items():
            for version, rows in versions.items():
                for row in rows:
                    payload = dict(mode=mode,version=version,seed=row['seed'],basin=row['basin'],**row['firstWell'])
                    stream.write(json.dumps(payload,separators=(',',':'))+'\n')
for mode, metrics in report.items():
    print(mode, json.dumps(metrics))
