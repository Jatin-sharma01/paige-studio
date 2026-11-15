"""Verified, reversible project backup. Never deletes or moves a source project."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import uuid
import zipfile

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'agents/shared'))
from project_io import project_write

def name(value):
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]*',value):raise ValueError('Use a plain project folder name')
    if value=='motion_lab':raise ValueError('Shared motion lab must remain in place')
    return value

def linked(path):
    return path.is_symlink() or os.path.isjunction(path)

def digest(stream):
    h=hashlib.sha256()
    while block:=stream.read(8*1024*1024):h.update(block)
    return h.hexdigest()

def snapshot(project):
    if linked(project):raise ValueError('Linked project roots are not supported')
    if not (project/'scenes.json').is_file():raise ValueError('Project has no scenes.json')
    files=[]
    def visit(folder):
        for p in sorted(folder.iterdir()):
            if p.name=='.studio-write.lock' or p.name=='__pycache__':continue
            if linked(p):raise ValueError(f'Archive refuses linked path: {p.name}')
            if p.is_dir():visit(p)
            elif p.is_file():
                with p.open('rb') as f:sha=digest(f)
                files.append({'path':p.relative_to(project).as_posix(),'bytes':p.stat().st_size,'sha256':sha})
            else:raise ValueError('Unsupported filesystem entry')
    visit(project)
    revision=hashlib.sha256(json.dumps(files,sort_keys=True,separators=(',',':')).encode()).hexdigest()
    return {'version':1,'project':name(project.name),'revision':revision,'files':files,
            'bytes':sum(f['bytes'] for f in files),'scope':'Entire working project except Python cache/lease. External published finals and out/ are excluded. Originals retained.'}

def plan(root,project):
    if linked(root/'projects'):raise ValueError('Linked projects directory is not supported')
    directory=root/'projects'/name(project)
    if (directory/'.studio-write.lock').exists():raise ValueError('Another process is writing this project')
    return snapshot(directory)

def verify(path):
    with zipfile.ZipFile(path) as z:
        names=z.namelist()
        if len({n.casefold() for n in names})!=len(names):raise ValueError('Duplicate archive entries')
        manifest=json.loads(z.read('archive_manifest.json'))
        if manifest.get('version')!=1:raise ValueError('Unsupported archive version')
        name(manifest['project'])
        expected={'archive_manifest.json'}
        for item in manifest['files']:
            rel=item['path']
            if not isinstance(rel,str) or not rel or any(x in rel for x in ['\\',':','\x00']) or rel.startswith('/') or any(p in ('','..','.') for p in rel.split('/')):
                raise ValueError('Unsafe archive entry path')
            for part in rel.split('/'):
                if part.rstrip(' .')!=part or part.split('.')[0].upper() in ['CON','PRN','AUX','NUL',*[f'COM{i}' for i in range(1,10)],*[f'LPT{i}' for i in range(1,10)]]:
                    raise ValueError('Unsafe Windows archive name')
            entry='project/'+rel
            if entry in expected:raise ValueError('Duplicate manifest path')
            expected.add(entry)
            info=z.getinfo(entry)
            if (info.external_attr>>16)&0o170000==0o120000:raise ValueError('Archive links are unsupported')
            if info.file_size!=item['bytes']:raise ValueError('Archive size mismatch')
            with z.open(entry) as f:actual=digest(f)
            if actual!=item['sha256']:raise ValueError('Archive content hash mismatch')
        if expected!=set(names):raise ValueError('Archive contains unexpected entries')
        if hashlib.sha256(json.dumps(manifest['files'],sort_keys=True,separators=(',',':')).encode()).hexdigest()!=manifest['revision']:
            raise ValueError('Archive manifest revision mismatch')
        if 'project/scenes.json' not in names:raise ValueError('Archive has no scenes.json')
        return manifest

def create(root,project,reviewed):
    if linked(root/'projects'):raise ValueError('Linked projects directory is not supported')
    directory=root/'projects'/name(project)
    if linked(directory):raise ValueError('Linked project roots are not supported')
    with project_write(directory):
        release=directory/'release.json'
        if release.exists() and json.loads(release.read_text(encoding='utf-8')).get('delivery',{}).get('state')=='delivered':
            raise ValueError('Delivered project is frozen; archive creation requires reopening')
        current=snapshot(directory)
        if reviewed!=current:raise ValueError('Project or archive plan changed; generate and review a fresh plan')
        folder=root/'archives'/project
        if linked(root/'archives') or linked(folder):raise ValueError('Archive destination must not be linked')
        folder.mkdir(parents=True,exist_ok=True)
        path=folder/(datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')+'-'+uuid.uuid4().hex[:8]+'.zip')
        temporary=path.with_suffix('.partial')
        with zipfile.ZipFile(temporary,'x',allowZip64=True) as z:
            for item in current['files']:
                source=directory/item['path']
                compression=zipfile.ZIP_DEFLATED if source.suffix.lower() in ['.json','.md','.txt','.py','.ts','.tsx','.svg'] else zipfile.ZIP_STORED
                z.write(source,'project/'+item['path'],compress_type=compression)
            z.writestr('archive_manifest.json',json.dumps(current,indent=2))
        verify(temporary)
        if snapshot(directory)!=current:raise ValueError('Source changed while archiving; partial archive retained for inspection')
        temporary.replace(path)
        return path

def restore(root,path,new_name):
    manifest=verify(path)
    directory=root/'projects'/name(new_name)
    if linked(root/'projects') or linked(directory) or directory.exists():raise ValueError('Restore requires a new, empty project name; never overwrite an existing project')
    directory.mkdir(parents=True,exist_ok=False)
    with project_write(directory),zipfile.ZipFile(path) as z:
        for item in manifest['files']:
            target=directory/item['path']
            target.parent.mkdir(parents=True,exist_ok=True)
            with z.open('project/'+item['path']) as source,target.open('xb') as dest:
                while block:=source.read(8*1024*1024):dest.write(block)
        restored=snapshot(directory)
        if restored['files']!=manifest['files']:raise ValueError('Restore verification failed; partial folder retained')
    return directory

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest='operation',required=True)
    p=sub.add_parser('plan');p.add_argument('project');p.add_argument('--output')
    p=sub.add_parser('create');p.add_argument('project');p.add_argument('--plan',required=True)
    p=sub.add_parser('verify');p.add_argument('archive')
    p=sub.add_parser('restore');p.add_argument('archive');p.add_argument('--as',dest='new_name',required=True)
    a=parser.parse_args()
    if a.operation=='plan':
        result=json.dumps(plan(ROOT,a.project),indent=2)+'\n'
        if a.output:
            target=Path(a.output).resolve()
            if target.is_relative_to(ROOT/'projects'):raise ValueError('Keep archive plans outside working project folders')
            target.write_text(result,encoding='utf-8')
        else:print(result)
    elif a.operation=='create':print(create(ROOT,a.project,json.loads(Path(a.plan).read_text(encoding='utf-8'))))
    elif a.operation=='verify':print(json.dumps(verify(Path(a.archive)),indent=2))
    else:print(restore(ROOT,Path(a.archive),a.new_name))

if __name__=='__main__':main()
