export type ToastKind = 'info' | 'success' | 'error';

export interface ToastAction {
  label: string;       // הטקסט על הכפתור
  run: () => void;     // מה קורה כשלוחצים
}

export interface Toast {
  id: number; // מזהה ייחודי
  text: string;// הטקסט שמופיע על ההודעה
  kind: ToastKind;// סוג ההודעה (info, success, error)
  action?: ToastAction;// פעולה אופציונלית שניתן לבצע מההודעה
}