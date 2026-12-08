/* Formulario de relevamiento del portfolio: un texto libre y después preguntas de opción múltiple.
   Sin IA. Habla con el backend Laravel (portfolio-api). */
(function () {
  // URL del backend en producción. Mientras esté vacía, el formulario solo aparece en local.
  var PROD_API = "https://luciaprograma-production.up.railway.app/api/chat";
  var LOCAL_API = "http://localhost:8000/api/chat";

  var isLocal = ["localhost", "127.0.0.1", ""].indexOf(location.hostname) !== -1;
  var API = isLocal ? LOCAL_API : PROD_API;
  var root = document.getElementById("lead-chat");
  if (!root || !API) return;

  // Arranca siempre en español; la persona puede cambiar con las banderas.
  var LANGS = ["es", "en", "pt"];
  var FLAG_NAMES = { es: "Español", en: "English", pt: "Português" };
  var lang = "es";
  try {
    var savedLang = sessionStorage.getItem("leadChatLang");
    if (LANGS.indexOf(savedLang) !== -1) lang = savedLang;
  } catch (e) { /* sin storage */ }

  var TEXTS = {
    es: {
      title: "Asistente",
      expand: "Agrandar",
      shrink: "Achicar",
      greeting: "¡Hola! Soy el asistente de Lucía. Contame qué tipo de negocio tenés y qué te gustaría resolver o tener.",
      placeholder: "Escribí tu mensaje…",
      send: "Enviar",
      next: "Siguiente",
      back: "Atrás",
      close: "Cerrar",
      sending: "Enviando…",
      step: "Paso {n} de {t}",
      hint: "Podés elegir todas las que necesites.",
      more: "Hay más opciones",
      other: "Otro",
      otherPlaceholder: "Contanos qué",
      pickOne: "Elegí al menos una opción, o marcá Otro y completalo.",
      otherEmpty: "Completá qué es Otro, o desmarcalo.",
      contactQ: "¿Cómo te contacta Lucía?",
      contactHint: "Te va a escribir para conversar sobre tu negocio.",
      name: "Nombre",
      namePlaceholder: "Tu nombre",
      contact: "WhatsApp o email",
      contactPlaceholder: "Ej.: 223 456 7890 o nombre@mail.com",
      nameEmpty: "Escribí tu nombre.",
      contactEmpty: "Escribí un WhatsApp o un email.",
      contactBad: "Revisá el dato: tiene que ser un email válido o un teléfono con código de área.",
      thanksTitle: "¡Gracias, {name}!",
      thanks: "Lucía recibió tu pedido y se va a comunicar con vos.",
      error: "No pude conectarme. Probá de nuevo en unos segundos.",
      busy: "Se iniciaron muchas conversaciones desde tu conexión. Probá de nuevo en un rato.",
      done: "Conversación terminada.",
      note: "No compartas datos sensibles."
    },
    en: {
      title: "Assistant",
      expand: "Expand",
      shrink: "Shrink",
      greeting: "Hi! I'm Lucía's assistant. Tell me what kind of business you have and what you'd like to solve or build.",
      placeholder: "Type your message…",
      send: "Send",
      next: "Next",
      back: "Back",
      close: "Close",
      sending: "Sending…",
      step: "Step {n} of {t}",
      hint: "You can choose as many as you need.",
      more: "More options below",
      other: "Other",
      otherPlaceholder: "Tell us what",
      pickOne: "Choose at least one option, or check Other and fill it in.",
      otherEmpty: "Fill in what Other is, or uncheck it.",
      contactQ: "How can Lucía reach you?",
      contactHint: "She'll write to you to talk about your business.",
      name: "Name",
      namePlaceholder: "Your name",
      contact: "WhatsApp or email",
      contactPlaceholder: "E.g. +54 223 456 7890 or name@mail.com",
      nameEmpty: "Enter your name.",
      contactEmpty: "Enter a WhatsApp number or an email.",
      contactBad: "Check it: it has to be a valid email or a phone number with area code.",
      thanksTitle: "Thank you, {name}!",
      thanks: "Lucía received your request and will get in touch with you.",
      error: "I couldn't connect. Please try again in a few seconds.",
      busy: "Too many conversations were started from your connection. Please try again later.",
      done: "Conversation finished.",
      note: "Don't share sensitive data."
    },
    pt: {
      title: "Assistente",
      expand: "Ampliar",
      shrink: "Reduzir",
      greeting: "Oi! Sou o assistente da Lucía. Me conta que tipo de negócio você tem e o que gostaria de resolver ou criar.",
      placeholder: "Escreva sua mensagem…",
      send: "Enviar",
      next: "Próximo",
      back: "Voltar",
      close: "Fechar",
      sending: "Enviando…",
      step: "Passo {n} de {t}",
      hint: "Você pode escolher todas as que precisar.",
      more: "Há mais opções",
      other: "Outro",
      otherPlaceholder: "Conte o quê",
      pickOne: "Escolha pelo menos uma opção, ou marque Outro e preencha.",
      otherEmpty: "Preencha o que é Outro, ou desmarque.",
      contactQ: "Como a Lucía entra em contato com você?",
      contactHint: "Ela vai te escrever para conversar sobre o seu negócio.",
      name: "Nome",
      namePlaceholder: "Seu nome",
      contact: "WhatsApp ou e-mail",
      contactPlaceholder: "Ex.: +54 223 456 7890 ou nome@mail.com",
      nameEmpty: "Escreva seu nome.",
      contactEmpty: "Escreva um WhatsApp ou um e-mail.",
      contactBad: "Confira: precisa ser um e-mail válido ou um telefone com código de área.",
      thanksTitle: "Obrigado, {name}!",
      thanks: "A Lucía recebeu seu pedido e vai entrar em contato com você.",
      error: "Não consegui conectar. Tente de novo em alguns segundos.",
      busy: "Muitas conversas foram iniciadas a partir da sua conexão. Tente de novo mais tarde.",
      done: "Conversa encerrada.",
      note: "Não compartilhe dados sensíveis."
    }
  };
  var T = TEXTS[lang];

  // Pasos y opciones: [clave, ícono de Font Awesome, etiquetas].
  // Las claves tienen que coincidir con InterviewPrompt::STEPS del backend.
  var STEPS = {
    actividades: {
      q: { es: "¿Qué hacés en tu negocio en el día a día?", en: "What do you do in your business day to day?", pt: "O que você faz no seu negócio no dia a dia?" },
      options: [
        ["consultas", "fas fa-comments", { es: "Atender consultas de clientes", en: "Answer customer inquiries", pt: "Atender consultas de clientes" }],
        ["turnos", "fas fa-calendar-check", { es: "Dar turnos o reservas", en: "Schedule appointments or bookings", pt: "Marcar horários ou reservas" }],
        ["presupuestos", "fas fa-file-signature", { es: "Armar presupuestos", en: "Prepare quotes", pt: "Fazer orçamentos" }],
        ["pedidos", "fas fa-clipboard-list", { es: "Tomar pedidos", en: "Take orders", pt: "Receber pedidos" }],
        ["venta_local", "fas fa-store", { es: "Vender en el local", en: "Sell in my store", pt: "Vender na loja" }],
        ["venta_online", "fas fa-globe", { es: "Vender por redes o por internet", en: "Sell on social media or online", pt: "Vender pelas redes ou pela internet" }],
        ["cobros", "fas fa-money-bill-wave", { es: "Cobrar y seguir pagos", en: "Collect and track payments", pt: "Cobrar e acompanhar pagamentos" }],
        ["facturar", "fas fa-file-invoice-dollar", { es: "Facturar", en: "Issue invoices", pt: "Emitir notas fiscais" }],
        ["stock", "fas fa-boxes-stacked", { es: "Controlar stock o mercadería", en: "Control stock or merchandise", pt: "Controlar estoque ou mercadorias" }],
        ["carga_productos", "fas fa-tags", { es: "Cargar productos o precios", en: "Load products or prices", pt: "Cadastrar produtos ou preços" }],
        ["proveedores", "fas fa-truck-ramp-box", { es: "Comprarles a proveedores", en: "Buy from suppliers", pt: "Comprar de fornecedores" }],
        ["envios", "fas fa-truck-fast", { es: "Hacer envíos o entregas", en: "Ship or deliver orders", pt: "Fazer envios ou entregas" }],
        ["fichas", "fas fa-address-card", { es: "Llevar fichas o historiales de clientes", en: "Keep customer records or histories", pt: "Manter fichas ou históricos de clientes" }],
        ["equipo", "fas fa-people-group", { es: "Coordinar a mi equipo", en: "Coordinate my team", pt: "Coordenar minha equipe" }]
      ]
    },
    dificultades: {
      q: { es: "¿Qué te complica hoy?", en: "What makes things hard for you today?", pt: "O que complica hoje?" },
      options: [
        ["carga_manual", "fas fa-keyboard", { es: "Cargo datos a mano y me lleva mucho tiempo", en: "I enter data by hand and it takes a lot of time", pt: "Digito dados à mão e isso leva muito tempo" }],
        ["info_repartida", "fas fa-shuffle", { es: "La información está repartida en muchos lugares", en: "Information is spread across many places", pt: "A informação está espalhada em muitos lugares" }],
        ["consultas_repetidas", "fas fa-repeat", { es: "Respondo las mismas consultas una y otra vez", en: "I answer the same questions over and over", pt: "Respondo as mesmas perguntas várias vezes" }],
        ["se_escapan", "fas fa-triangle-exclamation", { es: "Se me escapan turnos, pedidos o pagos", en: "Appointments, orders or payments slip through", pt: "Perco horários, pedidos ou pagamentos" }],
        ["stock_no_coincide", "fas fa-box-open", { es: "El stock no coincide con lo que tengo", en: "Stock doesn't match what I actually have", pt: "O estoque não bate com o que tenho" }],
        ["numeros", "fas fa-chart-line", { es: "No tengo claros mis números", en: "I don't have a clear view of my numbers", pt: "Não tenho meus números claros" }],
        ["apps_sueltas", "fas fa-puzzle-piece", { es: "Uso muchas aplicaciones que no se conectan entre sí", en: "I use many apps that don't connect with each other", pt: "Uso muitos aplicativos que não se conectam entre si" }],
        ["comisiones", "fas fa-percent", { es: "Pago comisiones o planes que no paran de subir", en: "I pay fees or plans that keep going up", pt: "Pago comissões ou planos que não param de subir" }],
        ["visibilidad", "fas fa-magnifying-glass", { es: "Mis clientes no me encuentran en internet", en: "My customers can't find me online", pt: "Meus clientes não me encontram na internet" }]
      ]
    },
    herramientas: {
      q: { es: "¿Con qué trabajás hoy?", en: "What do you work with today?", pt: "Com o que você trabalha hoje?" },
      options: [
        ["papel", "fas fa-book", { es: "Papel o cuaderno", en: "Paper or notebook", pt: "Papel ou caderno" }],
        ["excel", "fas fa-table", { es: "Excel o planillas", en: "Excel or spreadsheets", pt: "Excel ou planilhas" }],
        ["whatsapp", "fab fa-whatsapp", { es: "WhatsApp", en: "WhatsApp", pt: "WhatsApp" }],
        ["redes", "fab fa-instagram", { es: "Instagram u otras redes", en: "Instagram or other social media", pt: "Instagram ou outras redes" }],
        ["mail", "fas fa-envelope", { es: "Mail", en: "Email", pt: "E-mail" }],
        ["plataforma", "fas fa-cart-shopping", { es: "Tiendanube, Mercado Libre u otra plataforma", en: "Tiendanube, Mercado Libre or another platform", pt: "Tiendanube, Mercado Libre ou outra plataforma" }],
        ["mercadopago", "fas fa-credit-card", { es: "Mercado Pago", en: "Mercado Pago", pt: "Mercado Pago" }],
        ["arca", "fas fa-receipt", { es: "Facturador de ARCA", en: "ARCA invoicing tool", pt: "Emissor de notas da ARCA" }],
        ["programa", "fas fa-desktop", { es: "Un programa o sistema propio", en: "My own program or system", pt: "Um programa ou sistema próprio" }]
      ]
    },
    equipo: {
      q: { es: "¿Quiénes trabajan en el negocio?", en: "Who works in the business?", pt: "Quem trabalha no negócio?" },
      exclusive: { solo_yo: ["socios", "empleados"] },
      options: [
        ["solo_yo", "fas fa-user", { es: "Solo yo", en: "Just me", pt: "Só eu" }],
        ["socios", "fas fa-handshake", { es: "Socios o familia", en: "Partners or family", pt: "Sócios ou família" }],
        ["empleados", "fas fa-user-tie", { es: "Empleados", en: "Employees", pt: "Funcionários" }],
        ["clientes_entran", "fas fa-users", { es: "Mis clientes también tendrían que poder entrar (para pedir, reservar o comprar)", en: "My customers would also need access (to order, book or buy)", pt: "Meus clientes também precisariam entrar (para pedir, reservar ou comprar)" }]
      ]
    },
    objetivos: {
      q: { es: "¿Qué te gustaría lograr?", en: "What would you like to achieve?", pt: "O que você gostaria de conseguir?" },
      options: [
        ["ahorrar_tiempo", "fas fa-clock", { es: "Ahorrar tiempo en tareas que repito todos los días", en: "Save time on tasks I repeat every day", pt: "Economizar tempo em tarefas que repito todo dia" }],
        ["todo_junto", "fas fa-layer-group", { es: "Tener todo en un solo lugar", en: "Have everything in one place", pt: "Ter tudo em um só lugar" }],
        ["autogestion", "fas fa-hand-pointer", { es: "Que mis clientes puedan reservar, pedir o comprar solos", en: "Let my customers book, order or buy on their own", pt: "Que meus clientes possam reservar, pedir ou comprar sozinhos" }],
        ["tienda_propia", "fas fa-bag-shopping", { es: "Vender por internet con mi propia tienda", en: "Sell online with my own store", pt: "Vender pela internet com minha própria loja" }],
        ["presencia", "fas fa-window-maximize", { es: "Mostrar mi negocio en internet", en: "Show my business online", pt: "Mostrar meu negócio na internet" }],
        ["facturar_cobrar", "fas fa-cash-register", { es: "Facturar y cobrar sin hacerlo a mano", en: "Invoice and get paid without doing it by hand", pt: "Emitir notas e cobrar sem fazer à mão" }],
        ["avisos", "fas fa-bell", { es: "Que mis clientes reciban avisos automáticos", en: "Have my customers get automatic notifications", pt: "Que meus clientes recebam avisos automáticos" }],
        ["numeros", "fas fa-chart-pie", { es: "Ver mis números claros", en: "See my numbers clearly", pt: "Ver meus números com clareza" }],
        ["independencia", "fas fa-unlock", { es: "Dejar de depender de una plataforma", en: "Stop depending on a platform", pt: "Deixar de depender de uma plataforma" }]
      ]
    }
  };

  var ORDER = ["actividades", "dificultades", "herramientas", "equipo", "objetivos", "contacto"];

  // No se guarda nada en el navegador: cerrar el panel o recargar la página arranca de cero.
  function newState() {
    return { leadId: null, intro: "", step: "intro", answers: {}, draft: emptyDraft(), contact: { name: "", contact: "" }, notice: "", invalid: "", done: false };
  }
  function emptyDraft() { return { selected: [], otherOn: false, otherText: "" }; }

  var state = newState();
  var busy = false;

  var SPARKLE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.4 4.6 2.9 7.5 8 8-5.1.5-7.6 3.4-8 8-.4-4.6-2.9-7.5-8-8 5.1-.5 7.6-3.4 8-8z"/>' +
    '<path d="M19 15c.2 1.8 1 2.8 3 3-2 .2-2.8 1.2-3 3-.2-1.8-1-2.8-3-3 2-.2 2.8-1.2 3-3z"/></svg>';

  root.innerHTML =
    '<button type="button" class="lead-chat-fab" aria-label="' + T.title + '" title="' + T.title + '">' + SPARKLE + "</button>" +
    '<div class="lead-chat-panel" role="dialog" aria-label="' + T.title + '" hidden>' +
      '<div class="lead-chat-head">' +
        '<span class="lead-chat-title">' + T.title + "</span>" +
        '<div class="lead-chat-langs"></div>' +
        '<div class="lead-chat-actions">' +
          '<button type="button" class="lead-chat-expand" title="' + T.expand + '" aria-label="' + T.expand + '"><i class="fas fa-up-right-and-down-left-from-center"></i></button>' +
          '<button type="button" class="lead-chat-close" title="' + T.close + '" aria-label="' + T.close + '"><i class="fas fa-xmark"></i></button>' +
        "</div>" +
      "</div>" +
      '<div class="lead-chat-log" aria-live="polite"></div>' +
      '<div class="lc-stage" hidden></div>' +
      '<form class="lead-chat-form">' +
        '<textarea rows="1" maxlength="1000" placeholder="' + T.placeholder + '" aria-label="' + T.placeholder + '"></textarea>' +
        '<button type="submit" aria-label="' + T.send + '"><i class="fas fa-paper-plane"></i></button>' +
      "</form>" +
      '<p class="lead-chat-note">' + T.note + "</p>" +
    "</div>";

  var fab = root.querySelector(".lead-chat-fab");
  var panel = root.querySelector(".lead-chat-panel");
  var log = root.querySelector(".lead-chat-log");
  var stage = root.querySelector(".lc-stage");
  var form = root.querySelector(".lead-chat-form");
  var input = form.querySelector("textarea");
  var sendBtn = form.querySelector("button");
  var expandBtn = root.querySelector(".lead-chat-expand");

  // Botón arrastrable: se puede mover por toda la pantalla. Si se arrastró, no abre el chat.
  var drag = null;
  var dragged = false;
  var POS_KEY = "leadChatFabPos";

  var customPos = false;
  try {
    var pos = JSON.parse(sessionStorage.getItem(POS_KEY));
    if (pos) { placeFab(pos.x, pos.y); customPos = true; }
  } catch (e) { /* sin storage */ }

  // Posición inicial: arriba a la izquierda de la foto de perfil (en pantallas angostas queda abajo a la derecha).
  function defaultFabPos() {
    if (customPos) return;
    var avatar = document.querySelector(".hero-side .avatar");
    if (!avatar || window.innerWidth <= 760) {
      fab.style.left = fab.style.top = fab.style.right = fab.style.bottom = "";
      return;
    }
    var r = avatar.getBoundingClientRect();
    placeFab(r.left - 54, r.top + window.scrollY - 33);
  }
  defaultFabPos();
  window.addEventListener("load", defaultFabPos);

  fab.addEventListener("pointerdown", function (e) {
    var r = fab.getBoundingClientRect();
    drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY };
    dragged = false;
    fab.setPointerCapture(e.pointerId);
  });

  fab.addEventListener("pointermove", function (e) {
    if (!drag) return;
    if (!dragged && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) < 6) return;
    dragged = true;
    fab.classList.add("dragging");
    placeFab(e.clientX - drag.dx, e.clientY - drag.dy);
  });

  fab.addEventListener("pointerup", function () {
    if (dragged) {
      var r = fab.getBoundingClientRect();
      customPos = true;
      try { sessionStorage.setItem(POS_KEY, JSON.stringify({ x: r.left, y: r.top })); } catch (e) { /* sin storage */ }
    }
    fab.classList.remove("dragging");
    drag = null;
  });

  window.addEventListener("resize", function () {
    if (!customPos) return defaultFabPos();
    var r = fab.getBoundingClientRect();
    placeFab(r.left, r.top);
  });

  function placeFab(x, y) {
    var size = fab.offsetWidth || 56;
    var maxX = window.innerWidth - size - 8;
    var maxY = window.innerHeight - size - 8;
    fab.style.left = Math.min(Math.max(8, x), maxX) + "px";
    fab.style.top = Math.min(Math.max(8, y), maxY) + "px";
    fab.style.right = "auto";
    fab.style.bottom = "auto";
  }

  fab.addEventListener("click", function () {
    if (dragged) { dragged = false; return; }
    panel.hidden = false;
    fab.hidden = true;
    render();
    input.focus();
  });

  root.querySelector(".lead-chat-close").addEventListener("click", function () {
    panel.hidden = true;
    panel.classList.remove("expanded");
    setExpandIcon(false);
    fab.hidden = false;
    reset();
  });

  // Cerrar el chat borra la conversación: la próxima vez arranca de cero.
  function reset() {
    state = newState();
    busy = false;
    input.value = "";
    autoGrow();
    render();
  }

  expandBtn.addEventListener("click", function () {
    setExpandIcon(panel.classList.toggle("expanded"));
  });

  function setExpandIcon(expanded) {
    var label = expanded ? T.shrink : T.expand;
    expandBtn.title = label;
    expandBtn.setAttribute("aria-label", label);
    expandBtn.innerHTML = expanded
      ? '<i class="fas fa-down-left-and-up-right-to-center"></i>'
      : '<i class="fas fa-up-right-and-down-left-from-center"></i>';
  }

  var langsBox = root.querySelector(".lead-chat-langs");
  renderLangs();

  langsBox.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-lang]");
    if (!btn) return;
    setLang(btn.getAttribute("data-lang"));
  });

  function renderLangs() {
    langsBox.innerHTML = LANGS.filter(function (l) { return l !== lang; }).map(function (l) {
      return '<button type="button" data-lang="' + l + '" title="' + FLAG_NAMES[l] + '" aria-label="' + FLAG_NAMES[l] + '">' +
        '<img src="img/' + l.toUpperCase() + '.png" alt="' + FLAG_NAMES[l] + '" /></button>';
    }).join("");
  }

  function setLang(newLang) {
    lang = newLang;
    T = TEXTS[lang];
    try { sessionStorage.setItem("leadChatLang", lang); } catch (e) { /* sin storage */ }
    root.querySelector(".lead-chat-title").textContent = T.title;
    panel.setAttribute("aria-label", T.title);
    fab.title = T.title;
    fab.setAttribute("aria-label", T.title);
    input.placeholder = T.placeholder;
    input.setAttribute("aria-label", T.placeholder);
    sendBtn.setAttribute("aria-label", T.send);
    root.querySelector(".lead-chat-close").title = T.close;
    root.querySelector(".lead-chat-close").setAttribute("aria-label", T.close);
    root.querySelector(".lead-chat-note").textContent = T.note;
    setExpandIcon(panel.classList.contains("expanded"));
    renderLangs();
    render();
  }


  input.addEventListener("input", autoGrow);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  // Paso inicial: el texto libre crea el pedido.
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || busy || state.step !== "intro") return;
    post({ step: "intro", text: text }, function (d) {
      state.leadId = d.lead_id;
      state.intro = text;
      input.value = "";
      autoGrow();
      goTo(ORDER[0]);
    });
  });

  function goTo(step) {
    state.step = step;
    var saved = state.answers[step];
    state.draft = saved
      ? { selected: saved.selected.slice(), otherOn: saved.otherOn, otherText: saved.otherText }
      : emptyDraft();
    state.notice = "";
    state.invalid = "";
    render();
    var body = stage.querySelector(".lc-body");
    if (body) body.scrollTop = 0;
    updateMore();
    // El foco va al título de la pregunta (lo anuncia el lector de pantalla) o al primer campo del contacto.
    var target = stage.querySelector(".lc-input") || stage.querySelector(".lc-q");
    if (target) target.focus({ preventScroll: true });
  }

  function post(body, onOk) {
    busy = true;
    state.notice = "";
    body.lang = lang;
    if (state.leadId) body.lead_id = state.leadId;
    render();

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body)
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) {
          return { ok: r.ok, status: r.status, data: data };
        });
      })
      .then(function (res) {
        busy = false;
        if (res.ok) return onOk(res.data || {});
        state.notice = res.status === 429 ? T.busy : T.error;
        render();
      })
      .catch(function () {
        busy = false;
        state.notice = T.error;
        render();
      });
  }

  function fill(text, values) {
    return text.replace(/\{(\w+)\}/g, function (m, k) { return values[k]; });
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(cls) {
    var i = el("i", cls);
    i.setAttribute("aria-hidden", "true");
    return i;
  }

  function render() {
    var onIntro = state.step === "intro" && !state.done;
    log.hidden = !onIntro;
    form.hidden = !onIntro;
    stage.hidden = onIntro;
    input.disabled = busy;
    sendBtn.disabled = busy;
    panel.classList.toggle("lc-steps", !onIntro);
    panel.classList.toggle("lc-finished", state.done);

    if (onIntro) {
      log.innerHTML = "";
      bubble("assistant", T.greeting);
      if (busy) bubble("assistant typing", T.sending);
      if (state.notice) bubble("error", state.notice);
      log.scrollTop = log.scrollHeight;
      return;
    }

    stage.innerHTML = "";
    if (state.done) return renderDone();
    if (state.step === "contacto") return renderContact();
    renderOptions(state.step);
  }

  function header() {
    var n = ORDER.indexOf(state.step) + 1;
    var top = el("div", "lc-top");
    var bar = el("div", "lc-bar");
    var fillBar = el("span");
    fillBar.style.width = Math.round((n / ORDER.length) * 100) + "%";
    bar.appendChild(fillBar);
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "1");
    bar.setAttribute("aria-valuemax", String(ORDER.length));
    bar.setAttribute("aria-valuenow", String(n));
    top.appendChild(bar);
    top.appendChild(el("p", "lc-count", fill(T.step, { n: n, t: ORDER.length })));
    return top;
  }

  function footer(onNext, nextLabel) {
    var foot = el("div", "lc-foot");
    if (ORDER.indexOf(state.step) > 0) {
      var back = el("button", "lc-btn lc-ghost");
      back.type = "button";
      back.disabled = busy;
      back.appendChild(icon("fas fa-arrow-left"));
      back.appendChild(el("span", null, T.back));
      back.addEventListener("click", function () {
        if (!busy) goTo(ORDER[ORDER.indexOf(state.step) - 1]);
      });
      foot.appendChild(back);
    }
    if (state.notice) {
      var err = el("p", "lc-error", state.notice);
      err.setAttribute("role", "alert");
      foot.appendChild(err);
    }
    var next = el("button", "lc-btn lc-primary");
    next.type = "button";
    next.disabled = busy;
    next.appendChild(el("span", null, busy ? T.sending : nextLabel));
    if (!busy) next.appendChild(icon(state.step === "contacto" ? "fas fa-paper-plane" : "fas fa-arrow-right"));
    next.addEventListener("click", onNext);
    foot.appendChild(next);
    return foot;
  }

  function renderOptions(stepKey) {
    var step = STEPS[stepKey];
    var d = state.draft;

    stage.appendChild(header());
    var body = el("div", "lc-body");
    var title = el("h3", "lc-q", step.q[lang]);
    title.tabIndex = -1;
    body.appendChild(title);
    body.appendChild(el("p", "lc-hint", T.hint));

    var grid = el("div", "lc-grid");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", step.q[lang]);

    step.options.forEach(function (o) {
      var c = card(o[1], o[2][lang], d.selected.indexOf(o[0]) !== -1, function () {
        var i = d.selected.indexOf(o[0]);
        if (i !== -1) {
          d.selected.splice(i, 1);
        } else {
          d.selected.push(o[0]);
          applyExclusive(step, o[0], d);
        }
        syncCards();
      });
      c.setAttribute("data-key", o[0]);
      grid.appendChild(c);
    });

    grid.appendChild(card("fas fa-pen", T.other, d.otherOn, function () {
      state.notice = "";
      state.invalid = "";
      d.otherOn = !d.otherOn;
      rerenderKeepingScroll();
      if (d.otherOn) {
        var o = stage.querySelector(".lc-other");
        if (o) o.focus();
      }
    }));
    body.appendChild(grid);

    if (d.otherOn) {
      var other = el("input", "lc-input lc-other");
      other.type = "text";
      other.maxLength = 500;
      other.placeholder = T.otherPlaceholder;
      other.setAttribute("aria-label", T.other);
      other.value = d.otherText;
      other.disabled = busy;
      if (state.invalid === "other") other.setAttribute("aria-invalid", "true");
      other.addEventListener("input", function () { d.otherText = other.value; });
      other.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); submitOptions(stepKey); }
      });
      body.appendChild(other);
    }

    stage.appendChild(scrollable(body));
    stage.appendChild(footer(function () { submitOptions(stepKey); }, T.next));
    updateMore();
  }

  // Si las opciones no entran en pantalla, se avisa con un degradé y un botón "Hay más opciones"
  // que baja la lista. Desaparece cuando se llega al final.
  function scrollable(body) {
    var wrap = el("div", "lc-scroll");
    var more = el("button", "lc-more");
    more.type = "button";
    more.appendChild(el("span", null, T.more));
    more.appendChild(icon("fas fa-arrow-down"));
    more.addEventListener("click", function () {
      body.scrollBy({ top: body.clientHeight * 0.7, behavior: "smooth" });
    });
    body.addEventListener("scroll", updateMore);
    wrap.appendChild(body);
    wrap.appendChild(more);
    return wrap;
  }

  function updateMore() {
    var wrap = stage.querySelector(".lc-scroll");
    var body = stage.querySelector(".lc-body");
    if (!wrap || !body) return;
    var hasMore = body.scrollHeight - body.scrollTop - body.clientHeight > 8;
    wrap.classList.toggle("lc-has-more", hasMore);
  }

  window.addEventListener("resize", updateMore);

  // Actualiza las tarjetas marcadas sin volver a dibujar el paso, y borra el aviso de error.
  function syncCards() {
    var d = state.draft;
    Array.prototype.forEach.call(stage.querySelectorAll(".lc-card[data-key]"), function (c) {
      c.setAttribute("aria-pressed", d.selected.indexOf(c.getAttribute("data-key")) !== -1 ? "true" : "false");
    });
    if (state.notice) {
      state.notice = "";
      var err = stage.querySelector(".lc-error");
      if (err) err.remove();
    }
  }

  // Si una opción excluye a otras (por ejemplo "Solo yo" con "Empleados"), elegirla desmarca las otras, y al revés.
  function applyExclusive(step, picked, d) {
    var ex = step.exclusive || {};
    Object.keys(ex).forEach(function (key) {
      var others = ex[key];
      if (picked === key) {
        d.selected = d.selected.filter(function (k) { return others.indexOf(k) === -1; });
      } else if (others.indexOf(picked) !== -1) {
        d.selected = d.selected.filter(function (k) { return k !== key; });
      }
    });
  }

  function rerenderKeepingScroll() {
    var body = stage.querySelector(".lc-body");
    var top = body ? body.scrollTop : 0;
    var focusedIndex = Array.prototype.indexOf.call(stage.querySelectorAll(".lc-card"), document.activeElement);
    render();
    body = stage.querySelector(".lc-body");
    if (body) body.scrollTop = top;
    updateMore();
    var cards = stage.querySelectorAll(".lc-card");
    if (focusedIndex !== -1 && cards[focusedIndex]) cards[focusedIndex].focus({ preventScroll: true });
  }

  function card(iconCls, text, pressed, onToggle) {
    var b = el("button", "lc-card");
    b.type = "button";
    b.disabled = busy;
    b.setAttribute("aria-pressed", pressed ? "true" : "false");
    var ico = el("span", "lc-ico");
    ico.appendChild(icon(iconCls));
    var check = el("span", "lc-check");
    check.appendChild(icon("fas fa-check"));
    b.appendChild(ico);
    b.appendChild(el("span", "lc-label", text));
    b.appendChild(check);
    b.addEventListener("click", onToggle);
    return b;
  }

  function submitOptions(stepKey) {
    if (busy) return;
    var d = state.draft;
    var other = d.otherOn ? d.otherText.trim() : "";
    state.invalid = "";
    if (d.otherOn && !other) { state.notice = T.otherEmpty; state.invalid = "other"; return rerenderKeepingScroll(); }
    if (!d.selected.length && !other) { state.notice = T.pickOne; return rerenderKeepingScroll(); }

    var answer = { selected: d.selected.slice(), otherOn: !!other, otherText: other };
    post({ step: stepKey, opciones: answer.selected, otro: other }, function () {
      state.answers[stepKey] = answer;
      goTo(ORDER[ORDER.indexOf(stepKey) + 1]);
    });
  }

  function validContact(v) {
    if (v.indexOf("@") !== -1) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    return v.replace(/\D/g, "").length >= 8;
  }

  function renderContact() {
    var c = state.contact;
    stage.appendChild(header());
    var body = el("div", "lc-body");
    body.appendChild(el("h3", "lc-q", T.contactQ));
    body.appendChild(el("p", "lc-hint", T.contactHint));

    function field(id, labelText, placeholder, value, max, onInput, autocomplete) {
      var wrap = el("div", "lc-field");
      var lab = el("label", null, labelText);
      lab.htmlFor = id;
      var inp = el("input", "lc-input");
      inp.id = id;
      inp.type = "text";
      inp.maxLength = max;
      inp.placeholder = placeholder;
      inp.value = value;
      inp.disabled = busy;
      inp.autocomplete = autocomplete;
      if (state.invalid === id) inp.setAttribute("aria-invalid", "true");
      inp.addEventListener("input", function () { onInput(inp.value); });
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); submitContact(); }
      });
      wrap.appendChild(lab);
      wrap.appendChild(inp);
      return wrap;
    }

    body.appendChild(field("lc-name", T.name, T.namePlaceholder, c.name, 120, function (v) { c.name = v; }, "name"));
    body.appendChild(field("lc-contact", T.contact, T.contactPlaceholder, c.contact, 160, function (v) { c.contact = v; }, "on"));
    stage.appendChild(body);
    stage.appendChild(footer(submitContact, T.send));
  }

  function submitContact() {
    if (busy) return;
    var c = state.contact;
    var n = c.name.trim();
    var k = c.contact.trim();
    state.invalid = "";
    if (!n) { state.notice = T.nameEmpty; state.invalid = "lc-name"; return renderAndFocusInvalid(); }
    if (!k) { state.notice = T.contactEmpty; state.invalid = "lc-contact"; return renderAndFocusInvalid(); }
    if (!validContact(k)) { state.notice = T.contactBad; state.invalid = "lc-contact"; return renderAndFocusInvalid(); }
    post({ step: "contacto", nombre: n, contacto: k }, function () {
      state.done = true;
      render();
    });
  }

  function renderAndFocusInvalid() {
    render();
    var f = document.getElementById(state.invalid);
    if (f) f.focus();
  }

  function renderDone() {
    var box = el("div", "lc-done");
    var ico = el("div", "lc-done-ico");
    ico.appendChild(icon("fas fa-check"));
    box.appendChild(ico);
    box.appendChild(el("h3", null, fill(T.thanksTitle, { name: state.contact.name.trim().split(/\s+/)[0] })));
    box.appendChild(el("p", null, T.thanks));
    box.appendChild(el("small", null, T.done));
    stage.appendChild(box);
  }

  function bubble(role, text) {
    log.appendChild(el("div", "lead-chat-msg " + role, text)); // textContent: nunca se interpreta HTML
  }

  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 140) + "px";
  }

})();
