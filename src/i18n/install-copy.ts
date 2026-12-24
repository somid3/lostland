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
  /** The two footer buttons; each opens its own steps. */
  modeInstall: string;
  modeStart: string;
  /** The line over the device toggle: what the steps below will do. */
  leads: { install: Record<Os, string>; start: Record<Os, string> };
  /** The third device tab ("Laptop"); iPhone / iPad and Android are names. */
  laptop: string;
  /** Names the pair of footer buttons for screen readers. */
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
    modeInstall: 'Install as an app',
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
  zh: {
    "modeInstall": "安装为应用",
    "modeStart": "设为起始页",
    "leads": {
      "install": {
        "ios": "把这个应用保存到主屏幕",
        "android": "把这个应用保存到主屏幕",
        "laptop": "把这个应用保存到笔记本电脑"
      },
      "start": {
        "ios": "让 Lostland 一点即达",
        "android": "把 Lostland 设为 Chrome 主页",
        "laptop": "每次启动浏览器时打开 Lostland"
      }
    },
    "laptop": "笔记本电脑",
    "chooseWhat": "选择要设置的内容",
    "chooseDevice": "选择你的设备",
    "chooseBrowser": "选择你的浏览器",
    "startNone": "iPhone 和 iPad 上的 Safari 与 Chrome 无法设置打开时显示指定网页，请改用主屏幕图标。",
    "showMeHow": "看看怎么做",
    "note": "你的进度和设置保存在本设备上。",
    "chromeOrEdge": "Chrome 或 Edge",
    "safariMac": "Mac 上的 Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "点按工具栏中的",
          "strong": "分享",
          "post": "。"
        },
        {
          "pre": "向下滚动并选择",
          "strong": "添加到主屏幕",
          "post": "。"
        },
        {
          "pre": "点按",
          "strong": "添加",
          "post": "，Lostland 就出现在主屏幕上了。"
        }
      ],
      "androidChrome": [
        {
          "pre": "点按右上角的",
          "strong": "菜单",
          "post": "。"
        },
        {
          "pre": "选择",
          "strong": "添加到主屏幕",
          "post": "（或“安装应用”）。"
        },
        {
          "pre": "点按",
          "strong": "安装",
          "post": "，Lostland 就出现在主屏幕上了。"
        }
      ],
      "laptopChrome": [
        {
          "pre": "点击地址栏右端的",
          "strong": "安装",
          "post": "。"
        },
        {
          "pre": "点击",
          "strong": "安装",
          "post": "，Lostland 会像应用一样在独立窗口中打开。"
        }
      ],
      "laptopSafari": [
        {
          "pre": "选择",
          "strong": "文件 → 添加到程序坞",
          "post": "。"
        },
        {
          "pre": "点击",
          "strong": "添加",
          "post": "，之后可从程序坞像应用一样打开 Lostland。"
        }
      ],
      "startChrome": [
        {
          "pre": "点击右上角的",
          "strong": "菜单",
          "post": "，然后选择“设置”。"
        },
        {
          "pre": "在",
          "strong": "启动时",
          "post": "下选择“打开特定网页或一组网页”。"
        },
        {
          "pre": "点击“添加新网页”，输入",
          "strong": "lostland.com",
          "post": "，再点击“添加”。"
        }
      ],
      "startEdge": [
        {
          "pre": "点击右上角的",
          "strong": "设置及其他",
          "post": "，然后选择“设置”。"
        },
        {
          "pre": "选择",
          "strong": "开始、主页和新建标签页",
          "post": "。"
        },
        {
          "pre": "在“Microsoft Edge 启动时”下选择“打开以下页面”，并添加",
          "strong": "lostland.com",
          "post": "。"
        }
      ],
      "startSafari": [
        {
          "pre": "选择",
          "strong": "Safari 浏览器 → 设置",
          "post": "，然后点击“通用”。"
        },
        {
          "pre": "在“主页”栏中输入",
          "strong": "lostland.com",
          "post": "。"
        },
        {
          "pre": "将“新窗口打开方式”设为",
          "strong": "主页",
          "post": "。"
        }
      ],
      "startFirefox": [
        {
          "pre": "点击右上角的",
          "strong": "菜单",
          "post": "，然后选择“设置”。"
        },
        {
          "pre": "在",
          "strong": "主页和启动",
          "post": "中，将“新窗口”设为“自定义网址…”。"
        },
        {
          "pre": "点击“选择特定网站”，并输入",
          "strong": "lostland.com",
          "post": "。"
        }
      ],
      "startAndroid": [
        {
          "pre": "点按右上角的",
          "strong": "菜单",
          "post": "，然后选择“设置”。"
        },
        {
          "pre": "在“高级”下点按",
          "strong": "主页",
          "post": "。"
        },
        {
          "pre": "选择自定义网页，并输入",
          "strong": "lostland.com",
          "post": "。"
        }
      ]
    }
  },
  fr: {
    "modeInstall": "Installer l’application",
    "modeStart": "Page de démarrage",
    "leads": {
      "install": {
        "ios": "Enregistrez cette application sur votre écran d’accueil",
        "android": "Enregistrez cette application sur votre écran d’accueil",
        "laptop": "Enregistrez cette application sur votre ordinateur"
      },
      "start": {
        "ios": "Gardez Lostland à portée de doigt",
        "android": "Faites de Lostland la page d’accueil de Chrome",
        "laptop": "Ouvrez Lostland à chaque démarrage de votre navigateur"
      }
    },
    "laptop": "Ordinateur",
    "chooseWhat": "Choisissez ce qu’il faut configurer",
    "chooseDevice": "Choisissez votre appareil",
    "chooseBrowser": "Choisissez votre navigateur",
    "startNone": "Safari et Chrome sur iPhone et iPad ne peuvent pas s’ouvrir sur une page de votre choix : utilisez plutôt l’icône de l’écran d’accueil.",
    "showMeHow": "Montrez-moi comment",
    "note": "Votre progression et vos réglages sont enregistrés sur cet appareil.",
    "chromeOrEdge": "Chrome ou Edge",
    "safariMac": "Safari sur un Mac",
    "steps": {
      "iosSafari": [
        {
          "pre": "Touchez",
          "strong": "Partager",
          "post": "dans la barre d’outils."
        },
        {
          "pre": "Faites défiler et choisissez",
          "strong": "Sur l’écran d’accueil",
          "post": "."
        },
        {
          "pre": "Touchez",
          "strong": "Ajouter",
          "post": "— Lostland arrive sur votre écran d’accueil."
        }
      ],
      "androidChrome": [
        {
          "pre": "Touchez le",
          "strong": "menu",
          "post": "en haut à droite."
        },
        {
          "pre": "Choisissez",
          "strong": "Ajouter à l’écran d’accueil",
          "post": "(ou « Installer l’application »)."
        },
        {
          "pre": "Touchez",
          "strong": "Installer",
          "post": "— Lostland arrive sur votre écran d’accueil."
        }
      ],
      "laptopChrome": [
        {
          "pre": "Cliquez sur",
          "strong": "Installer",
          "post": "à droite de la barre d’adresse."
        },
        {
          "pre": "Cliquez sur",
          "strong": "Installer",
          "post": "— Lostland s’ouvre dans sa propre fenêtre, comme une application."
        }
      ],
      "laptopSafari": [
        {
          "pre": "Choisissez",
          "strong": "Fichier → Ajouter au Dock",
          "post": "."
        },
        {
          "pre": "Cliquez sur",
          "strong": "Ajouter",
          "post": "— Lostland s’ouvre depuis votre Dock, comme une application."
        }
      ],
      "startChrome": [
        {
          "pre": "Cliquez sur le",
          "strong": "menu",
          "post": "en haut à droite, puis sur Paramètres."
        },
        {
          "pre": "Sous",
          "strong": "Au démarrage",
          "post": ", choisissez « Ouvrir une page ou un ensemble de pages spécifiques »."
        },
        {
          "pre": "Cliquez sur « Ajouter une page », saisissez",
          "strong": "lostland.com",
          "post": "et cliquez sur « Ajouter »."
        }
      ],
      "startEdge": [
        {
          "pre": "Cliquez sur",
          "strong": "Paramètres et plus",
          "post": "en haut à droite, puis sur Paramètres."
        },
        {
          "pre": "Choisissez",
          "strong": "Démarrage, accueil et nouveaux onglets",
          "post": "."
        },
        {
          "pre": "Sous « Au démarrage d’Edge », choisissez « Ouvrir ces pages » et ajoutez",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startSafari": [
        {
          "pre": "Choisissez",
          "strong": "Safari → Réglages",
          "post": ", puis cliquez sur Général."
        },
        {
          "pre": "Dans le champ Page d’accueil, saisissez",
          "strong": "lostland.com",
          "post": "."
        },
        {
          "pre": "Réglez « Les nouvelles fenêtres s’ouvrent avec » sur",
          "strong": "Page d’accueil",
          "post": "."
        }
      ],
      "startFirefox": [
        {
          "pre": "Cliquez sur le",
          "strong": "menu",
          "post": "en haut à droite, puis sur Paramètres."
        },
        {
          "pre": "Dans",
          "strong": "Accueil",
          "post": ", réglez « Nouvelles fenêtres » sur « Adresses web personnalisées… »."
        },
        {
          "pre": "Cliquez sur « Choisir un site » et saisissez",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startAndroid": [
        {
          "pre": "Touchez le",
          "strong": "menu",
          "post": "en haut à droite, puis sur Paramètres."
        },
        {
          "pre": "Sous « Avancé », touchez",
          "strong": "Page d’accueil",
          "post": "."
        },
        {
          "pre": "Choisissez une page personnalisée et saisissez",
          "strong": "lostland.com",
          "post": "."
        }
      ]
    }
  },
  ur: {
    "modeInstall": "ایپ کے طور پر انسٹال کریں",
    "modeStart": "ابتدائی صفحہ بنائیں",
    "leads": {
      "install": {
        "ios": "اس ایپ کو اپنی ہوم اسکرین پر محفوظ کیجیے",
        "android": "اس ایپ کو اپنی ہوم اسکرین پر محفوظ کیجیے",
        "laptop": "اس ایپ کو اپنے لیپ ٹاپ پر محفوظ کیجیے"
      },
      "start": {
        "ios": "Lostland کو بس ایک ٹیپ کی دوری پر رکھیے",
        "android": "Lostland کو Chrome کا ہوم پیج بنائیے",
        "laptop": "براؤزر کھلتے ہی ہر بار Lostland کھولیے"
      }
    },
    "laptop": "لیپ ٹاپ",
    "chooseWhat": "منتخب کیجیے کہ کیا ترتیب دینا ہے",
    "chooseDevice": "اپنا آلہ منتخب کیجیے",
    "chooseBrowser": "اپنا براؤزر منتخب کیجیے",
    "startNone": "iPhone اور iPad پر Safari اور Chrome آپ کے چنے ہوئے صفحے پر نہیں کھل سکتے — اس کے بجائے ہوم اسکرین کا آئیکن استعمال کیجیے۔",
    "showMeHow": "طریقہ دکھائیں",
    "note": "آپ کی پیش رفت اور ترتیبات اسی آلے پر محفوظ ہوتی ہیں۔",
    "chromeOrEdge": "Chrome یا Edge",
    "safariMac": "Mac پر Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "ٹول بار میں",
          "strong": "Share",
          "post": "پر ٹیپ کیجیے۔"
        },
        {
          "pre": "نیچے اسکرول کر کے",
          "strong": "Add to Home Screen",
          "post": "منتخب کیجیے۔"
        },
        {
          "pre": "آخر میں",
          "strong": "Add",
          "post": "پر ٹیپ کیجیے — Lostland آپ کی ہوم اسکرین پر آ جائے گا۔"
        }
      ],
      "androidChrome": [
        {
          "pre": "اوپر دائیں جانب",
          "strong": "مینو",
          "post": "پر ٹیپ کیجیے۔"
        },
        {
          "pre": "فہرست سے",
          "strong": "Add to Home screen",
          "post": "(یا “Install app”) منتخب کیجیے۔"
        },
        {
          "pre": "پھر",
          "strong": "Install",
          "post": "پر ٹیپ کیجیے — Lostland آپ کی ہوم اسکرین پر آ جائے گا۔"
        }
      ],
      "laptopChrome": [
        {
          "pre": "ایڈریس بار کے دائیں سرے پر",
          "strong": "Install",
          "post": "پر کلک کیجیے۔"
        },
        {
          "pre": "پھر",
          "strong": "Install",
          "post": "پر کلک کیجیے — Lostland ایپ کی طرح اپنی ونڈو میں کھلے گا۔"
        }
      ],
      "laptopSafari": [
        {
          "pre": "مینو سے",
          "strong": "File → Add to Dock",
          "post": "منتخب کیجیے۔"
        },
        {
          "pre": "پھر",
          "strong": "Add",
          "post": "پر کلک کیجیے — Lostland ایپ کی طرح آپ کے Dock سے کھلے گا۔"
        }
      ],
      "startChrome": [
        {
          "pre": "اوپر دائیں جانب",
          "strong": "مینو",
          "post": "پر کلک کیجیے، پھر Settings۔"
        },
        {
          "pre": "وہاں",
          "strong": "On startup",
          "post": "کے تحت “Open a specific page or set of pages” منتخب کیجیے۔"
        },
        {
          "pre": "“Add a new page” پر کلک کیجیے،",
          "strong": "lostland.com",
          "post": "لکھیے اور “Add” پر کلک کیجیے۔"
        }
      ],
      "startEdge": [
        {
          "pre": "اوپر دائیں جانب",
          "strong": "Settings and more",
          "post": "پر کلک کیجیے، پھر Settings۔"
        },
        {
          "pre": "پھر",
          "strong": "Start, home, and new tab page",
          "post": "منتخب کیجیے۔"
        },
        {
          "pre": "“On startup” کے تحت “Open custom sites” منتخب کر کے",
          "strong": "lostland.com",
          "post": "شامل کیجیے۔"
        }
      ],
      "startSafari": [
        {
          "pre": "مینو سے",
          "strong": "Safari → Settings",
          "post": "منتخب کیجیے، پھر General پر کلک کیجیے۔"
        },
        {
          "pre": "Homepage کے خانے میں",
          "strong": "lostland.com",
          "post": "لکھیے۔"
        },
        {
          "pre": "“New windows open with” کو",
          "strong": "Homepage",
          "post": "پر سیٹ کیجیے۔"
        }
      ],
      "startFirefox": [
        {
          "pre": "اوپر دائیں جانب",
          "strong": "مینو",
          "post": "پر کلک کیجیے، پھر Settings۔"
        },
        {
          "pre": "وہاں",
          "strong": "Home and startup",
          "post": "میں “New windows” کو “Custom URLs…” پر سیٹ کیجیے۔"
        },
        {
          "pre": "“Choose a specific site” پر کلک کیجیے اور",
          "strong": "lostland.com",
          "post": "لکھیے۔"
        }
      ],
      "startAndroid": [
        {
          "pre": "اوپر دائیں جانب",
          "strong": "مینو",
          "post": "پر ٹیپ کیجیے، پھر Settings۔"
        },
        {
          "pre": "“Advanced” کے تحت",
          "strong": "Homepage",
          "post": "پر ٹیپ کیجیے۔"
        },
        {
          "pre": "اپنی مرضی کا صفحہ منتخب کیجیے اور",
          "strong": "lostland.com",
          "post": "لکھیے۔"
        }
      ]
    }
  },
  ru: {
    "modeInstall": "Установить как приложение",
    "modeStart": "Сделать стартовой страницей",
    "leads": {
      "install": {
        "ios": "Сохраните это приложение на экране «Домой»",
        "android": "Сохраните это приложение на главном экране",
        "laptop": "Сохраните это приложение на ноутбуке"
      },
      "start": {
        "ios": "Пусть Lostland будет в одном касании",
        "android": "Сделайте Lostland главной страницей Chrome",
        "laptop": "Открывайте Lostland при каждом запуске браузера"
      }
    },
    "laptop": "Ноутбук",
    "chooseWhat": "Выберите, что настроить",
    "chooseDevice": "Выберите устройство",
    "chooseBrowser": "Выберите браузер",
    "startNone": "Safari и Chrome на iPhone и iPad не умеют открываться на выбранной вами странице — вместо этого добавьте значок на экран «Домой».",
    "showMeHow": "Показать как",
    "note": "Ваш прогресс и настройки сохраняются на этом устройстве.",
    "chromeOrEdge": "Chrome или Edge",
    "safariMac": "Safari на Mac",
    "steps": {
      "iosSafari": [
        {
          "pre": "Нажмите",
          "strong": "Поделиться",
          "post": "на панели инструментов."
        },
        {
          "pre": "Прокрутите вниз и выберите",
          "strong": "На экран «Домой»",
          "post": "."
        },
        {
          "pre": "Нажмите",
          "strong": "Добавить",
          "post": "— Lostland появится на экране «Домой»."
        }
      ],
      "androidChrome": [
        {
          "pre": "Нажмите на",
          "strong": "меню",
          "post": "справа вверху."
        },
        {
          "pre": "Выберите",
          "strong": "Добавить на главный экран",
          "post": "(или «Установить приложение»)."
        },
        {
          "pre": "Нажмите",
          "strong": "Установить",
          "post": "— Lostland появится на главном экране."
        }
      ],
      "laptopChrome": [
        {
          "pre": "Нажмите",
          "strong": "Установить",
          "post": "у правого края адресной строки."
        },
        {
          "pre": "Нажмите",
          "strong": "Установить",
          "post": "— Lostland откроется в отдельном окне, как приложение."
        }
      ],
      "laptopSafari": [
        {
          "pre": "Выберите",
          "strong": "Файл → Добавить в Dock",
          "post": "."
        },
        {
          "pre": "Нажмите",
          "strong": "Добавить",
          "post": "— Lostland будет открываться из Dock, как приложение."
        }
      ],
      "startChrome": [
        {
          "pre": "Нажмите на",
          "strong": "меню",
          "post": "справа вверху, затем «Настройки»."
        },
        {
          "pre": "В разделе",
          "strong": "Запуск Chrome",
          "post": "выберите «Заданные страницы»."
        },
        {
          "pre": "Нажмите «Добавить страницу», введите",
          "strong": "lostland.com",
          "post": "и нажмите «Добавить»."
        }
      ],
      "startEdge": [
        {
          "pre": "Нажмите",
          "strong": "Настройки и прочее",
          "post": "справа вверху, затем «Настройки»."
        },
        {
          "pre": "Выберите",
          "strong": "Запуск, домашняя страница и новые вкладки",
          "post": "."
        },
        {
          "pre": "В разделе «При запуске» выберите «Открывать пользовательские сайты» и добавьте",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startSafari": [
        {
          "pre": "Выберите",
          "strong": "Safari → Настройки",
          "post": ", затем нажмите «Основные»."
        },
        {
          "pre": "В поле «Домашняя страница» введите",
          "strong": "lostland.com",
          "post": "."
        },
        {
          "pre": "Для параметра «В новых окнах открывать» выберите",
          "strong": "Домашнюю страницу",
          "post": "."
        }
      ],
      "startFirefox": [
        {
          "pre": "Нажмите на",
          "strong": "меню",
          "post": "справа вверху, затем «Настройки»."
        },
        {
          "pre": "В разделе",
          "strong": "Home and startup",
          "post": "для «New windows» выберите «Custom URLs…»."
        },
        {
          "pre": "Нажмите «Choose a specific site» и введите",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startAndroid": [
        {
          "pre": "Нажмите на",
          "strong": "меню",
          "post": "справа вверху, затем «Настройки»."
        },
        {
          "pre": "В разделе «Дополнительные» нажмите",
          "strong": "Главная страница",
          "post": "."
        },
        {
          "pre": "Выберите свою страницу и введите",
          "strong": "lostland.com",
          "post": "."
        }
      ]
    }
  },
  bn: {
    "modeInstall": "অ্যাপ হিসেবে ইনস্টল করুন",
    "modeStart": "শুরুর পাতা বানান",
    "leads": {
      "install": {
        "ios": "এই অ্যাপটি আপনার হোম স্ক্রিনে রাখুন",
        "android": "এই অ্যাপটি আপনার হোম স্ক্রিনে রাখুন",
        "laptop": "এই অ্যাপটি আপনার ল্যাপটপে রাখুন"
      },
      "start": {
        "ios": "Lostland রাখুন এক ট্যাপ দূরে",
        "android": "Lostland-কে Chrome-এর হোমপেজ করুন",
        "laptop": "ব্রাউজার চালু হলেই Lostland খুলুক"
      }
    },
    "laptop": "ল্যাপটপ",
    "chooseWhat": "কী সেট আপ করবেন, বেছে নিন",
    "chooseDevice": "আপনার ডিভাইস বেছে নিন",
    "chooseBrowser": "আপনার ব্রাউজার বেছে নিন",
    "startNone": "iPhone ও iPad-এ Safari ও Chrome আপনার বেছে নেওয়া কোনো পাতা দিয়ে খুলতে পারে না — এর বদলে হোম স্ক্রিনের আইকন ব্যবহার করুন।",
    "showMeHow": "কীভাবে করব দেখান",
    "note": "আপনার অগ্রগতি ও সেটিংস এই ডিভাইসেই সংরক্ষিত থাকে।",
    "chromeOrEdge": "Chrome বা Edge",
    "safariMac": "Mac-এ Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "টুলবারে",
          "strong": "শেয়ার",
          "post": "-এ ট্যাপ করুন।"
        },
        {
          "pre": "নিচে স্ক্রল করে",
          "strong": "হোম স্ক্রিনে যোগ করুন",
          "post": "বেছে নিন।"
        },
        {
          "pre": "এবার",
          "strong": "যোগ করুন",
          "post": "-এ ট্যাপ করুন — Lostland আপনার হোম স্ক্রিনে চলে আসবে।"
        }
      ],
      "androidChrome": [
        {
          "pre": "ওপরে ডান দিকের",
          "strong": "মেনু",
          "post": "-তে ট্যাপ করুন।"
        },
        {
          "pre": "তালিকা থেকে",
          "strong": "হোম স্ক্রিনে যোগ করুন",
          "post": "বেছে নিন (অথবা “অ্যাপ ইনস্টল করুন”)।"
        },
        {
          "pre": "এবার",
          "strong": "ইনস্টল করুন",
          "post": "-এ ট্যাপ করুন — Lostland আপনার হোম স্ক্রিনে চলে আসবে।"
        }
      ],
      "laptopChrome": [
        {
          "pre": "অ্যাড্রেস বারের ডান প্রান্তে",
          "strong": "ইনস্টল করুন",
          "post": "-এ ক্লিক করুন।"
        },
        {
          "pre": "এবার",
          "strong": "ইনস্টল করুন",
          "post": "-এ ক্লিক করুন — Lostland অ্যাপের মতো নিজস্ব উইন্ডোতে খুলবে।"
        }
      ],
      "laptopSafari": [
        {
          "pre": "মেনু থেকে",
          "strong": "File → Add to Dock",
          "post": "বেছে নিন।"
        },
        {
          "pre": "এবার",
          "strong": "Add",
          "post": "-এ ক্লিক করুন — Lostland অ্যাপের মতো আপনার Dock থেকে খুলবে।"
        }
      ],
      "startChrome": [
        {
          "pre": "ওপরে ডান দিকের",
          "strong": "মেনু",
          "post": "-তে ক্লিক করুন, তারপর সেটিংস।"
        },
        {
          "pre": "সেখানে",
          "strong": "চালু হওয়ার সময়",
          "post": "-এর নিচে “নির্দিষ্ট কোনো পৃষ্ঠা বা একাধিক পৃষ্ঠা খুলুন” বেছে নিন।"
        },
        {
          "pre": "“নতুন পৃষ্ঠা যোগ করুন”-এ ক্লিক করুন,",
          "strong": "lostland.com",
          "post": "লিখুন এবং “যোগ করুন”-এ ক্লিক করুন।"
        }
      ],
      "startEdge": [
        {
          "pre": "ওপরে ডান দিকে",
          "strong": "Settings and more",
          "post": "-এ ক্লিক করুন, তারপর সেটিংস।"
        },
        {
          "pre": "এবার",
          "strong": "Start, home, and new tab page",
          "post": "বেছে নিন।"
        },
        {
          "pre": "“On startup”-এর নিচে “Open custom sites” বেছে নিয়ে",
          "strong": "lostland.com",
          "post": "যোগ করুন।"
        }
      ],
      "startSafari": [
        {
          "pre": "মেনু থেকে",
          "strong": "Safari → Settings",
          "post": "বেছে নিন, তারপর General-এ ক্লিক করুন।"
        },
        {
          "pre": "Homepage ঘরে",
          "strong": "lostland.com",
          "post": "লিখুন।"
        },
        {
          "pre": "“New windows open with”-এ",
          "strong": "Homepage",
          "post": "বেছে নিন।"
        }
      ],
      "startFirefox": [
        {
          "pre": "ওপরে ডান দিকের",
          "strong": "মেনু",
          "post": "-তে ক্লিক করুন, তারপর সেটিংস।"
        },
        {
          "pre": "সেখানে",
          "strong": "Home and startup",
          "post": "অংশে “New windows”-কে “Custom URLs…” করুন।"
        },
        {
          "pre": "“Choose a specific site”-এ ক্লিক করে",
          "strong": "lostland.com",
          "post": "লিখুন।"
        }
      ],
      "startAndroid": [
        {
          "pre": "ওপরে ডান দিকের",
          "strong": "মেনু",
          "post": "-তে ট্যাপ করুন, তারপর সেটিংস।"
        },
        {
          "pre": "“উন্নত”-এর নিচে",
          "strong": "হোমপেজ",
          "post": "-এ ট্যাপ করুন।"
        },
        {
          "pre": "কাস্টম পৃষ্ঠা বেছে নিয়ে",
          "strong": "lostland.com",
          "post": "লিখুন।"
        }
      ]
    }
  },
  id: {
    "modeInstall": "Pasang sebagai aplikasi",
    "modeStart": "Jadikan halaman awal",
    "leads": {
      "install": {
        "ios": "Simpan aplikasi ini ke layar utama Anda",
        "android": "Simpan aplikasi ini ke layar utama Anda",
        "laptop": "Simpan aplikasi ini ke laptop Anda"
      },
      "start": {
        "ios": "Lostland hanya sejauh satu ketukan",
        "android": "Jadikan Lostland beranda Chrome",
        "laptop": "Buka Lostland setiap kali peramban dimulai"
      }
    },
    "laptop": "Laptop",
    "chooseWhat": "Pilih yang ingin disiapkan",
    "chooseDevice": "Pilih perangkat Anda",
    "chooseBrowser": "Pilih peramban Anda",
    "startNone": "Safari dan Chrome di iPhone dan iPad tidak bisa dibuka langsung ke halaman pilihan Anda — gunakan ikon di layar utama saja.",
    "showMeHow": "Tunjukkan caranya",
    "note": "Kemajuan dan pengaturan Anda disimpan di perangkat ini.",
    "chromeOrEdge": "Chrome atau Edge",
    "safariMac": "Safari di Mac",
    "steps": {
      "iosSafari": [
        {
          "pre": "Ketuk",
          "strong": "Bagikan",
          "post": "di bilah alat."
        },
        {
          "pre": "Gulir ke bawah dan pilih",
          "strong": "Tambah ke Layar Utama",
          "post": "."
        },
        {
          "pre": "Ketuk",
          "strong": "Tambah",
          "post": "— Lostland muncul di layar utama Anda."
        }
      ],
      "androidChrome": [
        {
          "pre": "Ketuk",
          "strong": "menu",
          "post": "di kanan atas."
        },
        {
          "pre": "Pilih",
          "strong": "Tambahkan ke layar utama",
          "post": "(atau “Instal aplikasi”)."
        },
        {
          "pre": "Ketuk",
          "strong": "Instal",
          "post": "— Lostland muncul di layar utama Anda."
        }
      ],
      "laptopChrome": [
        {
          "pre": "Klik",
          "strong": "Instal",
          "post": "di ujung kanan bilah alamat."
        },
        {
          "pre": "Klik",
          "strong": "Instal",
          "post": "— Lostland terbuka di jendelanya sendiri, seperti aplikasi."
        }
      ],
      "laptopSafari": [
        {
          "pre": "Pilih",
          "strong": "File → Add to Dock",
          "post": "."
        },
        {
          "pre": "Klik",
          "strong": "Add",
          "post": "— Lostland bisa dibuka dari Dock, seperti aplikasi."
        }
      ],
      "startChrome": [
        {
          "pre": "Klik",
          "strong": "menu",
          "post": "di kanan atas, lalu Setelan."
        },
        {
          "pre": "Di bagian",
          "strong": "Saat memulai",
          "post": ", pilih “Buka halaman atau set halaman tertentu”."
        },
        {
          "pre": "Klik “Tambahkan halaman baru”, ketik",
          "strong": "lostland.com",
          "post": "lalu klik “Tambahkan”."
        }
      ],
      "startEdge": [
        {
          "pre": "Klik",
          "strong": "Setelan dan lainnya",
          "post": "di kanan atas, lalu Setelan."
        },
        {
          "pre": "Pilih",
          "strong": "Mulai, beranda, dan halaman tab baru",
          "post": "."
        },
        {
          "pre": "Di bagian “Saat memulai”, pilih “Buka situs kustom” lalu tambahkan",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startSafari": [
        {
          "pre": "Pilih",
          "strong": "Safari → Settings",
          "post": ", lalu klik General."
        },
        {
          "pre": "Di kolom Homepage, ketik",
          "strong": "lostland.com",
          "post": "."
        },
        {
          "pre": "Atur “New windows open with” ke",
          "strong": "Homepage",
          "post": "."
        }
      ],
      "startFirefox": [
        {
          "pre": "Klik",
          "strong": "menu",
          "post": "di kanan atas, lalu Pengaturan."
        },
        {
          "pre": "Di bagian",
          "strong": "Home and startup",
          "post": ", atur “New windows” ke “Custom URLs…”."
        },
        {
          "pre": "Klik “Choose a specific site” dan ketik",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startAndroid": [
        {
          "pre": "Ketuk",
          "strong": "menu",
          "post": "di kanan atas, lalu Setelan."
        },
        {
          "pre": "Di bagian “Lanjutan”, ketuk",
          "strong": "Halaman beranda",
          "post": "."
        },
        {
          "pre": "Pilih halaman kustom dan ketik",
          "strong": "lostland.com",
          "post": "."
        }
      ]
    }
  },
  de: {
    "modeInstall": "Als App installieren",
    "modeStart": "Als Startseite",
    "leads": {
      "install": {
        "ios": "App zum Home-Bildschirm hinzufügen",
        "android": "App zum Startbildschirm hinzufügen",
        "laptop": "App auf Ihrem Laptop speichern"
      },
      "start": {
        "ios": "Lostland nur einen Tipp entfernt",
        "android": "Lostland als Chrome-Startseite",
        "laptop": "Lostland bei jedem Browserstart öffnen"
      }
    },
    "laptop": "Laptop",
    "chooseWhat": "Was möchten Sie einrichten?",
    "chooseDevice": "Gerät wählen",
    "chooseBrowser": "Browser wählen",
    "startNone": "Safari und Chrome auf iPhone und iPad können nicht mit einer selbst gewählten Seite starten — nutzen Sie stattdessen das Symbol auf dem Home-Bildschirm.",
    "showMeHow": "So geht’s",
    "note": "Ihr Fortschritt und Ihre Einstellungen werden auf diesem Gerät gespeichert.",
    "chromeOrEdge": "Chrome oder Edge",
    "safariMac": "Safari auf dem Mac",
    "steps": {
      "iosSafari": [
        {
          "pre": "Tippen Sie in der Symbolleiste auf",
          "strong": "Teilen",
          "post": "."
        },
        {
          "pre": "Scrollen Sie nach unten und wählen Sie",
          "strong": "Zum Home-Bildschirm",
          "post": "."
        },
        {
          "pre": "Tippen Sie auf",
          "strong": "Hinzufügen",
          "post": "— Lostland erscheint auf Ihrem Home-Bildschirm."
        }
      ],
      "androidChrome": [
        {
          "pre": "Tippen Sie oben rechts auf das",
          "strong": "Menü",
          "post": "."
        },
        {
          "pre": "Wählen Sie",
          "strong": "Zum Startbildschirm hinzufügen",
          "post": "(oder „App installieren“)."
        },
        {
          "pre": "Tippen Sie auf",
          "strong": "Installieren",
          "post": "— Lostland erscheint auf Ihrem Startbildschirm."
        }
      ],
      "laptopChrome": [
        {
          "pre": "Klicken Sie rechts in der Adressleiste auf",
          "strong": "Installieren",
          "post": "."
        },
        {
          "pre": "Klicken Sie auf",
          "strong": "Installieren",
          "post": "— Lostland öffnet sich wie eine App in einem eigenen Fenster."
        }
      ],
      "laptopSafari": [
        {
          "pre": "Wählen Sie",
          "strong": "Ablage → Zum Dock hinzufügen",
          "post": "."
        },
        {
          "pre": "Klicken Sie auf",
          "strong": "Hinzufügen",
          "post": "— Lostland öffnet sich wie eine App aus dem Dock."
        }
      ],
      "startChrome": [
        {
          "pre": "Klicken Sie oben rechts auf das",
          "strong": "Menü",
          "post": "und dann auf „Einstellungen“."
        },
        {
          "pre": "Wählen Sie unter",
          "strong": "Beim Start",
          "post": "die Option „Bestimmte Seite oder Seiten öffnen“."
        },
        {
          "pre": "Klicken Sie auf „Neue Seite hinzufügen“, geben Sie",
          "strong": "lostland.com",
          "post": "ein und klicken Sie auf „Hinzufügen“."
        }
      ],
      "startEdge": [
        {
          "pre": "Klicken Sie oben rechts auf",
          "strong": "Einstellungen und mehr",
          "post": "und dann auf „Einstellungen“."
        },
        {
          "pre": "Wählen Sie",
          "strong": "Start, Startseite und neue Registerkartenseite",
          "post": "."
        },
        {
          "pre": "Wählen Sie unter „Beim Start von Edge“ die Option „Diese Seiten öffnen“ und fügen Sie",
          "strong": "lostland.com",
          "post": "hinzu."
        }
      ],
      "startSafari": [
        {
          "pre": "Wählen Sie",
          "strong": "Safari → Einstellungen",
          "post": "und klicken Sie auf „Allgemein“."
        },
        {
          "pre": "Geben Sie im Feld „Startseite“",
          "strong": "lostland.com",
          "post": "ein."
        },
        {
          "pre": "Stellen Sie „Neue Fenster öffnen mit“ auf",
          "strong": "Startseite",
          "post": "."
        }
      ],
      "startFirefox": [
        {
          "pre": "Klicken Sie oben rechts auf das",
          "strong": "Menü",
          "post": "und dann auf „Einstellungen“."
        },
        {
          "pre": "Stellen Sie unter",
          "strong": "Startseite",
          "post": "die Option „Neue Fenster“ auf „Benutzerdefinierte Adressen …“."
        },
        {
          "pre": "Klicken Sie auf „Bestimmte Seite wählen“ und geben Sie",
          "strong": "lostland.com",
          "post": "ein."
        }
      ],
      "startAndroid": [
        {
          "pre": "Tippen Sie oben rechts auf das",
          "strong": "Menü",
          "post": "und dann auf „Einstellungen“."
        },
        {
          "pre": "Tippen Sie unter „Erweitert“ auf",
          "strong": "Startseite",
          "post": "."
        },
        {
          "pre": "Wählen Sie eine eigene Seite und geben Sie",
          "strong": "lostland.com",
          "post": "ein."
        }
      ]
    }
  },
  ja: {
    "modeInstall": "アプリとしてインストール",
    "modeStart": "スタートページにする",
    "leads": {
      "install": {
        "ios": "このアプリをホーム画面に追加",
        "android": "このアプリをホーム画面に追加",
        "laptop": "このアプリをパソコンに保存"
      },
      "start": {
        "ios": "Lostlandをワンタップで開けるように",
        "android": "LostlandをChromeのホームページにする",
        "laptop": "ブラウザーを起動するたびにLostlandを開く"
      }
    },
    "laptop": "パソコン",
    "chooseWhat": "設定する内容を選ぶ",
    "chooseDevice": "端末を選ぶ",
    "chooseBrowser": "ブラウザーを選ぶ",
    "startNone": "iPhoneやiPadのSafariとChromeは、好きなページを最初に開く設定ができません。代わりにホーム画面のアイコンをご利用ください。",
    "showMeHow": "方法を見る",
    "note": "進み具合と設定は、この端末に保存されます。",
    "chromeOrEdge": "ChromeまたはEdge",
    "safariMac": "MacのSafari",
    "steps": {
      "iosSafari": [
        {
          "pre": "ツールバーの",
          "strong": "共有",
          "post": "をタップします。"
        },
        {
          "pre": "下にスクロールして",
          "strong": "ホーム画面に追加",
          "post": "を選びます。"
        },
        {
          "pre": "",
          "strong": "追加",
          "post": "をタップすると、Lostlandがホーム画面に追加されます。"
        }
      ],
      "androidChrome": [
        {
          "pre": "右上の",
          "strong": "メニュー",
          "post": "をタップします。"
        },
        {
          "pre": "",
          "strong": "ホーム画面に追加",
          "post": "（または「アプリをインストール」）を選びます。"
        },
        {
          "pre": "",
          "strong": "インストール",
          "post": "をタップすると、Lostlandがホーム画面に追加されます。"
        }
      ],
      "laptopChrome": [
        {
          "pre": "アドレスバーの右端にある",
          "strong": "インストール",
          "post": "をクリックします。"
        },
        {
          "pre": "",
          "strong": "インストール",
          "post": "をクリックすると、Lostlandがアプリのように専用のウィンドウで開きます。"
        }
      ],
      "laptopSafari": [
        {
          "pre": "",
          "strong": "ファイル → Dockに追加",
          "post": "を選びます。"
        },
        {
          "pre": "",
          "strong": "追加",
          "post": "をクリックすると、LostlandをDockからアプリのように開けます。"
        }
      ],
      "startChrome": [
        {
          "pre": "右上の",
          "strong": "メニュー",
          "post": "をクリックし、「設定」を選びます。"
        },
        {
          "pre": "",
          "strong": "起動時",
          "post": "で「特定のページまたはページセットを開く」を選びます。"
        },
        {
          "pre": "「新しいページを追加」をクリックし、",
          "strong": "lostland.com",
          "post": "と入力して「追加」をクリックします。"
        }
      ],
      "startEdge": [
        {
          "pre": "右上の",
          "strong": "設定など",
          "post": "をクリックし、「設定」を選びます。"
        },
        {
          "pre": "",
          "strong": "[スタート]、[ホーム]、および [新規] タブ ページ",
          "post": "を選びます。"
        },
        {
          "pre": "「起動時」で「カスタム サイトを開く」を選び、",
          "strong": "lostland.com",
          "post": "を追加します。"
        }
      ],
      "startSafari": [
        {
          "pre": "",
          "strong": "Safari → 設定",
          "post": "を選び、「一般」をクリックします。"
        },
        {
          "pre": "「ホームページ」の欄に",
          "strong": "lostland.com",
          "post": "と入力します。"
        },
        {
          "pre": "「新規ウインドウを開くときに表示」を",
          "strong": "ホームページ",
          "post": "に設定します。"
        }
      ],
      "startFirefox": [
        {
          "pre": "右上の",
          "strong": "メニュー",
          "post": "をクリックし、「設定」を選びます。"
        },
        {
          "pre": "",
          "strong": "ホーム",
          "post": "で「新しいウィンドウ」を「カスタムURL…」に設定します。"
        },
        {
          "pre": "特定のサイトを指定する項目に",
          "strong": "lostland.com",
          "post": "と入力します。"
        }
      ],
      "startAndroid": [
        {
          "pre": "右上の",
          "strong": "メニュー",
          "post": "をタップし、「設定」を選びます。"
        },
        {
          "pre": "「詳細設定」の",
          "strong": "ホームページ",
          "post": "をタップします。"
        },
        {
          "pre": "カスタムページを選び、",
          "strong": "lostland.com",
          "post": "と入力します。"
        }
      ]
    }
  },
  mr: {
    "modeInstall": "अ‍ॅप म्हणून इन्स्टॉल करा",
    "modeStart": "सुरुवातीचे पान बनवा",
    "leads": {
      "install": {
        "ios": "हे अ‍ॅप तुमच्या होम स्क्रीनवर जतन करा",
        "android": "हे अ‍ॅप तुमच्या होम स्क्रीनवर जतन करा",
        "laptop": "हे अ‍ॅप तुमच्या लॅपटॉपवर जतन करा"
      },
      "start": {
        "ios": "Lostland एका टॅपच्या अंतरावर ठेवा",
        "android": "Lostland ला Chrome चे होमपेज बनवा",
        "laptop": "प्रत्येक वेळी ब्राउझर सुरू होताच Lostland उघडा"
      }
    },
    "laptop": "लॅपटॉप",
    "chooseWhat": "काय सेट करायचे ते निवडा",
    "chooseDevice": "तुमचे डिव्हाइस निवडा",
    "chooseBrowser": "तुमचा ब्राउझर निवडा",
    "startNone": "iPhone आणि iPad वरील Safari आणि Chrome तुम्ही निवडलेल्या पानावर उघडू शकत नाहीत — त्याऐवजी होम स्क्रीनवरील आयकॉन वापरा.",
    "showMeHow": "कसे ते दाखवा",
    "note": "तुमची प्रगती आणि सेटिंग्ज या डिव्हाइसवर जतन होतात.",
    "chromeOrEdge": "Chrome किंवा Edge",
    "safariMac": "Mac वरील Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "टूलबारमधील",
          "strong": "Share",
          "post": "वर टॅप करा."
        },
        {
          "pre": "खाली स्क्रोल करा आणि",
          "strong": "Add to Home Screen",
          "post": "निवडा."
        },
        {
          "pre": "",
          "strong": "Add",
          "post": "वर टॅप करा — Lostland तुमच्या होम स्क्रीनवर येईल."
        }
      ],
      "androidChrome": [
        {
          "pre": "वर उजवीकडील",
          "strong": "मेनू",
          "post": "वर टॅप करा."
        },
        {
          "pre": "",
          "strong": "होम स्क्रीनवर जोडा",
          "post": "निवडा (किंवा “अ‍ॅप इन्स्टॉल करा”)."
        },
        {
          "pre": "",
          "strong": "इंस्टॉल करा",
          "post": "वर टॅप करा — Lostland तुमच्या होम स्क्रीनवर येईल."
        }
      ],
      "laptopChrome": [
        {
          "pre": "अ‍ॅड्रेस बारच्या उजव्या टोकाला असलेल्या",
          "strong": "Install",
          "post": "वर क्लिक करा."
        },
        {
          "pre": "",
          "strong": "Install",
          "post": "वर क्लिक करा — Lostland अ‍ॅपप्रमाणे स्वतंत्र विंडोमध्ये उघडेल."
        }
      ],
      "laptopSafari": [
        {
          "pre": "",
          "strong": "File → Add to Dock",
          "post": "निवडा."
        },
        {
          "pre": "",
          "strong": "Add",
          "post": "वर क्लिक करा — Lostland अ‍ॅपप्रमाणे तुमच्या Dock मधून उघडेल."
        }
      ],
      "startChrome": [
        {
          "pre": "वर उजवीकडील",
          "strong": "मेनू",
          "post": "वर क्लिक करा, मग Settings निवडा."
        },
        {
          "pre": "",
          "strong": "On startup",
          "post": "खाली “Open a specific page or set of pages” निवडा."
        },
        {
          "pre": "“Add a new page” वर क्लिक करा,",
          "strong": "lostland.com",
          "post": "टाइप करा आणि “Add” वर क्लिक करा."
        }
      ],
      "startEdge": [
        {
          "pre": "वर उजवीकडील",
          "strong": "Settings and more",
          "post": "वर क्लिक करा, मग Settings निवडा."
        },
        {
          "pre": "",
          "strong": "Start, home, and new tab page",
          "post": "निवडा."
        },
        {
          "pre": "“On startup” खाली “Open custom sites” निवडा आणि",
          "strong": "lostland.com",
          "post": "जोडा."
        }
      ],
      "startSafari": [
        {
          "pre": "",
          "strong": "Safari → Settings",
          "post": "निवडा, मग General वर क्लिक करा."
        },
        {
          "pre": "Homepage रकान्यात",
          "strong": "lostland.com",
          "post": "टाइप करा."
        },
        {
          "pre": "“New windows open with” साठी",
          "strong": "Homepage",
          "post": "निवडा."
        }
      ],
      "startFirefox": [
        {
          "pre": "वर उजवीकडील",
          "strong": "मेनू",
          "post": "वर क्लिक करा, मग Settings निवडा."
        },
        {
          "pre": "",
          "strong": "Home and startup",
          "post": "मध्ये “New windows” साठी “Custom URLs…” निवडा."
        },
        {
          "pre": "“Choose a specific site” वर क्लिक करा आणि",
          "strong": "lostland.com",
          "post": "टाइप करा."
        }
      ],
      "startAndroid": [
        {
          "pre": "वर उजवीकडील",
          "strong": "मेनू",
          "post": "वर टॅप करा, मग “सेटिंग्ज” निवडा."
        },
        {
          "pre": "“Advanced” खाली",
          "strong": "Homepage",
          "post": "वर टॅप करा."
        },
        {
          "pre": "कस्टम पान निवडा आणि",
          "strong": "lostland.com",
          "post": "टाइप करा."
        }
      ]
    }
  },
  tr: {
    "modeInstall": "Uygulama olarak yükle",
    "modeStart": "Başlangıç sayfası yap",
    "leads": {
      "install": {
        "ios": "Bu uygulamayı ana ekranınıza kaydedin",
        "android": "Bu uygulamayı ana ekranınıza kaydedin",
        "laptop": "Bu uygulamayı dizüstü bilgisayarınıza kaydedin"
      },
      "start": {
        "ios": "Lostland bir dokunuş uzağınızda olsun",
        "android": "Lostland’i Chrome’un ana sayfası yapın",
        "laptop": "Tarayıcınız her açıldığında Lostland de açılsın"
      }
    },
    "laptop": "Dizüstü",
    "chooseWhat": "Neyi ayarlayacağınızı seçin",
    "chooseDevice": "Cihazınızı seçin",
    "chooseBrowser": "Tarayıcınızı seçin",
    "startNone": "iPhone ve iPad’de Safari ile Chrome sizin seçtiğiniz bir sayfayla açılamaz; bunun yerine ana ekran simgesini kullanın.",
    "showMeHow": "Nasıl yapılacağını göster",
    "note": "İlerlemeniz ve ayarlarınız bu cihazda saklanır.",
    "chromeOrEdge": "Chrome veya Edge",
    "safariMac": "Mac’te Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "Araç çubuğundaki",
          "strong": "Paylaş",
          "post": "düğmesine dokunun."
        },
        {
          "pre": "Aşağı kaydırıp",
          "strong": "Ana Ekrana Ekle",
          "post": "seçeneğini seçin."
        },
        {
          "pre": "",
          "strong": "Ekle",
          "post": "düğmesine dokunun; Lostland ana ekranınıza gelir."
        }
      ],
      "androidChrome": [
        {
          "pre": "Sağ üstteki",
          "strong": "menü",
          "post": "simgesine dokunun."
        },
        {
          "pre": "",
          "strong": "Ana ekrana ekle",
          "post": "(veya “Uygulamayı yükle”) seçeneğini seçin."
        },
        {
          "pre": "",
          "strong": "Yükle",
          "post": "düğmesine dokunun; Lostland ana ekranınıza gelir."
        }
      ],
      "laptopChrome": [
        {
          "pre": "Adres çubuğunun sağ ucundaki",
          "strong": "Yükle",
          "post": "simgesine tıklayın."
        },
        {
          "pre": "",
          "strong": "Yükle",
          "post": "düğmesine tıklayın; Lostland bir uygulama gibi kendi penceresinde açılır."
        }
      ],
      "laptopSafari": [
        {
          "pre": "",
          "strong": "Dosya → Dock’a Ekle",
          "post": "komutunu seçin."
        },
        {
          "pre": "",
          "strong": "Ekle",
          "post": "düğmesine tıklayın; Lostland bir uygulama gibi Dock’tan açılır."
        }
      ],
      "startChrome": [
        {
          "pre": "Sağ üstteki",
          "strong": "menü",
          "post": "simgesine, sonra Ayarlar’a tıklayın."
        },
        {
          "pre": "",
          "strong": "Başlangıçta",
          "post": "bölümünde “Belirli bir sayfayı veya sayfa grubunu aç” seçeneğini seçin."
        },
        {
          "pre": "“Yeni sayfa ekle”ye tıklayın,",
          "strong": "lostland.com",
          "post": "yazın ve “Ekle”ye tıklayın."
        }
      ],
      "startEdge": [
        {
          "pre": "Sağ üstteki",
          "strong": "Ayarlar ve daha fazlası",
          "post": "düğmesine, sonra Ayarlar’a tıklayın."
        },
        {
          "pre": "",
          "strong": "Start, home, and new tab page",
          "post": "bölümünü seçin."
        },
        {
          "pre": "“On startup” altında “Open custom sites” seçeneğini seçip şunu ekleyin:",
          "strong": "lostland.com",
          "post": ""
        }
      ],
      "startSafari": [
        {
          "pre": "",
          "strong": "Safari → Ayarlar",
          "post": "komutunu seçin, sonra Genel’e tıklayın."
        },
        {
          "pre": "Ana sayfa alanına şunu yazın:",
          "strong": "lostland.com",
          "post": ""
        },
        {
          "pre": "“Yeni pencerelerin açılışı” ayarını şu yapın:",
          "strong": "Ana Sayfa",
          "post": ""
        }
      ],
      "startFirefox": [
        {
          "pre": "Sağ üstteki",
          "strong": "menü",
          "post": "simgesine, sonra Ayarlar’a tıklayın."
        },
        {
          "pre": "",
          "strong": "Home and startup",
          "post": "bölümünde “New windows” ayarını “Custom URLs…” yapın."
        },
        {
          "pre": "“Choose a specific site” seçeneğine tıklayıp şunu yazın:",
          "strong": "lostland.com",
          "post": ""
        }
      ],
      "startAndroid": [
        {
          "pre": "Sağ üstteki",
          "strong": "menü",
          "post": "simgesine, sonra Ayarlar’a dokunun."
        },
        {
          "pre": "“Gelişmiş” altında",
          "strong": "Ana sayfa",
          "post": "seçeneğine dokunun."
        },
        {
          "pre": "Özel bir sayfa seçip şunu yazın:",
          "strong": "lostland.com",
          "post": ""
        }
      ]
    }
  },
  te: {
    "modeInstall": "యాప్‌గా ఇన్‌స్టాల్ చేయండి",
    "modeStart": "ప్రారంభ పేజీగా చేయండి",
    "leads": {
      "install": {
        "ios": "ఈ యాప్‌ను మీ హోమ్ స్క్రీన్‌కు చేర్చుకోండి",
        "android": "ఈ యాప్‌ను మీ హోమ్ స్క్రీన్‌కు చేర్చుకోండి",
        "laptop": "ఈ యాప్‌ను మీ ల్యాప్‌టాప్‌లో భద్రపరచుకోండి"
      },
      "start": {
        "ios": "Lostland‌ను ఒక్క ట్యాప్ దూరంలో ఉంచుకోండి",
        "android": "Lostland‌ను Chrome హోమ్‌పేజీగా చేయండి",
        "laptop": "బ్రౌజర్ తెరిచిన ప్రతిసారీ Lostland తెరవండి"
      }
    },
    "laptop": "ల్యాప్‌టాప్",
    "chooseWhat": "ఏం సెటప్ చేయాలో ఎంచుకోండి",
    "chooseDevice": "మీ పరికరాన్ని ఎంచుకోండి",
    "chooseBrowser": "మీ బ్రౌజర్‌ను ఎంచుకోండి",
    "startNone": "iPhone, iPadలలో Safari, Chrome మీరు ఎంచుకున్న పేజీతో తెరుచుకోలేవు — బదులుగా హోమ్ స్క్రీన్ ఐకాన్ వాడండి.",
    "showMeHow": "ఎలాగో చూపించండి",
    "note": "మీ పురోగతి, సెట్టింగ్‌లు ఈ పరికరంలో భద్రపరచబడతాయి.",
    "chromeOrEdge": "Chrome లేదా Edge",
    "safariMac": "Macలో Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "టూల్‌బార్‌లో",
          "strong": "షేర్",
          "post": "నొక్కండి."
        },
        {
          "pre": "కిందికి స్క్రోల్ చేసి",
          "strong": "హోమ్ స్క్రీన్‌కు జోడించు",
          "post": "ఎంచుకోండి."
        },
        {
          "pre": "",
          "strong": "జోడించు",
          "post": "నొక్కండి — Lostland మీ హోమ్ స్క్రీన్‌పైకి వస్తుంది."
        }
      ],
      "androidChrome": [
        {
          "pre": "పైన కుడివైపున ఉన్న",
          "strong": "మెనూ",
          "post": "నొక్కండి."
        },
        {
          "pre": "",
          "strong": "హోమ్ స్క్రీన్‌కు జోడించు",
          "post": "(లేదా “యాప్‌ను ఇన్‌స్టాల్ చేయి”) ఎంచుకోండి."
        },
        {
          "pre": "",
          "strong": "ఇన్‌స్టాల్ చేయి",
          "post": "నొక్కండి — Lostland మీ హోమ్ స్క్రీన్‌పైకి వస్తుంది."
        }
      ],
      "laptopChrome": [
        {
          "pre": "అడ్రస్ బార్ కుడి చివర ఉన్న",
          "strong": "ఇన్‌స్టాల్",
          "post": "క్లిక్ చేయండి."
        },
        {
          "pre": "",
          "strong": "ఇన్‌స్టాల్ చేయి",
          "post": "క్లిక్ చేయండి — Lostland యాప్‌లాగా తన సొంత విండోలో తెరుచుకుంటుంది."
        }
      ],
      "laptopSafari": [
        {
          "pre": "",
          "strong": "File → Add to Dock",
          "post": "ఎంచుకోండి."
        },
        {
          "pre": "",
          "strong": "Add",
          "post": "క్లిక్ చేయండి — Lostland యాప్‌లాగా మీ Dock నుండి తెరుచుకుంటుంది."
        }
      ],
      "startChrome": [
        {
          "pre": "పైన కుడివైపున ఉన్న",
          "strong": "మెనూ",
          "post": "క్లిక్ చేసి, తర్వాత సెట్టింగ్‌లు."
        },
        {
          "pre": "",
          "strong": "ప్రారంభంలో",
          "post": "కింద “నిర్దిష్ట పేజీ లేదా పేజీల సెట్‌ను తెరువు” ఎంచుకోండి."
        },
        {
          "pre": "“కొత్త పేజీని జోడించు” క్లిక్ చేసి,",
          "strong": "lostland.com",
          "post": "టైప్ చేసి “జోడించు” క్లిక్ చేయండి."
        }
      ],
      "startEdge": [
        {
          "pre": "పైన కుడివైపున ఉన్న",
          "strong": "Settings and more",
          "post": "క్లిక్ చేసి, తర్వాత Settings."
        },
        {
          "pre": "",
          "strong": "Start, home, and new tab page",
          "post": "ఎంచుకోండి."
        },
        {
          "pre": "“On startup” కింద “Open custom sites” ఎంచుకుని",
          "strong": "lostland.com",
          "post": "జోడించండి."
        }
      ],
      "startSafari": [
        {
          "pre": "",
          "strong": "Safari → Settings",
          "post": "ఎంచుకుని, General క్లిక్ చేయండి."
        },
        {
          "pre": "Homepage ఫీల్డ్‌లో",
          "strong": "lostland.com",
          "post": "టైప్ చేయండి."
        },
        {
          "pre": "“New windows open with”ను",
          "strong": "Homepage",
          "post": "కు సెట్ చేయండి."
        }
      ],
      "startFirefox": [
        {
          "pre": "పైన కుడివైపున ఉన్న",
          "strong": "మెనూ",
          "post": "క్లిక్ చేసి, తర్వాత Settings."
        },
        {
          "pre": "",
          "strong": "Home and startup",
          "post": "లో “New windows”ను “Custom URLs…”కు సెట్ చేయండి."
        },
        {
          "pre": "“Choose a specific site” క్లిక్ చేసి",
          "strong": "lostland.com",
          "post": "టైప్ చేయండి."
        }
      ],
      "startAndroid": [
        {
          "pre": "పైన కుడివైపున ఉన్న",
          "strong": "మెనూ",
          "post": "నొక్కి, తర్వాత సెట్టింగ్‌లు."
        },
        {
          "pre": "“అధునాతనం” కింద",
          "strong": "హోమ్‌పేజీ",
          "post": "నొక్కండి."
        },
        {
          "pre": "అనుకూల పేజీని ఎంచుకుని",
          "strong": "lostland.com",
          "post": "టైప్ చేయండి."
        }
      ]
    }
  },
  ta: {
    "modeInstall": "செயலியாக நிறுவு",
    "modeStart": "தொடக்கப் பக்கமாக்கு",
    "leads": {
      "install": {
        "ios": "இந்தச் செயலியை முகப்புத் திரையில் சேமியுங்கள்",
        "android": "இந்தச் செயலியை முகப்புத் திரையில் சேமியுங்கள்",
        "laptop": "இந்தச் செயலியை மடிக்கணினியில் சேமியுங்கள்"
      },
      "start": {
        "ios": "Lostland-ஐ ஒரு தட்டலில் பெறுங்கள்",
        "android": "Lostland-ஐ Chrome-இன் முகப்புப் பக்கமாக்குங்கள்",
        "laptop": "உலாவி தொடங்கும் ஒவ்வொரு முறையும் Lostland திறக்கட்டும்"
      }
    },
    "laptop": "மடிக்கணினி",
    "chooseWhat": "எதை அமைப்பது என்று தேர்ந்தெடுங்கள்",
    "chooseDevice": "உங்கள் சாதனத்தைத் தேர்ந்தெடுங்கள்",
    "chooseBrowser": "உங்கள் உலாவியைத் தேர்ந்தெடுங்கள்",
    "startNone": "iPhone, iPad-இல் உள்ள Safari, Chrome ஆகியவை நீங்கள் தேர்ந்தெடுக்கும் பக்கத்தில் திறக்காது — அதற்குப் பதிலாக முகப்புத் திரை ஐகானைப் பயன்படுத்துங்கள்.",
    "showMeHow": "எப்படி என்று காட்டு",
    "note": "உங்கள் முன்னேற்றமும் அமைப்புகளும் இந்தச் சாதனத்தில் சேமிக்கப்படுகின்றன.",
    "chromeOrEdge": "Chrome அல்லது Edge",
    "safariMac": "Mac-இல் Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "கருவிப்பட்டையில்",
          "strong": "Share",
          "post": "என்பதைத் தட்டுங்கள்."
        },
        {
          "pre": "கீழே உருட்டி",
          "strong": "Add to Home Screen",
          "post": "என்பதைத் தேர்ந்தெடுங்கள்."
        },
        {
          "pre": "",
          "strong": "Add",
          "post": "என்பதைத் தட்டுங்கள் — Lostland உங்கள் முகப்புத் திரையில் வந்துவிடும்."
        }
      ],
      "androidChrome": [
        {
          "pre": "மேல் வலப்புறத்தில் உள்ள",
          "strong": "மெனு",
          "post": "பொத்தானைத் தட்டுங்கள்."
        },
        {
          "pre": "",
          "strong": "Add to Home screen",
          "post": "(அல்லது “Install app”) என்பதைத் தேர்ந்தெடுங்கள்."
        },
        {
          "pre": "",
          "strong": "Install",
          "post": "என்பதைத் தட்டுங்கள் — Lostland உங்கள் முகப்புத் திரையில் வந்துவிடும்."
        }
      ],
      "laptopChrome": [
        {
          "pre": "முகவரிப் பட்டையின் வலக்கோடியில் உள்ள",
          "strong": "Install",
          "post": "பொத்தானைச் சொடுக்குங்கள்."
        },
        {
          "pre": "",
          "strong": "Install",
          "post": "என்பதைச் சொடுக்குங்கள் — Lostland ஒரு செயலியைப் போலத் தனிச் சாளரத்தில் திறக்கும்."
        }
      ],
      "laptopSafari": [
        {
          "pre": "",
          "strong": "File → Add to Dock",
          "post": "என்பதைத் தேர்ந்தெடுங்கள்."
        },
        {
          "pre": "",
          "strong": "Add",
          "post": "என்பதைச் சொடுக்குங்கள் — Lostland ஒரு செயலியைப் போல உங்கள் Dock-இலிருந்து திறக்கும்."
        }
      ],
      "startChrome": [
        {
          "pre": "மேல் வலப்புறத்தில் உள்ள",
          "strong": "மெனு",
          "post": "ஐச் சொடுக்கி, பிறகு Settings செல்லுங்கள்."
        },
        {
          "pre": "",
          "strong": "On startup",
          "post": "என்பதன் கீழ், “Open a specific page or set of pages” என்பதைத் தேர்ந்தெடுங்கள்."
        },
        {
          "pre": "“Add a new page” என்பதைச் சொடுக்கி,",
          "strong": "lostland.com",
          "post": "என்று உள்ளிட்டு, “Add” என்பதைச் சொடுக்குங்கள்."
        }
      ],
      "startEdge": [
        {
          "pre": "மேல் வலப்புறத்தில் உள்ள",
          "strong": "Settings and more",
          "post": "என்பதைச் சொடுக்கி, பிறகு Settings செல்லுங்கள்."
        },
        {
          "pre": "",
          "strong": "Start, home, and new tab page",
          "post": "என்பதைத் தேர்ந்தெடுங்கள்."
        },
        {
          "pre": "“On startup” என்பதன் கீழ் “Open custom sites” என்பதைத் தேர்ந்தெடுத்து,",
          "strong": "lostland.com",
          "post": "என்பதைச் சேருங்கள்."
        }
      ],
      "startSafari": [
        {
          "pre": "",
          "strong": "Safari → Settings",
          "post": "என்பதைத் தேர்ந்தெடுத்து, General என்பதைச் சொடுக்குங்கள்."
        },
        {
          "pre": "Homepage புலத்தில்",
          "strong": "lostland.com",
          "post": "என்று உள்ளிடுங்கள்."
        },
        {
          "pre": "“New windows open with” என்பதை",
          "strong": "Homepage",
          "post": "என அமையுங்கள்."
        }
      ],
      "startFirefox": [
        {
          "pre": "மேல் வலப்புறத்தில் உள்ள",
          "strong": "மெனு",
          "post": "ஐச் சொடுக்கி, பிறகு Settings செல்லுங்கள்."
        },
        {
          "pre": "",
          "strong": "Home and startup",
          "post": "என்பதில், “New windows” என்பதை “Custom URLs…” என அமையுங்கள்."
        },
        {
          "pre": "“Choose a specific site” என்பதைச் சொடுக்கி,",
          "strong": "lostland.com",
          "post": "என்று உள்ளிடுங்கள்."
        }
      ],
      "startAndroid": [
        {
          "pre": "மேல் வலப்புறத்தில் உள்ள",
          "strong": "மெனு",
          "post": "ஐத் தட்டி, பிறகு Settings செல்லுங்கள்."
        },
        {
          "pre": "“Advanced” என்பதன் கீழ்",
          "strong": "Homepage",
          "post": "என்பதைத் தட்டுங்கள்."
        },
        {
          "pre": "தனிப்பயன் பக்கத்தைத் தேர்ந்தெடுத்து",
          "strong": "lostland.com",
          "post": "என்று உள்ளிடுங்கள்."
        }
      ]
    }
  },
  vi: {
    "modeInstall": "Cài như ứng dụng",
    "modeStart": "Đặt làm trang khởi đầu",
    "leads": {
      "install": {
        "ios": "Lưu ứng dụng này ra màn hình chính",
        "android": "Lưu ứng dụng này ra màn hình chính",
        "laptop": "Lưu ứng dụng này vào máy tính xách tay"
      },
      "start": {
        "ios": "Để Lostland chỉ cách một lần chạm",
        "android": "Đặt Lostland làm trang chủ của Chrome",
        "laptop": "Mở Lostland mỗi khi trình duyệt khởi động"
      }
    },
    "laptop": "Máy tính xách tay",
    "chooseWhat": "Chọn mục cần thiết lập",
    "chooseDevice": "Chọn thiết bị của bạn",
    "chooseBrowser": "Chọn trình duyệt của bạn",
    "startNone": "Safari và Chrome trên iPhone và iPad không thể mở vào trang bạn chọn — hãy dùng biểu tượng trên màn hình chính.",
    "showMeHow": "Hướng dẫn tôi",
    "note": "Tiến trình và cài đặt của bạn được lưu trên thiết bị này.",
    "chromeOrEdge": "Chrome hoặc Edge",
    "safariMac": "Safari trên máy Mac",
    "steps": {
      "iosSafari": [
        {
          "pre": "Chạm",
          "strong": "Chia sẻ",
          "post": "trên thanh công cụ."
        },
        {
          "pre": "Cuộn xuống và chọn",
          "strong": "Thêm vào MH chính",
          "post": "."
        },
        {
          "pre": "Chạm",
          "strong": "Thêm",
          "post": "— Lostland sẽ xuất hiện trên màn hình chính."
        }
      ],
      "androidChrome": [
        {
          "pre": "Chạm vào",
          "strong": "trình đơn",
          "post": "ở góc trên bên phải."
        },
        {
          "pre": "Chọn",
          "strong": "Thêm vào Màn hình chính",
          "post": "(hoặc “Cài đặt ứng dụng”)."
        },
        {
          "pre": "Chạm",
          "strong": "Cài đặt",
          "post": "— Lostland sẽ xuất hiện trên màn hình chính."
        }
      ],
      "laptopChrome": [
        {
          "pre": "Nhấp",
          "strong": "Cài đặt",
          "post": "ở cuối bên phải thanh địa chỉ."
        },
        {
          "pre": "Nhấp",
          "strong": "Cài đặt",
          "post": "— Lostland mở trong cửa sổ riêng, như một ứng dụng."
        }
      ],
      "laptopSafari": [
        {
          "pre": "Chọn",
          "strong": "Tệp → Thêm vào Dock",
          "post": "."
        },
        {
          "pre": "Nhấp",
          "strong": "Thêm",
          "post": "— Lostland mở từ Dock, như một ứng dụng."
        }
      ],
      "startChrome": [
        {
          "pre": "Nhấp vào",
          "strong": "trình đơn",
          "post": "ở góc trên bên phải, rồi chọn Cài đặt."
        },
        {
          "pre": "Trong mục",
          "strong": "Khi khởi động",
          "post": ", chọn “Mở một trang cụ thể hoặc một tập hợp các trang”."
        },
        {
          "pre": "Nhấp “Thêm trang mới”, nhập",
          "strong": "lostland.com",
          "post": "rồi nhấp “Thêm”."
        }
      ],
      "startEdge": [
        {
          "pre": "Nhấp",
          "strong": "Cài đặt và hơn thế nữa",
          "post": "ở góc trên bên phải, rồi chọn Cài đặt."
        },
        {
          "pre": "Chọn",
          "strong": "Bắt đầu, trang chủ và tab mới",
          "post": "."
        },
        {
          "pre": "Trong mục “Khi khởi động”, chọn “Mở các trang web tùy chỉnh” và thêm",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startSafari": [
        {
          "pre": "Chọn",
          "strong": "Safari → Cài đặt",
          "post": ", rồi nhấp Cài đặt chung."
        },
        {
          "pre": "Trong ô Trang chủ, nhập",
          "strong": "lostland.com",
          "post": "."
        },
        {
          "pre": "Đặt “Cửa sổ mới mở bằng” thành",
          "strong": "Trang chủ",
          "post": "."
        }
      ],
      "startFirefox": [
        {
          "pre": "Nhấp vào",
          "strong": "trình đơn",
          "post": "ở góc trên bên phải, rồi chọn Cài đặt."
        },
        {
          "pre": "Trong mục",
          "strong": "Trang chủ và khởi động",
          "post": ", đặt “Cửa sổ mới” thành “URL tùy chỉnh…”."
        },
        {
          "pre": "Nhấp “Chọn một trang cụ thể” và nhập",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startAndroid": [
        {
          "pre": "Chạm vào",
          "strong": "trình đơn",
          "post": "ở góc trên bên phải, rồi chọn Cài đặt."
        },
        {
          "pre": "Trong mục “Nâng cao”, chạm",
          "strong": "Trang chủ",
          "post": "."
        },
        {
          "pre": "Chọn trang tùy chỉnh và nhập",
          "strong": "lostland.com",
          "post": "."
        }
      ]
    }
  },
  fil: {
    "modeInstall": "I-install bilang app",
    "modeStart": "Gawing start page",
    "leads": {
      "install": {
        "ios": "I-save ang app na ito sa iyong home screen",
        "android": "I-save ang app na ito sa iyong home screen",
        "laptop": "I-save ang app na ito sa iyong laptop"
      },
      "start": {
        "ios": "Isang tap lang ang Lostland",
        "android": "Gawing homepage ng Chrome ang Lostland",
        "laptop": "Buksan ang Lostland tuwing bubuksan ang browser"
      }
    },
    "laptop": "Laptop",
    "chooseWhat": "Piliin ang ise-set up",
    "chooseDevice": "Piliin ang iyong device",
    "chooseBrowser": "Piliin ang iyong browser",
    "startNone": "Hindi makapagbukas sa piniling pahina ang Safari at Chrome sa iPhone at iPad — gamitin na lang ang icon sa home screen.",
    "showMeHow": "Ipakita kung paano",
    "note": "Naka-save sa device na ito ang iyong progreso at mga setting.",
    "chromeOrEdge": "Chrome o Edge",
    "safariMac": "Safari sa Mac",
    "steps": {
      "iosSafari": [
        {
          "pre": "I-tap ang",
          "strong": "Share",
          "post": "sa toolbar."
        },
        {
          "pre": "Mag-scroll pababa at piliin ang",
          "strong": "Add to Home Screen",
          "post": "."
        },
        {
          "pre": "I-tap ang",
          "strong": "Add",
          "post": "— mapupunta ang Lostland sa iyong home screen."
        }
      ],
      "androidChrome": [
        {
          "pre": "I-tap ang",
          "strong": "menu",
          "post": "sa kanang itaas."
        },
        {
          "pre": "Piliin ang",
          "strong": "Add to Home screen",
          "post": "(o “Install app”)."
        },
        {
          "pre": "I-tap ang",
          "strong": "Install",
          "post": "— mapupunta ang Lostland sa iyong home screen."
        }
      ],
      "laptopChrome": [
        {
          "pre": "I-click ang",
          "strong": "Install",
          "post": "sa kanang dulo ng address bar."
        },
        {
          "pre": "I-click ang",
          "strong": "Install",
          "post": "— magbubukas ang Lostland sa sariling window, parang app."
        }
      ],
      "laptopSafari": [
        {
          "pre": "Piliin ang",
          "strong": "File → Add to Dock",
          "post": "."
        },
        {
          "pre": "I-click ang",
          "strong": "Add",
          "post": "— bubuksan ang Lostland mula sa iyong Dock, parang app."
        }
      ],
      "startChrome": [
        {
          "pre": "I-click ang",
          "strong": "menu",
          "post": "sa kanang itaas, saka ang Settings."
        },
        {
          "pre": "Sa ilalim ng",
          "strong": "On startup",
          "post": ", piliin ang “Open a specific page or set of pages”."
        },
        {
          "pre": "I-click ang “Add a new page”, i-type ang",
          "strong": "lostland.com",
          "post": "at i-click ang “Add”."
        }
      ],
      "startEdge": [
        {
          "pre": "I-click ang",
          "strong": "Settings and more",
          "post": "sa kanang itaas, saka ang Settings."
        },
        {
          "pre": "Piliin ang",
          "strong": "Start, home, and new tab page",
          "post": "."
        },
        {
          "pre": "Sa ilalim ng “On startup”, piliin ang “Open custom sites” at idagdag ang",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startSafari": [
        {
          "pre": "Piliin ang",
          "strong": "Safari → Settings",
          "post": ", saka i-click ang General."
        },
        {
          "pre": "Sa field na Homepage, i-type ang",
          "strong": "lostland.com",
          "post": "."
        },
        {
          "pre": "Itakda ang “New windows open with” sa",
          "strong": "Homepage",
          "post": "."
        }
      ],
      "startFirefox": [
        {
          "pre": "I-click ang",
          "strong": "menu",
          "post": "sa kanang itaas, saka ang Settings."
        },
        {
          "pre": "Sa",
          "strong": "Home and startup",
          "post": ", itakda ang “New windows” sa “Custom URLs…”."
        },
        {
          "pre": "I-click ang “Choose a specific site” at i-type ang",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startAndroid": [
        {
          "pre": "I-tap ang",
          "strong": "menu",
          "post": "sa kanang itaas, saka ang Settings."
        },
        {
          "pre": "Sa ilalim ng “Advanced”, i-tap ang",
          "strong": "Homepage",
          "post": "."
        },
        {
          "pre": "Piliin ang custom na pahina at i-type ang",
          "strong": "lostland.com",
          "post": "."
        }
      ]
    }
  },
  ko: {
    "modeInstall": "앱으로 설치",
    "modeStart": "시작 페이지로 설정",
    "leads": {
      "install": {
        "ios": "이 앱을 홈 화면에 저장하세요",
        "android": "이 앱을 홈 화면에 저장하세요",
        "laptop": "이 앱을 노트북에 저장하세요"
      },
      "start": {
        "ios": "Lostland를 한 번의 탭 거리에 두세요",
        "android": "Lostland를 Chrome 홈페이지로 설정하세요",
        "laptop": "브라우저를 켤 때마다 Lostland를 여세요"
      }
    },
    "laptop": "노트북",
    "chooseWhat": "설정할 항목 선택",
    "chooseDevice": "기기 선택",
    "chooseBrowser": "브라우저 선택",
    "startNone": "iPhone과 iPad의 Safari와 Chrome은 원하는 페이지로 시작할 수 없어요. 대신 홈 화면 아이콘을 사용하세요.",
    "showMeHow": "방법 보기",
    "note": "진행 상황과 설정은 이 기기에 저장돼요.",
    "chromeOrEdge": "Chrome 또는 Edge",
    "safariMac": "Mac의 Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "도구 막대에서",
          "strong": "공유",
          "post": "버튼을 누르세요."
        },
        {
          "pre": "아래로 내려",
          "strong": "홈 화면에 추가",
          "post": "항목을 선택하세요."
        },
        {
          "pre": "",
          "strong": "추가",
          "post": "버튼을 누르면 Lostland가 홈 화면에 생겨요."
        }
      ],
      "androidChrome": [
        {
          "pre": "오른쪽 위의",
          "strong": "메뉴",
          "post": "버튼을 누르세요."
        },
        {
          "pre": "",
          "strong": "홈 화면에 추가",
          "post": "항목(또는 “앱 설치”)을 선택하세요."
        },
        {
          "pre": "",
          "strong": "설치",
          "post": "버튼을 누르면 Lostland가 홈 화면에 생겨요."
        }
      ],
      "laptopChrome": [
        {
          "pre": "주소창 오른쪽 끝의",
          "strong": "설치",
          "post": "버튼을 클릭하세요."
        },
        {
          "pre": "",
          "strong": "설치",
          "post": "버튼을 클릭하면 Lostland가 앱처럼 별도의 창에서 열려요."
        }
      ],
      "laptopSafari": [
        {
          "pre": "",
          "strong": "파일 → Dock에 추가",
          "post": "항목을 선택하세요."
        },
        {
          "pre": "",
          "strong": "추가",
          "post": "버튼을 클릭하면 Lostland를 Dock에서 앱처럼 열 수 있어요."
        }
      ],
      "startChrome": [
        {
          "pre": "오른쪽 위의",
          "strong": "메뉴",
          "post": "버튼을 클릭한 다음 설정으로 들어가세요."
        },
        {
          "pre": "",
          "strong": "시작 그룹",
          "post": "항목에서 “특정 페이지 또는 페이지 모음 열기”를 선택하세요."
        },
        {
          "pre": "“새 페이지 추가”를 클릭하고",
          "strong": "lostland.com",
          "post": "주소를 입력한 다음 “추가”를 클릭하세요."
        }
      ],
      "startEdge": [
        {
          "pre": "오른쪽 위의",
          "strong": "설정 및 기타",
          "post": "버튼을 클릭한 다음 설정으로 들어가세요."
        },
        {
          "pre": "",
          "strong": "시작, 홈 및 새 탭 페이지",
          "post": "항목을 선택하세요."
        },
        {
          "pre": "“Edge가 시작될 때”에서 “다음 페이지 열기”를 선택하고",
          "strong": "lostland.com",
          "post": "주소를 추가하세요."
        }
      ],
      "startSafari": [
        {
          "pre": "",
          "strong": "Safari → 설정",
          "post": "항목을 선택한 다음 일반을 클릭하세요."
        },
        {
          "pre": "홈페이지 입력란에",
          "strong": "lostland.com",
          "post": "주소를 입력하세요."
        },
        {
          "pre": "“새 윈도우 열기 옵션”을",
          "strong": "홈페이지",
          "post": "(으)로 설정하세요."
        }
      ],
      "startFirefox": [
        {
          "pre": "오른쪽 위의",
          "strong": "메뉴",
          "post": "버튼을 클릭한 다음 설정으로 들어가세요."
        },
        {
          "pre": "",
          "strong": "Home and startup",
          "post": "항목에서 “New windows”를 “Custom URLs…”로 설정하세요."
        },
        {
          "pre": "“Choose a specific site”를 클릭하고",
          "strong": "lostland.com",
          "post": "주소를 입력하세요."
        }
      ],
      "startAndroid": [
        {
          "pre": "오른쪽 위의",
          "strong": "메뉴",
          "post": "버튼을 누른 다음 설정으로 들어가세요."
        },
        {
          "pre": "“고급”에서",
          "strong": "홈페이지",
          "post": "항목을 누르세요."
        },
        {
          "pre": "맞춤 페이지를 선택하고",
          "strong": "lostland.com",
          "post": "주소를 입력하세요."
        }
      ]
    }
  },
  ha: {
    "modeInstall": "Sanya a matsayin app",
    "modeStart": "Maida shi shafin farawa",
    "leads": {
      "install": {
        "ios": "Ajiye wannan app a home screen ɗinku",
        "android": "Ajiye wannan app a home screen ɗinku",
        "laptop": "Ajiye wannan app a kwamfutarku"
      },
      "start": {
        "ios": "Ajiye Lostland kusa da hannunku",
        "android": "Maida Lostland shafin farko na Chrome",
        "laptop": "Buɗe Lostland duk lokacin da browser ɗinku ta fara"
      }
    },
    "laptop": "Kwamfutar tafi-da-gidanka",
    "chooseWhat": "Zaɓi abin da za a saita",
    "chooseDevice": "Zaɓi na’urarku",
    "chooseBrowser": "Zaɓi browser ɗinku",
    "startNone": "Safari da Chrome a iPhone da iPad ba za su iya buɗewa a shafin da kuka zaɓa ba — ku yi amfani da alamar home screen a maimakon haka.",
    "showMeHow": "Nuna min yadda",
    "note": "Ana ajiye ci gabanku da saitunanku a wannan na’ura.",
    "chromeOrEdge": "Chrome ko Edge",
    "safariMac": "Safari a Mac",
    "steps": {
      "iosSafari": [
        {
          "pre": "Matsa",
          "strong": "Share",
          "post": "a sandar kayan aiki."
        },
        {
          "pre": "Gungura ƙasa ku zaɓi",
          "strong": "Add to Home Screen",
          "post": "."
        },
        {
          "pre": "Matsa",
          "strong": "Add",
          "post": "— Lostland zai sauka a home screen ɗinku."
        }
      ],
      "androidChrome": [
        {
          "pre": "Matsa",
          "strong": "menu",
          "post": "a sama daga dama."
        },
        {
          "pre": "Zaɓi",
          "strong": "Add to Home screen",
          "post": "(ko “Install app”)."
        },
        {
          "pre": "Matsa",
          "strong": "Install",
          "post": "— Lostland zai sauka a home screen ɗinku."
        }
      ],
      "laptopChrome": [
        {
          "pre": "Danna",
          "strong": "Install",
          "post": "a ƙarshen dama na sandar adireshi."
        },
        {
          "pre": "Danna",
          "strong": "Install",
          "post": "— Lostland zai buɗe a tagarsa, kamar app."
        }
      ],
      "laptopSafari": [
        {
          "pre": "Zaɓi",
          "strong": "File → Add to Dock",
          "post": "."
        },
        {
          "pre": "Danna",
          "strong": "Add",
          "post": "— Lostland zai buɗe daga Dock ɗinku, kamar app."
        }
      ],
      "startChrome": [
        {
          "pre": "Danna",
          "strong": "menu",
          "post": "a sama daga dama, sannan Settings."
        },
        {
          "pre": "A ƙarƙashin",
          "strong": "On startup",
          "post": ", zaɓi “Open a specific page or set of pages”."
        },
        {
          "pre": "Danna “Add a new page”, rubuta",
          "strong": "lostland.com",
          "post": "sannan danna “Add”."
        }
      ],
      "startEdge": [
        {
          "pre": "Danna",
          "strong": "Settings and more",
          "post": "a sama daga dama, sannan Settings."
        },
        {
          "pre": "Zaɓi",
          "strong": "Start, home, and new tab page",
          "post": "."
        },
        {
          "pre": "A ƙarƙashin “On startup”, zaɓi “Open custom sites” sannan ku ƙara",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startSafari": [
        {
          "pre": "Zaɓi",
          "strong": "Safari → Settings",
          "post": ", sannan danna General."
        },
        {
          "pre": "A filin Homepage, rubuta",
          "strong": "lostland.com",
          "post": "."
        },
        {
          "pre": "Saita “New windows open with” zuwa",
          "strong": "Homepage",
          "post": "."
        }
      ],
      "startFirefox": [
        {
          "pre": "Danna",
          "strong": "menu",
          "post": "a sama daga dama, sannan Settings."
        },
        {
          "pre": "A cikin",
          "strong": "Home and startup",
          "post": ", saita “New windows” zuwa “Custom URLs…”."
        },
        {
          "pre": "Danna “Choose a specific site” sannan rubuta",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startAndroid": [
        {
          "pre": "Matsa",
          "strong": "menu",
          "post": "a sama daga dama, sannan Settings."
        },
        {
          "pre": "A ƙarƙashin “Advanced”, matsa",
          "strong": "Homepage",
          "post": "."
        },
        {
          "pre": "Zaɓi shafi na musamman sannan rubuta",
          "strong": "lostland.com",
          "post": "."
        }
      ]
    }
  },
  sw: {
    "modeInstall": "Sakinisha kama programu",
    "modeStart": "Fanya ukurasa wa mwanzo",
    "leads": {
      "install": {
        "ios": "Hifadhi programu hii kwenye skrini yako ya mwanzo",
        "android": "Hifadhi programu hii kwenye skrini yako ya mwanzo",
        "laptop": "Hifadhi programu hii kwenye kompyuta yako"
      },
      "start": {
        "ios": "Weka Lostland karibu, mguso mmoja tu",
        "android": "Fanya Lostland iwe ukurasa wa mwanzo wa Chrome",
        "laptop": "Fungua Lostland kila kivinjari chako kinapoanza"
      }
    },
    "laptop": "Kompyuta",
    "chooseWhat": "Chagua cha kusanidi",
    "chooseDevice": "Chagua kifaa chako",
    "chooseBrowser": "Chagua kivinjari chako",
    "startNone": "Safari na Chrome kwenye iPhone na iPad haziwezi kufunguka kwenye ukurasa unaouchagua — tumia aikoni ya skrini ya mwanzo badala yake.",
    "showMeHow": "Nionyeshe jinsi",
    "note": "Maendeleo na mipangilio yako vinahifadhiwa kwenye kifaa hiki.",
    "chromeOrEdge": "Chrome au Edge",
    "safariMac": "Safari kwenye Mac",
    "steps": {
      "iosSafari": [
        {
          "pre": "Gusa",
          "strong": "Share",
          "post": "kwenye upau wa zana."
        },
        {
          "pre": "Sogeza chini na uchague",
          "strong": "Add to Home Screen",
          "post": "."
        },
        {
          "pre": "Gusa",
          "strong": "Add",
          "post": "— Lostland itatokea kwenye skrini yako ya mwanzo."
        }
      ],
      "androidChrome": [
        {
          "pre": "Gusa",
          "strong": "menyu",
          "post": "iliyo juu kulia."
        },
        {
          "pre": "Chagua",
          "strong": "Add to Home screen",
          "post": "(au “Install app”)."
        },
        {
          "pre": "Gusa",
          "strong": "Install",
          "post": "— Lostland itatokea kwenye skrini yako ya mwanzo."
        }
      ],
      "laptopChrome": [
        {
          "pre": "Bofya",
          "strong": "Install",
          "post": "upande wa kulia wa upau wa anwani."
        },
        {
          "pre": "Bofya",
          "strong": "Install",
          "post": "— Lostland itafunguka katika dirisha lake, kama programu."
        }
      ],
      "laptopSafari": [
        {
          "pre": "Chagua",
          "strong": "File → Add to Dock",
          "post": "."
        },
        {
          "pre": "Bofya",
          "strong": "Add",
          "post": "— Lostland itafunguka kutoka Dock yako, kama programu."
        }
      ],
      "startChrome": [
        {
          "pre": "Bofya",
          "strong": "menyu",
          "post": "iliyo juu kulia, kisha Settings."
        },
        {
          "pre": "Chini ya",
          "strong": "On startup",
          "post": ", chagua “Open a specific page or set of pages”."
        },
        {
          "pre": "Bofya “Add a new page”, andika",
          "strong": "lostland.com",
          "post": "kisha ubofye “Add”."
        }
      ],
      "startEdge": [
        {
          "pre": "Bofya",
          "strong": "Settings and more",
          "post": "iliyo juu kulia, kisha Settings."
        },
        {
          "pre": "Chagua",
          "strong": "Start, home, and new tab page",
          "post": "."
        },
        {
          "pre": "Chini ya “On startup”, chagua “Open custom sites” na uongeze",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startSafari": [
        {
          "pre": "Chagua",
          "strong": "Safari → Settings",
          "post": ", kisha ubofye General."
        },
        {
          "pre": "Kwenye sehemu ya Homepage, andika",
          "strong": "lostland.com",
          "post": "."
        },
        {
          "pre": "Weka “New windows open with” iwe",
          "strong": "Homepage",
          "post": "."
        }
      ],
      "startFirefox": [
        {
          "pre": "Bofya",
          "strong": "menyu",
          "post": "iliyo juu kulia, kisha Settings."
        },
        {
          "pre": "Katika",
          "strong": "Home and startup",
          "post": ", weka “New windows” iwe “Custom URLs…”."
        },
        {
          "pre": "Bofya “Choose a specific site” na uandike",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startAndroid": [
        {
          "pre": "Gusa",
          "strong": "menyu",
          "post": "iliyo juu kulia, kisha Settings."
        },
        {
          "pre": "Chini ya “Advanced”, gusa",
          "strong": "Homepage",
          "post": "."
        },
        {
          "pre": "Chagua ukurasa maalum na uandike",
          "strong": "lostland.com",
          "post": "."
        }
      ]
    }
  },
  it: {
    "modeInstall": "Installa come app",
    "modeStart": "Imposta come pagina iniziale",
    "leads": {
      "install": {
        "ios": "Salva questa app nella schermata Home",
        "android": "Salva questa app nella schermata Home",
        "laptop": "Salva questa app sul tuo portatile"
      },
      "start": {
        "ios": "Tieni Lostland a portata di tocco",
        "android": "Fai di Lostland la pagina iniziale di Chrome",
        "laptop": "Apri Lostland a ogni avvio del browser"
      }
    },
    "laptop": "Portatile",
    "chooseWhat": "Scegli che cosa impostare",
    "chooseDevice": "Scegli il tuo dispositivo",
    "chooseBrowser": "Scegli il tuo browser",
    "startNone": "Safari e Chrome su iPhone e iPad non possono aprirsi su una pagina scelta da te: usa invece l’icona nella schermata Home.",
    "showMeHow": "Mostrami come",
    "note": "I tuoi progressi e le impostazioni sono salvati su questo dispositivo.",
    "chromeOrEdge": "Chrome o Edge",
    "safariMac": "Safari su Mac",
    "steps": {
      "iosSafari": [
        {
          "pre": "Tocca",
          "strong": "Condividi",
          "post": "nella barra degli strumenti."
        },
        {
          "pre": "Scorri in basso e scegli",
          "strong": "Aggiungi alla schermata Home",
          "post": "."
        },
        {
          "pre": "Tocca",
          "strong": "Aggiungi",
          "post": "— Lostland arriva nella schermata Home."
        }
      ],
      "androidChrome": [
        {
          "pre": "Tocca il",
          "strong": "menu",
          "post": "in alto a destra."
        },
        {
          "pre": "Scegli",
          "strong": "Aggiungi a schermata Home",
          "post": "(o «Installa app»)."
        },
        {
          "pre": "Tocca",
          "strong": "Installa",
          "post": "— Lostland arriva nella schermata Home."
        }
      ],
      "laptopChrome": [
        {
          "pre": "Fai clic su",
          "strong": "Installa",
          "post": "all’estremità destra della barra degli indirizzi."
        },
        {
          "pre": "Fai clic su",
          "strong": "Installa",
          "post": "— Lostland si apre in una finestra propria, come un’app."
        }
      ],
      "laptopSafari": [
        {
          "pre": "Scegli",
          "strong": "File → Aggiungi al Dock",
          "post": "."
        },
        {
          "pre": "Fai clic su",
          "strong": "Aggiungi",
          "post": "— Lostland si apre dal Dock, come un’app."
        }
      ],
      "startChrome": [
        {
          "pre": "Fai clic sul",
          "strong": "menu",
          "post": "in alto a destra, poi su Impostazioni."
        },
        {
          "pre": "In",
          "strong": "All’avvio",
          "post": ", scegli «Apri una pagina o un insieme di pagine specifiche»."
        },
        {
          "pre": "Fai clic su «Aggiungi una nuova pagina», scrivi",
          "strong": "lostland.com",
          "post": "e fai clic su «Aggiungi»."
        }
      ],
      "startEdge": [
        {
          "pre": "Fai clic su",
          "strong": "Impostazioni e altro",
          "post": "in alto a destra, poi su Impostazioni."
        },
        {
          "pre": "Scegli",
          "strong": "Start, home e nuova scheda",
          "post": "."
        },
        {
          "pre": "In «All’avvio», scegli «Apri siti personalizzati» e aggiungi",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startSafari": [
        {
          "pre": "Scegli",
          "strong": "Safari → Impostazioni",
          "post": ", poi fai clic su Generali."
        },
        {
          "pre": "Nel campo Pagina iniziale, scrivi",
          "strong": "lostland.com",
          "post": "."
        },
        {
          "pre": "Imposta «Le nuove finestre si aprono con» su",
          "strong": "Pagina iniziale",
          "post": "."
        }
      ],
      "startFirefox": [
        {
          "pre": "Fai clic sul",
          "strong": "menu",
          "post": "in alto a destra, poi su Impostazioni."
        },
        {
          "pre": "In",
          "strong": "Pagina iniziale e avvio",
          "post": ", imposta «Nuove finestre» su «URL personalizzati…»."
        },
        {
          "pre": "Fai clic su «Scegli un sito specifico» e scrivi",
          "strong": "lostland.com",
          "post": "."
        }
      ],
      "startAndroid": [
        {
          "pre": "Tocca il",
          "strong": "menu",
          "post": "in alto a destra, poi Impostazioni."
        },
        {
          "pre": "In «Avanzate», tocca",
          "strong": "Pagina iniziale",
          "post": "."
        },
        {
          "pre": "Scegli una pagina personalizzata e scrivi",
          "strong": "lostland.com",
          "post": "."
        }
      ]
    }
  },
  gu: {
    "modeInstall": "ઍપ તરીકે ઇન્સ્ટૉલ કરો",
    "modeStart": "સ્ટાર્ટ પેજ બનાવો",
    "leads": {
      "install": {
        "ios": "આ ઍપને તમારી હોમ સ્ક્રીન પર સાચવો",
        "android": "આ ઍપને તમારી હોમ સ્ક્રીન પર સાચવો",
        "laptop": "આ ઍપને તમારા લૅપટૉપ પર સાચવો"
      },
      "start": {
        "ios": "Lostland ને એક ટૅપ જેટલું નજીક રાખો",
        "android": "Lostland ને Chrome નું હોમપેજ બનાવો",
        "laptop": "દર વખતે બ્રાઉઝર શરૂ થાય ત્યારે Lostland ખોલો"
      }
    },
    "laptop": "લૅપટૉપ",
    "chooseWhat": "શું સેટ કરવું છે તે પસંદ કરો",
    "chooseDevice": "તમારું ડિવાઇસ પસંદ કરો",
    "chooseBrowser": "તમારું બ્રાઉઝર પસંદ કરો",
    "startNone": "iPhone અને iPad પર Safari અને Chrome તમે પસંદ કરેલા પાનાથી ખૂલી શકતાં નથી — તેના બદલે હોમ સ્ક્રીન આઇકન વાપરો.",
    "showMeHow": "રીત બતાવો",
    "note": "તમારી પ્રગતિ અને સેટિંગ્સ આ ડિવાઇસ પર સચવાય છે.",
    "chromeOrEdge": "Chrome કે Edge",
    "safariMac": "Mac પર Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "ટૂલબારમાં",
          "strong": "Share",
          "post": "પર ટૅપ કરો."
        },
        {
          "pre": "નીચે સ્ક્રોલ કરો અને",
          "strong": "Add to Home Screen",
          "post": "પસંદ કરો."
        },
        {
          "pre": "",
          "strong": "Add",
          "post": "પર ટૅપ કરો — Lostland તમારી હોમ સ્ક્રીન પર આવી જશે."
        }
      ],
      "androidChrome": [
        {
          "pre": "ઉપર જમણી બાજુના",
          "strong": "મેનૂ",
          "post": "પર ટૅપ કરો."
        },
        {
          "pre": "",
          "strong": "Add to Home screen",
          "post": "(અથવા “Install app”) પસંદ કરો."
        },
        {
          "pre": "",
          "strong": "Install",
          "post": "પર ટૅપ કરો — Lostland તમારી હોમ સ્ક્રીન પર આવી જશે."
        }
      ],
      "laptopChrome": [
        {
          "pre": "ઍડ્રેસ બારના જમણા છેડે",
          "strong": "Install",
          "post": "પર ક્લિક કરો."
        },
        {
          "pre": "",
          "strong": "Install",
          "post": "પર ક્લિક કરો — Lostland ઍપની જેમ પોતાની અલગ વિન્ડોમાં ખૂલશે."
        }
      ],
      "laptopSafari": [
        {
          "pre": "",
          "strong": "File → Add to Dock",
          "post": "પસંદ કરો."
        },
        {
          "pre": "",
          "strong": "Add",
          "post": "પર ક્લિક કરો — Lostland ઍપની જેમ તમારા Dock માંથી ખૂલશે."
        }
      ],
      "startChrome": [
        {
          "pre": "ઉપર જમણી બાજુના",
          "strong": "મેનૂ",
          "post": "પર ક્લિક કરો, પછી Settings પર."
        },
        {
          "pre": "",
          "strong": "On startup",
          "post": "હેઠળ “Open a specific page or set of pages” પસંદ કરો."
        },
        {
          "pre": "“Add a new page” પર ક્લિક કરો,",
          "strong": "lostland.com",
          "post": "લખો અને “Add” પર ક્લિક કરો."
        }
      ],
      "startEdge": [
        {
          "pre": "ઉપર જમણી બાજુએ",
          "strong": "Settings and more",
          "post": "પર ક્લિક કરો, પછી Settings પર."
        },
        {
          "pre": "",
          "strong": "Start, home, and new tab page",
          "post": "પસંદ કરો."
        },
        {
          "pre": "“On startup” હેઠળ “Open custom sites” પસંદ કરો અને",
          "strong": "lostland.com",
          "post": "ઉમેરો."
        }
      ],
      "startSafari": [
        {
          "pre": "",
          "strong": "Safari → Settings",
          "post": "પસંદ કરો, પછી General પર ક્લિક કરો."
        },
        {
          "pre": "Homepage ખાનામાં",
          "strong": "lostland.com",
          "post": "લખો."
        },
        {
          "pre": "“New windows open with” ને",
          "strong": "Homepage",
          "post": "પર સેટ કરો."
        }
      ],
      "startFirefox": [
        {
          "pre": "ઉપર જમણી બાજુના",
          "strong": "મેનૂ",
          "post": "પર ક્લિક કરો, પછી Settings પર."
        },
        {
          "pre": "",
          "strong": "Home and startup",
          "post": "માં “New windows” ને “Custom URLs…” પર સેટ કરો."
        },
        {
          "pre": "“Choose a specific site” પર ક્લિક કરો અને",
          "strong": "lostland.com",
          "post": "લખો."
        }
      ],
      "startAndroid": [
        {
          "pre": "ઉપર જમણી બાજુના",
          "strong": "મેનૂ",
          "post": "પર ટૅપ કરો, પછી Settings પર."
        },
        {
          "pre": "“Advanced” હેઠળ",
          "strong": "Homepage",
          "post": "પર ટૅપ કરો."
        },
        {
          "pre": "કસ્ટમ પેજ પસંદ કરો અને",
          "strong": "lostland.com",
          "post": "લખો."
        }
      ]
    }
  },
  pa: {
    "modeInstall": "ਐਪ ਵਜੋਂ ਇੰਸਟਾਲ ਕਰੋ",
    "modeStart": "ਸ਼ੁਰੂਆਤੀ ਪੰਨਾ ਬਣਾਓ",
    "leads": {
      "install": {
        "ios": "ਇਸ ਐਪ ਨੂੰ ਆਪਣੀ ਹੋਮ ਸਕ੍ਰੀਨ ’ਤੇ ਸਾਂਭੋ",
        "android": "ਇਸ ਐਪ ਨੂੰ ਆਪਣੀ ਹੋਮ ਸਕ੍ਰੀਨ ’ਤੇ ਸਾਂਭੋ",
        "laptop": "ਇਸ ਐਪ ਨੂੰ ਆਪਣੇ ਲੈਪਟਾਪ ’ਤੇ ਸਾਂਭੋ"
      },
      "start": {
        "ios": "Lostland ਨੂੰ ਬੱਸ ਇੱਕ ਟੈਪ ਦੀ ਦੂਰੀ ’ਤੇ ਰੱਖੋ",
        "android": "Lostland ਨੂੰ Chrome ਦਾ ਹੋਮਪੇਜ ਬਣਾਓ",
        "laptop": "ਬ੍ਰਾਊਜ਼ਰ ਖੁੱਲ੍ਹਦਿਆਂ ਹੀ Lostland ਖੋਲ੍ਹੋ"
      }
    },
    "laptop": "ਲੈਪਟਾਪ",
    "chooseWhat": "ਚੁਣੋ ਕਿ ਕੀ ਸੈੱਟ ਕਰਨਾ ਹੈ",
    "chooseDevice": "ਆਪਣਾ ਡਿਵਾਈਸ ਚੁਣੋ",
    "chooseBrowser": "ਆਪਣਾ ਬ੍ਰਾਊਜ਼ਰ ਚੁਣੋ",
    "startNone": "iPhone ਅਤੇ iPad ’ਤੇ Safari ਅਤੇ Chrome ਤੁਹਾਡੇ ਚੁਣੇ ਪੰਨੇ ਨਾਲ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਦੇ — ਇਸ ਦੀ ਥਾਂ ਹੋਮ ਸਕ੍ਰੀਨ ਵਾਲਾ ਆਈਕਨ ਵਰਤੋ।",
    "showMeHow": "ਮੈਨੂੰ ਤਰੀਕਾ ਦੱਸੋ",
    "note": "ਤੁਹਾਡੀ ਤਰੱਕੀ ਅਤੇ ਸੈਟਿੰਗਾਂ ਇਸੇ ਡਿਵਾਈਸ ’ਤੇ ਸਾਂਭੀਆਂ ਜਾਂਦੀਆਂ ਹਨ।",
    "chromeOrEdge": "Chrome ਜਾਂ Edge",
    "safariMac": "Mac ’ਤੇ Safari",
    "steps": {
      "iosSafari": [
        {
          "pre": "ਟੂਲਬਾਰ ਵਿੱਚ",
          "strong": "Share",
          "post": "’ਤੇ ਟੈਪ ਕਰੋ।"
        },
        {
          "pre": "ਹੇਠਾਂ ਸਕ੍ਰੋਲ ਕਰੋ ਅਤੇ",
          "strong": "Add to Home Screen",
          "post": "ਚੁਣੋ।"
        },
        {
          "pre": "",
          "strong": "Add",
          "post": "’ਤੇ ਟੈਪ ਕਰੋ — Lostland ਤੁਹਾਡੀ ਹੋਮ ਸਕ੍ਰੀਨ ’ਤੇ ਆ ਜਾਵੇਗਾ।"
        }
      ],
      "androidChrome": [
        {
          "pre": "ਉੱਪਰ ਸੱਜੇ ਪਾਸੇ",
          "strong": "ਮੀਨੂ",
          "post": "’ਤੇ ਟੈਪ ਕਰੋ।"
        },
        {
          "pre": "",
          "strong": "Add to Home screen",
          "post": "(ਜਾਂ “Install app”) ਚੁਣੋ।"
        },
        {
          "pre": "",
          "strong": "Install",
          "post": "’ਤੇ ਟੈਪ ਕਰੋ — Lostland ਤੁਹਾਡੀ ਹੋਮ ਸਕ੍ਰੀਨ ’ਤੇ ਆ ਜਾਵੇਗਾ।"
        }
      ],
      "laptopChrome": [
        {
          "pre": "ਪਤਾ ਪੱਟੀ ਦੇ ਸੱਜੇ ਸਿਰੇ ’ਤੇ",
          "strong": "Install",
          "post": "’ਤੇ ਕਲਿੱਕ ਕਰੋ।"
        },
        {
          "pre": "",
          "strong": "Install",
          "post": "’ਤੇ ਕਲਿੱਕ ਕਰੋ — Lostland ਐਪ ਵਾਂਗ ਆਪਣੀ ਵੱਖਰੀ ਵਿੰਡੋ ਵਿੱਚ ਖੁੱਲ੍ਹੇਗਾ।"
        }
      ],
      "laptopSafari": [
        {
          "pre": "",
          "strong": "File → Add to Dock",
          "post": "ਚੁਣੋ।"
        },
        {
          "pre": "",
          "strong": "Add",
          "post": "’ਤੇ ਕਲਿੱਕ ਕਰੋ — Lostland ਤੁਹਾਡੇ Dock ਤੋਂ ਐਪ ਵਾਂਗ ਖੁੱਲ੍ਹੇਗਾ।"
        }
      ],
      "startChrome": [
        {
          "pre": "ਉੱਪਰ ਸੱਜੇ ਪਾਸੇ",
          "strong": "ਮੀਨੂ",
          "post": "’ਤੇ ਕਲਿੱਕ ਕਰੋ, ਫਿਰ Settings ’ਤੇ।"
        },
        {
          "pre": "",
          "strong": "On startup",
          "post": "ਹੇਠਾਂ “Open a specific page or set of pages” ਚੁਣੋ।"
        },
        {
          "pre": "“Add a new page” ’ਤੇ ਕਲਿੱਕ ਕਰੋ,",
          "strong": "lostland.com",
          "post": "ਲਿਖੋ ਅਤੇ “Add” ’ਤੇ ਕਲਿੱਕ ਕਰੋ।"
        }
      ],
      "startEdge": [
        {
          "pre": "ਉੱਪਰ ਸੱਜੇ ਪਾਸੇ",
          "strong": "Settings and more",
          "post": "’ਤੇ ਕਲਿੱਕ ਕਰੋ, ਫਿਰ Settings ’ਤੇ।"
        },
        {
          "pre": "",
          "strong": "Start, home, and new tab page",
          "post": "ਚੁਣੋ।"
        },
        {
          "pre": "“On startup” ਹੇਠਾਂ “Open custom sites” ਚੁਣੋ ਅਤੇ",
          "strong": "lostland.com",
          "post": "ਜੋੜੋ।"
        }
      ],
      "startSafari": [
        {
          "pre": "",
          "strong": "Safari → Settings",
          "post": "ਚੁਣੋ, ਫਿਰ General ’ਤੇ ਕਲਿੱਕ ਕਰੋ।"
        },
        {
          "pre": "Homepage ਖਾਨੇ ਵਿੱਚ",
          "strong": "lostland.com",
          "post": "ਲਿਖੋ।"
        },
        {
          "pre": "“New windows open with” ਨੂੰ",
          "strong": "Homepage",
          "post": "’ਤੇ ਸੈੱਟ ਕਰੋ।"
        }
      ],
      "startFirefox": [
        {
          "pre": "ਉੱਪਰ ਸੱਜੇ ਪਾਸੇ",
          "strong": "ਮੀਨੂ",
          "post": "’ਤੇ ਕਲਿੱਕ ਕਰੋ, ਫਿਰ Settings ’ਤੇ।"
        },
        {
          "pre": "",
          "strong": "Home and startup",
          "post": "ਵਿੱਚ “New windows” ਨੂੰ “Custom URLs…” ’ਤੇ ਸੈੱਟ ਕਰੋ।"
        },
        {
          "pre": "“Choose a specific site” ’ਤੇ ਕਲਿੱਕ ਕਰੋ ਅਤੇ",
          "strong": "lostland.com",
          "post": "ਲਿਖੋ।"
        }
      ],
      "startAndroid": [
        {
          "pre": "ਉੱਪਰ ਸੱਜੇ ਪਾਸੇ",
          "strong": "ਮੀਨੂ",
          "post": "’ਤੇ ਟੈਪ ਕਰੋ, ਫਿਰ Settings ’ਤੇ।"
        },
        {
          "pre": "“Advanced” ਹੇਠਾਂ",
          "strong": "Homepage",
          "post": "’ਤੇ ਟੈਪ ਕਰੋ।"
        },
        {
          "pre": "ਆਪਣੀ ਪਸੰਦ ਦਾ ਪੰਨਾ ਚੁਣੋ ਅਤੇ",
          "strong": "lostland.com",
          "post": "ਲਿਖੋ।"
        }
      ]
    }
  },
};
