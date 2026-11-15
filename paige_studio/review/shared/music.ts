export type MusicSettings={moods:string[];underDb:number};
export type MusicState={settings:MusicSettings;available:boolean;enabled:boolean;readOnly:boolean;stale:boolean;previewUrl?:string;job:{state:'idle'|'running'|'done'|'failed';note?:string}};
