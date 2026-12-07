export type IconName =
  | 'compass'
  | 'leaf'
  | 'wrench'
  | 'settings'
  | 'play'
  | 'continue'
  | 'palette'
  | 'close'
  | 'info'
  | 'warning'
  | 'check'
  | 'chevron-right'
  | 'backpack';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  readonly id: number;
  readonly text: string;
  readonly tone: ToastTone;
}

export interface BreadcrumbItem {
  readonly label: string;
  readonly route?: string;
}

export type UiPanelState = 'loading' | 'empty' | 'error' | 'unavailable';
