const STYLE_ID = 'jishuya-modal-base-style';

const BASE_STYLE = `
.jm-dialog-plain__portal{position:fixed;inset:0;z-index:3000;pointer-events:none}
.jm-dialog-plain__wrap{position:absolute;inset:0;display:grid;place-items:center;padding:24px;pointer-events:none}
.jm-dialog-plain__wrap.is-drawer{place-items:stretch}
.jm-dialog-plain__mask{position:absolute;inset:0;background:rgba(29,33,41,.6);pointer-events:auto}
.jm-dialog-plain__surface{position:relative;display:grid;grid-template-rows:auto minmax(0,1fr) auto;max-width:min(calc(100vw - 32px),960px);max-height:min(calc(100vh - 32px),80vh);width:min(100%,560px);background:#fff;border:1px solid #e5e6eb;border-radius:4px;box-shadow:0 4px 10px rgba(0,0,0,.1),0 0 1px rgba(0,0,0,.3);overflow:hidden;pointer-events:auto}
.jm-dialog-plain__surface.is-fullscreen{width:calc(100vw - 32px);height:calc(100vh - 32px);max-width:none;max-height:none}
.jm-dialog-plain__surface.is-drawer{height:100%;max-height:none;border-radius:0}
.jm-dialog-plain__surface.drawer-right{margin-left:auto}
.jm-dialog-plain__surface.drawer-left{margin-right:auto}
.jm-dialog-plain__surface.drawer-top{width:100%;height:auto;max-width:none;border-radius:0 0 4px 4px}
.jm-dialog-plain__surface.drawer-bottom{width:100%;height:auto;max-width:none;margin-top:auto;border-radius:4px 4px 0 0}
.jm-dialog-plain__header{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:57px;padding:0 20px;border-bottom:1px solid #e5e6eb;background:#fff}
.jm-dialog-plain__title{margin:0;font-size:16px;font-weight:500;line-height:1.5;color:#1d2129}
.jm-dialog-plain__close{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:none;border-radius:4px;background:transparent;color:#86909c;cursor:pointer;font-size:18px;line-height:1;transition:all .16s ease}
.jm-dialog-plain__close:hover{background:#f2f3f5;color:#4e5969}
.jm-dialog-plain__body{min-height:0;padding:20px;overflow:auto;color:#1d2129;font-size:14px;line-height:1.5715}
.jm-dialog-plain__footer{display:flex;justify-content:flex-end;gap:12px;padding:12px 20px 20px;border-top:1px solid #e5e6eb;background:#fff}
.jm-dialog-plain__button{display:inline-flex;align-items:center;justify-content:center;min-width:76px;height:32px;padding:0 15px;border-radius:4px;border:1px solid #c9cdd4;background:#fff;color:#1d2129;cursor:pointer;font-size:14px;font-weight:400;line-height:1;transition:all .16s ease}
.jm-dialog-plain__button:hover{border-color:#165dff;color:#165dff;background:#fff}
.jm-dialog-plain__button.is-primary{border-color:#165dff;background:#165dff;color:#fff}
.jm-dialog-plain__button.is-primary:hover{border-color:#4080ff;background:#4080ff;color:#fff}
.jm-dialog-plain__button.is-danger{border-color:#f53f3f;background:#f53f3f;color:#fff}
.jm-dialog-plain__button.is-danger:hover{border-color:#f76965;background:#f76965;color:#fff}
.jm-dialog-plain__button:disabled{opacity:.6;cursor:not-allowed}
.jm-dialog-plain__button:disabled:hover{border-color:#c9cdd4;background:#fff;color:#1d2129}
.jm-dialog-plain__button.is-primary:disabled:hover{border-color:#165dff;background:#165dff;color:#fff}
.jm-dialog-plain__button.is-danger:disabled:hover{border-color:#f53f3f;background:#f53f3f;color:#fff}
`;

export const ensureVue3DialogBaseStyles = () => {
  if (typeof document === 'undefined') {
    return;
  }

  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = BASE_STYLE;
  document.head.appendChild(style);
};
