/**
 * The install footer's copy (InstallHint), in every site language.
 *
 * Kept apart from the dictionaries because it is long and step-shaped: each
 * step is { pre, strong, post }, where `strong` is the button or menu name
 * shown in a chip. Word order differs by language, so either side may be
 * empty. Button and menu names are the ones the browser shows in that
 * language where the browser is commonly used in it, and English otherwise
 * (Persian, Hindi and Serbian readers mostly see English browser menus).
 *
 * Record<Locale, …> makes a missing language a compile error.
 */
import type { Locale } from './config';

export interface InstallStep {
  pre: string;
  strong: string;
  post: string;
}

type Os = 'ios' | 'android' | 'laptop';

export interface InstallCopy {
  /** The one-line footer button that opens the steps. */
  open: string;
  /** Closes them again. */
  hide: string;
  modeInstall: string;
  modeStart: string;
  /** The line over the device toggle: what the steps below will do. */
  leads: { install: Record<Os, string>; start: Record<Os, string> };
  /** The third device tab ("Laptop"); iPhone / iPad and Android are names. */
  laptop: string;
  chooseWhat: string;
  chooseDevice: string;
  chooseBrowser: string;
  /** iPhone and iPad can't set a start page. */
  startNone: string;
  showMeHow: string;
  note: string;
  chromeOrEdge: string;
  safariMac: string;
  steps: {
    iosSafari: InstallStep[];
    androidChrome: InstallStep[];
    laptopChrome: InstallStep[];
    laptopSafari: InstallStep[];
    startChrome: InstallStep[];
    startEdge: InstallStep[];
    startSafari: InstallStep[];
    startFirefox: InstallStep[];
    startAndroid: InstallStep[];
  };
}

const s = (pre: string, strong: string, post: string): InstallStep => ({ pre, strong, post });

export const INSTALL_COPY: Record<Locale, InstallCopy> = {
  en: {
    open: 'Install Lostland as an app',
    hide: 'Hide',
    modeInstall: 'Install as app',
    modeStart: 'Make start page',
    leads: {
      install: {
        ios: 'Save this app to your home screen',
        android: 'Save this app to your home screen',
        laptop: 'Save this app to your laptop',
      },
      start: {
        ios: 'Keep Lostland a tap away',
        android: 'Make Lostland Chrome’s homepage',
        laptop: 'Open Lostland each time your browser starts',
      },
    },
    laptop: 'Laptop',
    chooseWhat: 'Choose what to set up',
    chooseDevice: 'Choose your device',
    chooseBrowser: 'Choose your browser',
    startNone:
      'Safari and Chrome on iPhone and iPad can’t open to a page you pick — use the home-screen icon instead.',
    showMeHow: 'Show me how',
    note: 'Your progress and settings are saved on this device.',
    chromeOrEdge: 'Chrome or Edge',
    safariMac: 'Safari on a Mac',
    steps: {
      iosSafari: [
        s('Tap', 'Share', 'in the toolbar.'),
        s('Scroll down and choose', 'Add to Home Screen', '.'),
        s('Tap', 'Add', '— Lostland lands on your home screen.'),
      ],
      androidChrome: [
        s('Tap the', 'menu', 'at the top right.'),
        s('Choose', 'Add to Home screen', '(or “Install app”).'),
        s('Tap', 'Install', '— Lostland lands on your home screen.'),
      ],
      laptopChrome: [
        s('Click', 'Install', 'at the right end of the address bar.'),
        s('Click', 'Install', '— Lostland opens in its own window, like an app.'),
      ],
      laptopSafari: [
        s('Choose', 'File → Add to Dock', '.'),
        s('Click', 'Add', '— Lostland opens from your Dock, like an app.'),
      ],
      startChrome: [
        s('Click the', 'menu', 'at the top right, then Settings.'),
        s('Under', 'On startup', ', choose “Open a specific page or set of pages”.'),
        s('Click “Add a new page”, enter', 'lostland.com', 'and click “Add”.'),
      ],
      startEdge: [
        s('Click', 'Settings and more', 'at the top right, then Settings.'),
        s('Choose', 'Start, home, and new tab page', '.'),
        s('Under “On startup”, choose “Open custom sites” and add', 'lostland.com', '.'),
      ],
      startSafari: [
        s('Choose', 'Safari → Settings', ', then click General.'),
        s('In the Homepage field, enter', 'lostland.com', '.'),
        s('Set “New windows open with” to', 'Homepage', '.'),
      ],
      startFirefox: [
        s('Click the', 'menu', 'at the top right, then Settings.'),
        s('In', 'Home and startup', ', set “New windows” to “Custom URLs…”.'),
        s('Click “Choose a specific site” and enter', 'lostland.com', '.'),
      ],
      startAndroid: [
        s('Tap the', 'menu', 'at the top right, then Settings.'),
        s('Under “Advanced”, tap', 'Homepage', '.'),
        s('Choose a custom page and enter', 'lostland.com', '.'),
      ],
    },
  },

  es: {
    open: 'Instalar Lostland como app',
    hide: 'Ocultar',
    modeInstall: 'Instalar como app',
    modeStart: 'Página de inicio',
    leads: {
      install: {
        ios: 'Guarda esta app en tu pantalla de inicio',
        android: 'Guarda esta app en tu pantalla de inicio',
        laptop: 'Guarda esta app en tu ordenador',
      },
      start: {
        ios: 'Ten Lostland a un toque',
        android: 'Haz de Lostland la página principal de Chrome',
        laptop: 'Abre Lostland cada vez que se inicie tu navegador',
      },
    },
    laptop: 'Ordenador',
    chooseWhat: 'Elige qué configurar',
    chooseDevice: 'Elige tu dispositivo',
    chooseBrowser: 'Elige tu navegador',
    startNone:
      'Safari y Chrome en iPhone y iPad no pueden abrirse en una página elegida: usa el icono de la pantalla de inicio.',
    showMeHow: 'Muéstrame cómo',
    note: 'Tu progreso y tus ajustes se guardan en este dispositivo.',
    chromeOrEdge: 'Chrome o Edge',
    safariMac: 'Safari en un Mac',
    steps: {
      iosSafari: [
        s('Toca', 'Compartir', 'en la barra de herramientas.'),
        s('Desplázate y elige', 'Añadir a pantalla de inicio', '.'),
        s('Toca', 'Añadir', ': Lostland aparece en tu pantalla de inicio.'),
      ],
      androidChrome: [
        s('Toca el', 'menú', 'arriba a la derecha.'),
        s('Elige', 'Añadir a pantalla de inicio', '(o «Instalar aplicación»).'),
        s('Toca', 'Instalar', ': Lostland aparece en tu pantalla de inicio.'),
      ],
      laptopChrome: [
        s('Haz clic en', 'Instalar', 'al final de la barra de direcciones.'),
        s('Haz clic en', 'Instalar', ': Lostland se abre en su propia ventana, como una app.'),
      ],
      laptopSafari: [
        s('Elige', 'Archivo → Añadir al Dock', '.'),
        s('Haz clic en', 'Añadir', ': Lostland se abre desde tu Dock, como una app.'),
      ],
      startChrome: [
        s('Haz clic en el', 'menú', 'arriba a la derecha y luego en Configuración.'),
        s('En', 'Al iniciar', ', elige «Abrir una página específica o un conjunto de páginas».'),
        s('Haz clic en «Añadir una nueva página», escribe', 'lostland.com', 'y haz clic en «Añadir».'),
      ],
      startEdge: [
        s('Haz clic en', 'Configuración y más', 'arriba a la derecha y luego en Configuración.'),
        s('Elige', 'Inicio, página principal y nuevas pestañas', '.'),
        s('En «Cuando se inicia Edge», elige «Abrir estas páginas» y añade', 'lostland.com', '.'),
      ],
      startSafari: [
        s('Elige', 'Safari → Ajustes', 'y luego haz clic en General.'),
        s('En el campo Página de inicio, escribe', 'lostland.com', '.'),
        s('En «Abrir nuevas ventanas con», elige', 'Página de inicio', '.'),
      ],
      startFirefox: [
        s('Haz clic en el', 'menú', 'arriba a la derecha y luego en Ajustes.'),
        s('En', 'Inicio', ', pon «Nuevas ventanas» en «URL personalizadas…».'),
        s('Haz clic en «Elegir un sitio concreto» y escribe', 'lostland.com', '.'),
      ],
      startAndroid: [
        s('Toca el', 'menú', 'arriba a la derecha y luego Configuración.'),
        s('En «Opciones avanzadas», toca', 'Página principal', '.'),
        s('Elige una página personalizada y escribe', 'lostland.com', '.'),
      ],
    },
  },

  pt: {
    open: 'Instalar o Lostland como app',
    hide: 'Ocultar',
    modeInstall: 'Instalar como app',
    modeStart: 'Página inicial',
    leads: {
      install: {
        ios: 'Guarde esta app no ecrã principal',
        android: 'Guarde esta app no ecrã principal',
        laptop: 'Guarde esta app no seu computador',
      },
      start: {
        ios: 'Tenha o Lostland à distância de um toque',
        android: 'Faça do Lostland a página inicial do Chrome',
        laptop: 'Abra o Lostland sempre que o navegador iniciar',
      },
    },
    laptop: 'Computador',
    chooseWhat: 'Escolha o que configurar',
    chooseDevice: 'Escolha o seu dispositivo',
    chooseBrowser: 'Escolha o seu navegador',
    startNone:
      'O Safari e o Chrome no iPhone e iPad não abrem numa página à escolha: use o ícone no ecrã principal.',
    showMeHow: 'Mostrar como',
    note: 'O seu progresso e as definições ficam guardados neste dispositivo.',
    chromeOrEdge: 'Chrome ou Edge',
    safariMac: 'Safari num Mac',
    steps: {
      iosSafari: [
        s('Toque em', 'Partilhar', 'na barra de ferramentas.'),
        s('Desloque-se e escolha', 'Adicionar ao ecrã principal', '.'),
        s('Toque em', 'Adicionar', ': o Lostland fica no seu ecrã principal.'),
      ],
      androidChrome: [
        s('Toque no', 'menu', 'no canto superior direito.'),
        s('Escolha', 'Adicionar ao ecrã principal', '(ou «Instalar app»).'),
        s('Toque em', 'Instalar', ': o Lostland fica no seu ecrã principal.'),
      ],
      laptopChrome: [
        s('Clique em', 'Instalar', 'no fim da barra de endereço.'),
        s('Clique em', 'Instalar', ': o Lostland abre na sua própria janela, como uma app.'),
      ],
      laptopSafari: [
        s('Escolha', 'Ficheiro → Adicionar à Dock', '.'),
        s('Clique em', 'Adicionar', ': o Lostland abre a partir da Dock, como uma app.'),
      ],
      startChrome: [
        s('Clique no', 'menu', 'no canto superior direito e depois em Definições.'),
        s('Em', 'No arranque', ', escolha «Abrir uma página específica ou um conjunto de páginas».'),
        s('Clique em «Adicionar uma nova página», escreva', 'lostland.com', 'e clique em «Adicionar».'),
      ],
      startEdge: [
        s('Clique em', 'Definições e mais', 'no canto superior direito e depois em Definições.'),
        s('Escolha', 'Início, página inicial e novos separadores', '.'),
        s('Em «Quando o Edge é iniciado», escolha «Abrir estas páginas» e adicione', 'lostland.com', '.'),
      ],
      startSafari: [
        s('Escolha', 'Safari → Definições', 'e depois clique em Geral.'),
        s('No campo Página inicial, escreva', 'lostland.com', '.'),
        s('Em «Novas janelas abrem com», escolha', 'Página inicial', '.'),
      ],
      startFirefox: [
        s('Clique no', 'menu', 'no canto superior direito e depois em Definições.'),
        s('Em', 'Início', ', defina «Novas janelas» como «URLs personalizados…».'),
        s('Clique em «Escolher um site específico» e escreva', 'lostland.com', '.'),
      ],
      startAndroid: [
        s('Toque no', 'menu', 'no canto superior direito e depois em Definições.'),
        s('Em «Avançadas», toque em', 'Página inicial', '.'),
        s('Escolha uma página personalizada e escreva', 'lostland.com', '.'),
      ],
    },
  },

  fa: {
    open: 'نصب Lostland به‌صورت برنامه',
    hide: 'بستن',
    modeInstall: 'نصب به‌صورت برنامه',
    modeStart: 'صفحهٔ آغازین',
    leads: {
      install: {
        ios: 'این برنامه را روی صفحهٔ اصلی گوشی‌تان بگذارید',
        android: 'این برنامه را روی صفحهٔ اصلی گوشی‌تان بگذارید',
        laptop: 'این برنامه را روی رایانه‌تان نگه دارید',
      },
      start: {
        ios: 'Lostland را در یک لمس داشته باشید',
        android: 'Lostland را صفحهٔ خانگی Chrome کنید',
        laptop: 'هر بار که مرورگر باز می‌شود، Lostland را باز کنید',
      },
    },
    laptop: 'رایانه',
    chooseWhat: 'چه چیزی را تنظیم می‌کنید؟',
    chooseDevice: 'دستگاه خود را انتخاب کنید',
    chooseBrowser: 'مرورگر خود را انتخاب کنید',
    startNone:
      'Safari و Chrome در iPhone و iPad نمی‌توانند با صفحه‌ای دلخواه باز شوند؛ به‌جای آن از نماد روی صفحهٔ اصلی استفاده کنید.',
    showMeHow: 'نشانم بده چطور',
    note: 'پیشرفت و تنظیمات شما روی همین دستگاه ذخیره می‌شود.',
    chromeOrEdge: 'Chrome یا Edge',
    safariMac: 'Safari در Mac',
    steps: {
      iosSafari: [
        s('روی', 'Share', 'در نوار ابزار بزنید.'),
        s('پایین بروید و', 'Add to Home Screen', 'را انتخاب کنید.'),
        s('روی', 'Add', 'بزنید؛ Lostland روی صفحهٔ اصلی می‌نشیند.'),
      ],
      androidChrome: [
        s('روی', 'منو', 'در بالای صفحه بزنید.'),
        s('', 'Add to Home screen', '(یا «Install app») را انتخاب کنید.'),
        s('روی', 'Install', 'بزنید؛ Lostland روی صفحهٔ اصلی می‌نشیند.'),
      ],
      laptopChrome: [
        s('روی', 'Install', 'در انتهای نوار نشانی کلیک کنید.'),
        s('روی', 'Install', 'کلیک کنید؛ Lostland مثل یک برنامه در پنجرهٔ خودش باز می‌شود.'),
      ],
      laptopSafari: [
        s('', 'File → Add to Dock', 'را انتخاب کنید.'),
        s('روی', 'Add', 'کلیک کنید؛ Lostland مثل یک برنامه از Dock باز می‌شود.'),
      ],
      startChrome: [
        s('روی', 'منو', 'در بالای پنجره کلیک کنید، سپس Settings.'),
        s('در', 'On startup', '، گزینهٔ «Open a specific page or set of pages» را انتخاب کنید.'),
        s('روی «Add a new page» کلیک کنید،', 'lostland.com', 'را بنویسید و «Add» را بزنید.'),
      ],
      startEdge: [
        s('روی', 'Settings and more', 'در بالای پنجره کلیک کنید، سپس Settings.'),
        s('', 'Start, home, and new tab page', 'را انتخاب کنید.'),
        s('زیر «On startup»، گزینهٔ «Open custom sites» را انتخاب کنید و', 'lostland.com', 'را بیفزایید.'),
      ],
      startSafari: [
        s('', 'Safari → Settings', 'را انتخاب کنید، سپس روی General کلیک کنید.'),
        s('در خانهٔ Homepage،', 'lostland.com', 'را بنویسید.'),
        s('«New windows open with» را روی', 'Homepage', 'بگذارید.'),
      ],
      startFirefox: [
        s('روی', 'منو', 'در بالای پنجره کلیک کنید، سپس Settings.'),
        s('در', 'Home and startup', '، «New windows» را روی «Custom URLs…» بگذارید.'),
        s('روی «Choose a specific site» کلیک کنید و', 'lostland.com', 'را بنویسید.'),
      ],
      startAndroid: [
        s('روی', 'منو', 'در بالای صفحه بزنید، سپس Settings.'),
        s('زیر «Advanced»، روی', 'Homepage', 'بزنید.'),
        s('یک صفحهٔ دلخواه برگزینید و', 'lostland.com', 'را بنویسید.'),
      ],
    },
  },

  ar: {
    open: 'ثبّت Lostland كتطبيق',
    hide: 'إخفاء',
    modeInstall: 'التثبيت كتطبيق',
    modeStart: 'صفحة البدء',
    leads: {
      install: {
        ios: 'احفظ هذا التطبيق على شاشتك الرئيسية',
        android: 'احفظ هذا التطبيق على شاشتك الرئيسية',
        laptop: 'احفظ هذا التطبيق على حاسوبك',
      },
      start: {
        ios: 'اجعل Lostland على بُعد لمسة',
        android: 'اجعل Lostland الصفحة الرئيسية في Chrome',
        laptop: 'افتح Lostland كلما بدأ متصفحك',
      },
    },
    laptop: 'حاسوب',
    chooseWhat: 'اختر ما تريد إعداده',
    chooseDevice: 'اختر جهازك',
    chooseBrowser: 'اختر متصفحك',
    startNone:
      'لا يمكن لـ Safari وChrome على iPhone وiPad أن يُفتحا على صفحة تختارها، فاستخدم أيقونة الشاشة الرئيسية بدلًا من ذلك.',
    showMeHow: 'أرني كيف',
    note: 'يُحفظ تقدّمك وإعداداتك على هذا الجهاز.',
    chromeOrEdge: 'Chrome أو Edge',
    safariMac: 'Safari على Mac',
    steps: {
      iosSafari: [
        s('اضغط على', 'مشاركة', 'في شريط الأدوات.'),
        s('مرّر إلى الأسفل واختر', 'إضافة إلى الشاشة الرئيسية', '.'),
        s('اضغط على', 'إضافة', '، فيظهر Lostland على شاشتك الرئيسية.'),
      ],
      androidChrome: [
        s('اضغط على', 'القائمة', 'في أعلى الشاشة.'),
        s('اختر', 'إضافة إلى الشاشة الرئيسية', '(أو «تثبيت التطبيق»).'),
        s('اضغط على', 'تثبيت', '، فيظهر Lostland على شاشتك الرئيسية.'),
      ],
      laptopChrome: [
        s('انقر على', 'تثبيت', 'في طرف شريط العناوين.'),
        s('انقر على', 'تثبيت', '، فيُفتح Lostland في نافذته الخاصة كأنه تطبيق.'),
      ],
      laptopSafari: [
        s('اختر', 'ملف ← إضافة إلى Dock', '.'),
        s('انقر على', 'إضافة', '، فيُفتح Lostland من Dock كأنه تطبيق.'),
      ],
      startChrome: [
        s('انقر على', 'القائمة', 'في أعلى النافذة، ثم الإعدادات.'),
        s('ضمن', 'عند بدء التشغيل', '، اختر «فتح صفحة معيّنة أو مجموعة صفحات».'),
        s('انقر على «إضافة صفحة جديدة» واكتب', 'lostland.com', 'ثم انقر على «إضافة».'),
      ],
      startEdge: [
        s('انقر على', 'الإعدادات والمزيد', 'في أعلى النافذة، ثم الإعدادات.'),
        s('اختر', 'صفحة البدء والصفحة الرئيسية وعلامة التبويب الجديدة', '.'),
        s('ضمن «عند بدء تشغيل Edge»، اختر «فتح هذه الصفحات» وأضف', 'lostland.com', '.'),
      ],
      startSafari: [
        s('اختر', 'Safari ← الإعدادات', '، ثم انقر على «عام».'),
        s('في حقل «الصفحة الرئيسية»، اكتب', 'lostland.com', '.'),
        s('اجعل «تُفتح النوافذ الجديدة بـ» على', 'الصفحة الرئيسية', '.'),
      ],
      startFirefox: [
        s('انقر على', 'القائمة', 'في أعلى النافذة، ثم الإعدادات.'),
        s('في', 'الصفحة الرئيسية وبدء التشغيل', '، اجعل «النوافذ الجديدة» على «عناوين مخصصة…».'),
        s('انقر على «اختيار موقع معيّن» واكتب', 'lostland.com', '.'),
      ],
      startAndroid: [
        s('اضغط على', 'القائمة', 'في أعلى الشاشة، ثم الإعدادات.'),
        s('ضمن «متقدّمة»، اضغط على', 'الصفحة الرئيسية', '.'),
        s('اختر صفحة مخصصة واكتب', 'lostland.com', '.'),
      ],
    },
  },

  hi: {
    open: 'Lostland को ऐप की तरह इंस्टॉल करें',
    hide: 'छिपाएँ',
    modeInstall: 'ऐप की तरह इंस्टॉल करें',
    modeStart: 'शुरुआती पेज बनाएँ',
    leads: {
      install: {
        ios: 'इस ऐप को अपनी होम स्क्रीन पर रखें',
        android: 'इस ऐप को अपनी होम स्क्रीन पर रखें',
        laptop: 'इस ऐप को अपने लैपटॉप पर रखें',
      },
      start: {
        ios: 'Lostland को बस एक टैप दूर रखें',
        android: 'Lostland को Chrome का होमपेज बनाएँ',
        laptop: 'हर बार ब्राउज़र खुलने पर Lostland खोलें',
      },
    },
    laptop: 'लैपटॉप',
    chooseWhat: 'चुनें कि क्या सेट करना है',
    chooseDevice: 'अपना डिवाइस चुनें',
    chooseBrowser: 'अपना ब्राउज़र चुनें',
    startNone:
      'iPhone और iPad पर Safari और Chrome आपके चुने हुए पेज से नहीं खुल सकते — इसकी जगह होम स्क्रीन वाला आइकन इस्तेमाल करें।',
    showMeHow: 'तरीका दिखाएँ',
    note: 'आपकी प्रगति और सेटिंग्स इसी डिवाइस पर सहेजी जाती हैं।',
    chromeOrEdge: 'Chrome या Edge',
    safariMac: 'Mac पर Safari',
    steps: {
      iosSafari: [
        s('टूलबार में', 'Share', 'पर टैप करें।'),
        s('नीचे स्क्रॉल करके', 'Add to Home Screen', 'चुनें।'),
        s('', 'Add', 'पर टैप करें — Lostland आपकी होम स्क्रीन पर आ जाएगा।'),
      ],
      androidChrome: [
        s('ऊपर दाईं ओर', 'मेनू', 'पर टैप करें।'),
        s('', 'Add to Home screen', '(या “Install app”) चुनें।'),
        s('', 'Install', 'पर टैप करें — Lostland आपकी होम स्क्रीन पर आ जाएगा।'),
      ],
      laptopChrome: [
        s('पता बार के दाएँ सिरे पर', 'Install', 'पर क्लिक करें।'),
        s('', 'Install', 'पर क्लिक करें — Lostland ऐप की तरह अपनी अलग विंडो में खुलेगा।'),
      ],
      laptopSafari: [
        s('', 'File → Add to Dock', 'चुनें।'),
        s('', 'Add', 'पर क्लिक करें — Lostland ऐप की तरह आपके Dock से खुलेगा।'),
      ],
      startChrome: [
        s('ऊपर दाईं ओर', 'मेनू', 'पर क्लिक करें, फिर Settings।'),
        s('', 'On startup', 'में “Open a specific page or set of pages” चुनें।'),
        s('“Add a new page” पर क्लिक करें,', 'lostland.com', 'लिखें और “Add” पर क्लिक करें।'),
      ],
      startEdge: [
        s('ऊपर दाईं ओर', 'Settings and more', 'पर क्लिक करें, फिर Settings।'),
        s('', 'Start, home, and new tab page', 'चुनें।'),
        s('“On startup” में “Open custom sites” चुनें और', 'lostland.com', 'जोड़ें।'),
      ],
      startSafari: [
        s('', 'Safari → Settings', 'चुनें, फिर General पर क्लिक करें।'),
        s('Homepage वाले खाने में', 'lostland.com', 'लिखें।'),
        s('“New windows open with” को', 'Homepage', 'पर सेट करें।'),
      ],
      startFirefox: [
        s('ऊपर दाईं ओर', 'मेनू', 'पर क्लिक करें, फिर Settings।'),
        s('', 'Home and startup', 'में “New windows” को “Custom URLs…” पर सेट करें।'),
        s('“Choose a specific site” पर क्लिक करें और', 'lostland.com', 'लिखें।'),
      ],
      startAndroid: [
        s('ऊपर दाईं ओर', 'मेनू', 'पर टैप करें, फिर Settings।'),
        s('“Advanced” में', 'Homepage', 'पर टैप करें।'),
        s('कोई कस्टम पेज चुनें और', 'lostland.com', 'लिखें।'),
      ],
    },
  },

  sr: {
    open: 'Instalirajte Lostland kao aplikaciju',
    hide: 'Sakrij',
    modeInstall: 'Instaliraj kao aplikaciju',
    modeStart: 'Početna stranica',
    leads: {
      install: {
        ios: 'Sačuvajte ovu aplikaciju na početnom ekranu',
        android: 'Sačuvajte ovu aplikaciju na početnom ekranu',
        laptop: 'Sačuvajte ovu aplikaciju na laptopu',
      },
      start: {
        ios: 'Neka Lostland bude na dodir',
        android: 'Postavite Lostland kao početnu stranicu u Chrome-u',
        laptop: 'Otvarajte Lostland svaki put kad se pregledač pokrene',
      },
    },
    laptop: 'Laptop',
    chooseWhat: 'Izaberite šta podešavate',
    chooseDevice: 'Izaberite uređaj',
    chooseBrowser: 'Izaberite pregledač',
    startNone:
      'Safari i Chrome na iPhone-u i iPad-u ne mogu da se otvore na stranici koju izaberete — umesto toga koristite ikonu na početnom ekranu.',
    showMeHow: 'Pokaži mi kako',
    note: 'Vaš napredak i podešavanja čuvaju se na ovom uređaju.',
    chromeOrEdge: 'Chrome ili Edge',
    safariMac: 'Safari na Mac-u',
    steps: {
      iosSafari: [
        s('Dodirnite', 'Share', 'na traci s alatkama.'),
        s('Pomerite nadole i izaberite', 'Add to Home Screen', '.'),
        s('Dodirnite', 'Add', '— Lostland se pojavljuje na početnom ekranu.'),
      ],
      androidChrome: [
        s('Dodirnite', 'meni', 'gore desno.'),
        s('Izaberite', 'Add to Home screen', '(ili „Install app”).'),
        s('Dodirnite', 'Install', '— Lostland se pojavljuje na početnom ekranu.'),
      ],
      laptopChrome: [
        s('Kliknite na', 'Install', 'na desnom kraju adresne trake.'),
        s('Kliknite na', 'Install', '— Lostland se otvara u svom prozoru, kao aplikacija.'),
      ],
      laptopSafari: [
        s('Izaberite', 'File → Add to Dock', '.'),
        s('Kliknite na', 'Add', '— Lostland se otvara iz Dock-a, kao aplikacija.'),
      ],
      startChrome: [
        s('Kliknite na', 'meni', 'gore desno, pa na Settings.'),
        s('U delu', 'On startup', 'izaberite „Open a specific page or set of pages”.'),
        s('Kliknite na „Add a new page”, upišite', 'lostland.com', 'i kliknite na „Add”.'),
      ],
      startEdge: [
        s('Kliknite na', 'Settings and more', 'gore desno, pa na Settings.'),
        s('Izaberite', 'Start, home, and new tab page', '.'),
        s('U delu „On startup” izaberite „Open custom sites” i dodajte', 'lostland.com', '.'),
      ],
      startSafari: [
        s('Izaberite', 'Safari → Settings', ', pa kliknite na General.'),
        s('U polje Homepage upišite', 'lostland.com', '.'),
        s('Postavite „New windows open with” na', 'Homepage', '.'),
      ],
      startFirefox: [
        s('Kliknite na', 'meni', 'gore desno, pa na Settings.'),
        s('U delu', 'Home and startup', 'postavite „New windows” na „Custom URLs…”.'),
        s('Kliknite na „Choose a specific site” i upišite', 'lostland.com', '.'),
      ],
      startAndroid: [
        s('Dodirnite', 'meni', 'gore desno, pa Settings.'),
        s('U delu „Advanced” dodirnite', 'Homepage', '.'),
        s('Izaberite prilagođenu stranicu i upišite', 'lostland.com', '.'),
      ],
    },
  },
};
