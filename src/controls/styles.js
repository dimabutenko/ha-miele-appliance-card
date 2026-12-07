export const CONTROL_STYLES = `
  .screen-bezel.clickable, #lcd.clickable { cursor: pointer; }
  dialog.ctl {
    width: min(420px, calc(100vw - 24px)); max-height: min(720px, 90vh); padding: 0;
    border: 1px solid var(--divider-color, #ccc); border-radius: 14px; overflow: hidden;
    background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121);
    font-family: var(--primary-font-family, Roboto, "Segoe UI", system-ui, sans-serif); font-size: 14px;
  }
  dialog.ctl[open] { display: flex; flex-direction: column; }
  dialog.ctl::backdrop { background: rgba(0, 0, 0, 0.5); }
  .ctl button { font: inherit; color: inherit; background: none; border: none; cursor: pointer; }
  .ctl-head { display: flex; align-items: center; justify-content: space-between; padding: 10px 8px 4px 16px; }
  .ctl-head h2 { margin: 0; font-size: 17px; font-weight: 500; }
  .ctl .ctl-close { padding: 8px 10px; }
  .ctl-tabs { display: flex; border-bottom: 1px solid var(--divider-color, #ccc); }
  .ctl .ctl-tabs button { flex: 1; padding: 10px; border-bottom: 2px solid transparent; }
  .ctl .ctl-tabs button.on { border-bottom-color: var(--primary-color, #03a9f4); color: var(--primary-color, #03a9f4); }
  .ctl-body { flex: 1; min-height: 0; overflow-y: auto; padding: 8px 16px 12px; }
  .ctl-body h3 { margin: 14px 0 2px; font-size: 13px; color: var(--secondary-text-color, #727272); }
  .ctl-body hr { border: none; border-top: 1px solid var(--divider-color, #ccc); }
  .ctl-body summary { cursor: pointer; padding: 10px 0; font-weight: 500; }
  .ctl-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 40px; }
  .ctl .ctl-info { padding: 0 6px; color: var(--secondary-text-color, #727272); }
  .ctl-row select, .ctl-row input[type="number"], .ctl-row input[type="time"] {
    font: inherit; color: inherit; background: var(--card-background-color, #fff);
    border: 1px solid var(--divider-color, #ccc); border-radius: 8px; padding: 6px 8px;
  }
  .ctl-row select { max-width: 55%; }
  .ctl-row input[type="number"] { width: 80px; }
  .ctl-unit { display: flex; align-items: center; gap: 6px; }
  .ctl-switch { width: 20px; height: 20px; accent-color: var(--primary-color, #03a9f4); }
  .ctl-tip, .ctl-hint { margin: 0 0 8px; color: var(--secondary-text-color, #727272); }
  .ctl-hint { margin-top: 8px; }
  .ctl-warning { margin: 0 0 8px; color: var(--warning-color, #e68a00); }
  .ctl-messages { margin: 4px 0 8px; padding: 8px 12px 8px 28px; border: 1px solid var(--warning-color, #e68a00); border-radius: 8px; }
  .ctl-actions { display: flex; gap: 10px; padding: 0 16px; }
  .ctl-actions:not(:empty) { padding: 10px 16px 14px; border-top: 1px solid var(--divider-color, #ccc); }
  .ctl .ctl-actions button { flex: 1; padding: 10px; border-radius: 8px; border: 1px solid var(--divider-color, #ccc); }
  .ctl .ctl-actions button.start { background: var(--primary-color, #03a9f4); border-color: transparent; color: var(--text-primary-color, #fff); }
`;
