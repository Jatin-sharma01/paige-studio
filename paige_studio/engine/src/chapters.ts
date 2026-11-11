import type {Scene} from './schema';

export function hasChapterBoundary(scene:Pick<Scene,'chapterTitle'|'template'>):boolean {
  return Boolean(scene.chapterTitle?.trim()) || scene.template==='full-chapter-card';
}

export function musicChapterStarts(scenes:readonly Pick<Scene,'chapterTitle'|'template'|'start'>[]):number[] {
  return [0,...scenes.filter(scene=>scene.start>0 && hasChapterBoundary(scene)).map(scene=>scene.start)];
}
