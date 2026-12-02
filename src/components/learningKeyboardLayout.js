const letters=row=>[...row].map(label=>[label,1,'Key'+label]);
export const learningKeyRows=[
 [['Esc',1,'Escape'],...['1','2','3','4','5','6','7','8','9','0'].map((label,i)=>[label,1,'Digit'+label,['!','@','#','$','%','^','&','*','(',')'][i]]),['-',1,'Minus','_'],['=',1,'Equal','+'],['Backspace',2,'Backspace']],
 [['Tab',1.5,'Tab'],...letters('QWERTYUIOP'),['[',1,'BracketLeft','{'],[']',1,'BracketRight','}'],['\\',1.5,'Backslash','|']],
 [['Caps Lock',1.75,'CapsLock'],...letters('ASDFGHJKL'),[';',1,'Semicolon',':'],["'",1,'Quote','"'],['Enter',2.25,'Enter']],
 [['Shift',2.25,'ShiftLeft'],...letters('ZXCVBNM'),[',',1,'Comma','<'],['.',1,'Period','>'],['/',1,'Slash','?'],['Shift',2.75,'ShiftRight']],
 [['Ctrl',1.25,'ControlLeft'],['Fn',1.25,'Fn'],['Win',1.25,'MetaLeft'],['Alt',1.25,'AltLeft'],['Space',5,'Space'],['Alt',1.25,'AltRight'],['Ctrl',1.25,'ControlRight'],['←︎',1.25,'ArrowLeft'],['→︎',1.25,'ArrowRight']],
];
