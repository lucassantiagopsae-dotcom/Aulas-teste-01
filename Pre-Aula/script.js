const WHATSAPP_NUMBER = "5500000000000";

const steps = [
  {
    id: "objetivo",
    type: "choice",
    title: "Qual é o seu principal objetivo com o consórcio?",
    options: [
      "Comprar minha primeira casa",
      "Trocar de casa ou apartamento",
      "Comprar um imóvel para investimento",
      "Comprar um terreno",
      "Construir ou reformar",
      "Ainda estou avaliando",
    ],
  },
  {
    id: "valor",
    type: "choice",
    title: "Qual valor aproximado do imóvel que você pretende adquirir?",
    options: [
      "Até R$ 200 mil",
      "De R$ 200 mil a R$ 350 mil",
      "De R$ 350 mil a R$ 500 mil",
      "De R$ 500 mil a R$ 750 mil",
      "De R$ 750 mil a R$ 1 milhão",
      "Acima de R$ 1 milhão",
      "Ainda não sei",
    ],
  },
  {
    id: "prazo",
    type: "choice",
    title: "Quando você pretende adquirir esse imóvel?",
    options: [
      "Assim que possível",
      "Nos próximos 6 meses",
      "Entre 6 e 12 meses",
      "Entre 1 e 2 anos",
      "Daqui a mais de 2 anos",
      "Ainda estou apenas pesquisando",
    ],
  },
  {
    id: "renda",
    type: "choice",
    title: "Qual é a sua faixa de renda mensal?",
    options: [
      "Até R$ 3.000",
      "De R$ 3.000 a R$ 6.000",
      "De R$ 6.000 a R$ 10.000",
      "De R$ 10.000 a R$ 15.000",
      "Acima de R$ 15.000",
    ],
  },
  {
    id: "contato",
    type: "contact",
    title: "Para finalizar, como podemos falar com você?",
    fields: [
      {
        id: "nome",
        inputType: "text",
        autocomplete: "name",
        label: "Nome",
        placeholder: "Digite seu nome",
        required: true,
      },
      {
        id: "telefone",
        inputType: "tel",
        autocomplete: "tel",
        label: "WhatsApp",
        placeholder: "(00) 00000-0000",
        required: true,
      },
      {
        id: "email",
        inputType: "email",
        autocomplete: "email",
        label: "E-mail",
        placeholder: "seunome@email.com",
        required: true,
      },
    ],
    final: true,
  },
  {
    type: "success",
  },
];

const simulator = document.querySelector("#simulator");
const progressLabel = document.querySelector("#progressLabel");
const progressCount = document.querySelector("#progressCount");
const progressBar = document.querySelector("#progressBar");
const answers = {};
let currentStep = 0;

const collectableSteps = steps.filter((step) => step.id);

function stepProgress(index) {
  const activeStep = steps[index];

  if (activeStep.type === "success") {
    return { label: "Concluído", count: `${collectableSteps.length}/${collectableSteps.length}`, percent: 100 };
  }

  const currentCollectable = steps
    .slice(0, index + 1)
    .filter((step) => step.id)
    .length;
  const percent = Math.round(((currentCollectable - 1) / collectableSteps.length) * 100);

  return {
    label: `Etapa ${currentCollectable} de ${collectableSteps.length}`,
    count: `${currentCollectable}/${collectableSteps.length}`,
    percent,
  };
}

function updateProgress() {
  const progress = stepProgress(currentStep);
  progressLabel.textContent = progress.label;
  progressCount.textContent = progress.count;
  progressBar.style.width = `${progress.percent}%`;
}

function render() {
  updateProgress();
  const step = steps[currentStep];

  if (step.type === "choice") {
    const buttons = step.options
      .map(
        (option) => {
          const selected = answers[step.id] === option;

          return `
          <button
            class="choice-button${selected ? " selected" : ""}"
            type="button"
            data-value="${escapeAttribute(option)}"
            aria-pressed="${selected}"
          >
            ${option}
          </button>
        `;
        },
      )
      .join("");

    simulator.innerHTML = `
      <div class="form-step">
        <h3>${step.title}</h3>
        <div class="choice-grid">${buttons}</div>
        <p class="error-message" data-error></p>
        <div class="form-actions">
          ${currentStep === 0
            ? `<a class="button button-secondary" href="index.html">Voltar</a>`
            : `<button class="button button-secondary" type="button" data-back>Voltar</button>`}
          <button class="button" type="button" data-submit-choice>Avançar</button>
        </div>
      </div>
    `;
  }

  if (step.type === "input" || step.type === "textarea") {
    const savedValue = answers[step.id] || "";
    const field =
      step.type === "textarea"
        ? `<textarea class="input-control" id="${step.id}" placeholder="${step.placeholder}" ${
            step.required ? "required" : ""
          }>${escapeHtml(savedValue)}</textarea>`
        : `<input class="input-control" id="${step.id}" type="${step.inputType}" value="${escapeAttribute(
            savedValue,
          )}" placeholder="${step.placeholder}" ${step.required ? "required" : ""}>`;

    simulator.innerHTML = `
      <div class="form-step">
        <h3>${step.title}</h3>
        <div class="input-wrap">
          ${field}
          <p class="error-message" data-error></p>
        </div>
        <div class="form-actions">
          <button class="button button-secondary" type="button" data-back>Voltar</button>
          <button class="button" type="button" data-submit-step>
            ${step.final ? "Finalizar simulação" : "Continuar"}
          </button>
        </div>
      </div>
    `;

    const input = document.querySelector(`#${step.id}`);
    input.focus({ preventScroll: true });

    if (step.id === "telefone") {
      input.addEventListener("input", maskPhone);
    }

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && step.type !== "textarea") {
        event.preventDefault();
        submitInputStep();
      }
    });
  }

  if (step.type === "contact") {
    const fields = step.fields
      .map((field) => {
        const savedValue = answers[field.id] || "";
        return `
          <div class="input-wrap">
            <label class="field-label" for="${field.id}">${field.label}</label>
            <input
              class="input-control"
              id="${field.id}"
              type="${field.inputType}"
              autocomplete="${field.autocomplete}"
              value="${escapeAttribute(savedValue)}"
              placeholder="${field.placeholder}"
              ${field.required ? "required" : ""}
            >
            <p class="error-message" data-error="${field.id}"></p>
          </div>
        `;
      })
      .join("");

    simulator.innerHTML = `
      <div class="form-step">
        <h3>${step.title}</h3>
        <div class="contact-fields">${fields}</div>
        <div class="form-actions">
          <button class="button button-secondary" type="button" data-back>Voltar</button>
          <button class="button" type="button" data-submit-contact>Finalizar simulação</button>
        </div>
      </div>
    `;

    const telefoneField = document.querySelector("#telefone");
    if (telefoneField) {
      telefoneField.addEventListener("input", maskPhone);
    }

    step.fields.forEach((field) => {
      document.querySelector(`#${field.id}`).addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          submitContactStep();
        }
      });
    });
  }

  if (step.type === "success") {
    const name = escapeHtml(answers.nome || "tudo certo");
    const classification = classifyLead();
    const whatsappText = encodeURIComponent(
      `Olá, sou ${answers.nome || ""}. Acabei de fazer a simulação de consórcio imobiliário no site da Larvia e gostaria de falar com um especialista.`,
    );

    localStorage.setItem(
      "larviaLead",
      JSON.stringify({
        createdAt: new Date().toISOString(),
        classification,
        answers,
      }),
    );

    simulator.innerHTML = `
      <div class="form-step">
        <h3>Pronto, ${name}. Recebemos sua simulação.</h3>
        <div class="form-actions">
          <a class="button" href="https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}" target="_blank" rel="noopener">
            Falar com um especialista no WhatsApp
          </a>
          <button class="button button-secondary" type="button" data-restart>Refazer simulação</button>
        </div>
      </div>
    `;
  }

  bindStepEvents();
}

function bindStepEvents() {
  document.querySelectorAll("[data-next]").forEach((button) => {
    button.addEventListener("click", nextStep);
  });

  document.querySelectorAll("[data-back]").forEach((button) => {
    button.addEventListener("click", previousStep);
  });

  document.querySelectorAll("[data-submit-step]").forEach((button) => {
    button.addEventListener("click", submitInputStep);
  });

  document.querySelectorAll("[data-submit-choice]").forEach((button) => {
    button.addEventListener("click", submitChoiceStep);
  });

  document.querySelectorAll("[data-submit-contact]").forEach((button) => {
    button.addEventListener("click", submitContactStep);
  });

  document.querySelectorAll("[data-restart]").forEach((button) => {
    button.addEventListener("click", restart);
  });

  document.querySelectorAll(".choice-button").forEach((button) => {
    button.addEventListener("click", () => {
      const step = steps[currentStep];
      answers[step.id] = button.dataset.value;
      document.querySelectorAll(".choice-button").forEach((option) => {
        option.classList.remove("selected");
        option.setAttribute("aria-pressed", "false");
      });
      button.classList.add("selected");
      button.setAttribute("aria-pressed", "true");
    });
  });
}

function nextStep() {
  currentStep = Math.min(currentStep + 1, steps.length - 1);
  render();
}

function previousStep() {
  currentStep = Math.max(currentStep - 1, 0);
  render();
}

function restart() {
  Object.keys(answers).forEach((key) => delete answers[key]);
  currentStep = 0;
  localStorage.removeItem("larviaLead");
  render();
}

function submitInputStep() {
  const step = steps[currentStep];
  const field = document.querySelector(`#${step.id}`);
  const error = document.querySelector("[data-error]");
  const value = field.value.trim();

  error.textContent = "";

  if (step.required && !value) {
    error.textContent = "Preencha este campo para continuar.";
    field.focus();
    return;
  }

  if (step.id === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    error.textContent = "Digite um e-mail válido.";
    field.focus();
    return;
  }

  if (step.id === "telefone" && value.replace(/\D/g, "").length < 10) {
    error.textContent = "Digite um WhatsApp válido com DDD.";
    field.focus();
    return;
  }

  answers[step.id] = value || "Não informado";
  nextStep();
}

function submitContactStep() {
  const step = steps[currentStep];
  let hasError = false;

  step.fields.forEach((fieldDef) => {
    const field = document.querySelector(`#${fieldDef.id}`);
    const error = document.querySelector(`[data-error="${fieldDef.id}"]`);
    const value = field.value.trim();
    error.textContent = "";

    if (fieldDef.required && !value) {
      error.textContent = "Preencha este campo para continuar.";
      hasError = true;
      return;
    }

    if (fieldDef.id === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      error.textContent = "Digite um e-mail válido.";
      hasError = true;
      return;
    }

    if (fieldDef.id === "telefone" && value.replace(/\D/g, "").length < 10) {
      error.textContent = "Digite um WhatsApp válido com DDD.";
      hasError = true;
      return;
    }

    answers[fieldDef.id] = value;
  });

  if (hasError) {
    return;
  }

  nextStep();
}

function submitChoiceStep() {
  const step = steps[currentStep];
  const error = document.querySelector("[data-error]");

  if (!answers[step.id]) {
    error.textContent = "Escolha uma opção para avançar.";
    return;
  }

  error.textContent = "";
  nextStep();
}

function classifyLead() {
  let score = 0;

  if (["Assim que possível", "Nos próximos 6 meses"].includes(answers.prazo)) {
    score += 2;
  }

  if (["Entre 6 e 12 meses", "Entre 1 e 2 anos"].includes(answers.prazo)) {
    score += 1;
  }

  if (["De R$ 10.000 a R$ 15.000", "Acima de R$ 15.000"].includes(answers.renda)) {
    score += 2;
  }

  if (["De R$ 6.000 a R$ 10.000"].includes(answers.renda)) {
    score += 1;
  }

  if (!["Ainda não sei", undefined].includes(answers.valor)) {
    score += 1;
  }

  if (score >= 4) {
    return "quente";
  }

  if (score >= 2) {
    return "morno";
  }

  return "frio";
}

function maskPhone(event) {
  const numbers = event.target.value.replace(/\D/g, "").slice(0, 11);
  const area = numbers.slice(0, 2);
  const first = numbers.length > 10 ? numbers.slice(2, 7) : numbers.slice(2, 6);
  const second = numbers.length > 10 ? numbers.slice(7, 11) : numbers.slice(6, 10);

  if (numbers.length <= 2) {
    event.target.value = area ? `(${area}` : "";
    return;
  }

  event.target.value = `(${area}) ${first}${second ? `-${second}` : ""}`;
}

function escapeAttribute(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

document.querySelectorAll("[data-start-simulation]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    document.body.classList.add("form-open");
  });
});

document.querySelectorAll(".faq-question").forEach((question) => {
  question.addEventListener("click", () => {
    const item = question.closest(".faq-item");
    const isOpen = item.classList.toggle("is-open");
    question.setAttribute("aria-expanded", String(isOpen));
  });
});

if (simulator && progressLabel && progressCount && progressBar) {
  render();
}
