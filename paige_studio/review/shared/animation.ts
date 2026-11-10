import type {RecipeOptions} from '../../library/original/recipes';

export type AnimationDraft={sceneId:string;recipeId:string;options:RecipeOptions;sceneFingerprint:string;updatedAt:string};
export type AnimationDrafts={revision:string;drafts:AnimationDraft[];readOnly:boolean;sceneFingerprints:Record<string,string>};
export type AnimationChoiceSummary={sceneId:string;file:string;reason:string};
export type AnimationPreviewJob={id:string;sceneId:string;recipeId:string;draftUpdatedAt:string;state:'running'|'cancelling'|'done'|'failed'|'stopped';progress:number;note?:string;installedFile?:string;assigned?:boolean};
