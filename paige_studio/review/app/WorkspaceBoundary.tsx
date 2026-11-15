import {Component,type ReactNode} from 'react';

/** Keep navigation usable when a deferred workspace cannot load or render. */
export class WorkspaceBoundary extends Component<{children:ReactNode},{error:string}> {
  state={error:''};
  static getDerivedStateFromError(error:unknown){return {error:error instanceof Error?error.message:'Workspace failed to load'};}
  render(){return this.state.error?<section className="workspace-error" role="alert">
    <h2>This workspace could not load</h2><p>{this.state.error}</p>
    <p>Saved project files remain on disk. You can switch views or reload the studio. Unsaved form edits may need to be entered again.</p>
    <button onClick={()=>location.reload()}>Reload studio</button>
  </section>:this.props.children;}
}
