import {execFileSync} from 'node:child_process';
import {projectDir,loadProps} from './project';
import {readAnimationDrafts,sceneFingerprint} from '../review/server/animationDrafts';
import {recipePreviewArguments} from '../library/original/previewOptions';

const [project,sceneId]=process.argv.slice(2);
if(!project || !sceneId) throw new Error('Usage: npm run animationdraft -- <project> <scene-id>');
const scenes=loadProps(project).scenes,stored=readAnimationDrafts(projectDir(project),scenes);
if(stored.readOnly) throw new Error('Delivered project is frozen; reopen it before rendering animation drafts');
const draft=stored.drafts.find(d=>d.sceneId===sceneId),scene=scenes.find(s=>s.id===sceneId);
if(!draft || !scene) throw new Error('No saved animation draft for this scene');
if(sceneFingerprint(scene)!==draft.sceneFingerprint) throw new Error('Scene changed since this draft; review/resave it before rendering');
execFileSync(process.execPath,['--import','tsx','cli/previewOriginal.ts',...recipePreviewArguments(draft.recipeId,draft.options)],{stdio:'inherit'});
