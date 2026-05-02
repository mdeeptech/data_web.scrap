const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const yearElement = document.getElementById("year");
const revealElements = document.querySelectorAll(".reveal");
const leadForm = document.getElementById("lead-form");
const formMessage = document.getElementById("form-message");
const payPlan = document.getElementById("pay-plan");
const paymentForm = document.getElementById("payment-form");
const paymentPlanText = document.getElementById("payment-plan");
const paymentAmountText = document.getElementById("payment-amount");
const paymentMessage = document.getElementById("payment-message");
const payNowButtons = document.querySelectorAll(".pay-now-btn");
const payMethod = document.getElementById("pay-method");
const methodPills = document.querySelectorAll(".method-pill");
const paySubmitBtn = document.getElementById("pay-submit-btn");
const paymentModal = document.getElementById("payment-modal");
const paymentModalTitle = document.getElementById("payment-modal-title");
const paymentModalCopy = document.getElementById("payment-modal-copy");
const paymentModalClose = document.getElementById("payment-modal-close");
const transactionId = document.getElementById("transaction-id");
const transactionAmount = document.getElementById("transaction-amount");
const transactionMethod = document.getElementById("transaction-method");
const downloadInvoiceBtn = document.getElementById("download-invoice-btn");

const WHATSAPP_NUMBER = "916002697263";
let latestInvoice = null;

function updatePaymentSummary(planValue) {
  if (!planValue) return;
  const [planName, amount] = planValue.split("|");
  if (paymentPlanText) paymentPlanText.textContent = planName;
  if (paymentAmountText) {
    paymentAmountText.classList.remove("is-updating");
    void paymentAmountText.offsetWidth;
    paymentAmountText.textContent = `₹${amount}`;
    paymentAmountText.classList.add("is-updating");
  }
}

function createFakeTransactionId() {
  const stamp = Date.now().toString().slice(-6);
  const rand = Math.floor(Math.random() * 900 + 100);
  return `SFLP-${stamp}${rand}`;
}

function downloadFakeInvoice(invoice) {
  if (!invoice) return;
  const invoiceContent = [
    "STAY FIT LIVE PURE FITNESS ACADEMY",
    "DEMO MEMBERSHIP INVOICE",
    "----------------------------------------",
    `Invoice No: ${invoice.invoiceNo}`,
    `Transaction ID: ${invoice.transactionId}`,
    `Date: ${invoice.date}`,
    "----------------------------------------",
    `Member Name: ${invoice.memberName}`,
    `Phone Number: ${invoice.memberPhone}`,
    `Plan: ${invoice.planName}`,
    `Payment Method: ${invoice.method}`,
    `Amount Paid: ₹${invoice.amount}`,
    "----------------------------------------",
    "Status: Paid (Demo)",
    "Note: This is a simulated invoice for UI demonstration.",
    "----------------------------------------"
  ].join("\n");

  const blob = new Blob([invoiceContent], { type: "text/plain;charset=utf-8" });
  const fileUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = fileUrl;
  link.download = `SFLP-INVOICE-${invoice.invoiceNo}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(fileUrl);
}

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isExpanded));
    navMenu.classList.toggle("open");
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((el) => observer.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add("is-visible"));
}

if (leadForm) {
  leadForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(leadForm);
    const lead = {
      name: String(formData.get("name") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      goal: String(formData.get("goal") || "").trim(),
      message: String(formData.get("message") || "").trim(),
      createdAt: new Date().toISOString()
    };

    if (!lead.name || !lead.phone || !lead.email) {
      if (formMessage) {
        formMessage.textContent = "Please complete all required fields.";
        formMessage.classList.add("error");
      }
      return;
    }

    const existingLeads = JSON.parse(localStorage.getItem("sflpFitnessLeads") || "[]");
    existingLeads.push(lead);
    localStorage.setItem("sflpFitnessLeads", JSON.stringify(existingLeads));

    if (formMessage) {
      formMessage.textContent = "Thanks! Your free trial request was received. We will contact you shortly.";
      formMessage.classList.remove("error");
    }

    const waText = encodeURIComponent(
      `Hi Stay Fit Live Pure Fitness Academy, I want to claim a free trial.\nName: ${lead.name}\nPhone: ${lead.phone}\nEmail: ${lead.email}\nGoal: ${lead.goal}\nMessage: ${lead.message || "N/A"}`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`, "_blank", "noopener,noreferrer");
    leadForm.reset();
  });
}

if (payPlan) {
  updatePaymentSummary(payPlan.value);
  payPlan.addEventListener("change", () => updatePaymentSummary(payPlan.value));
}

if (payMethod && methodPills.length) {
  methodPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const selectedMethod = pill.getAttribute("data-method");
      if (!selectedMethod) return;
      payMethod.value = selectedMethod;
      methodPills.forEach((item) => item.classList.remove("is-active"));
      pill.classList.add("is-active");
    });
  });
}

payNowButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const plan = button.getAttribute("data-plan");
    const price = button.getAttribute("data-price");
    if (payPlan && plan && price) {
      payPlan.value = `${plan}|${price}`;
      updatePaymentSummary(payPlan.value);
    }
    const paymentSection = document.getElementById("payment");
    if (paymentSection) paymentSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

if (paymentForm) {
  paymentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(paymentForm);
    const [planName, amount] = String(data.get("payPlan") || "").split("|");
    const memberName = String(data.get("memberName") || "").trim();
    const memberPhone = String(data.get("memberPhone") || "").trim();
    const payMethod = String(data.get("payMethod") || "");

    if (!memberName || !memberPhone) {
      if (paymentMessage) {
        paymentMessage.textContent = "Please fill in all required payment details.";
        paymentMessage.classList.add("error");
      }
      return;
    }

    if (paymentMessage) {
      paymentMessage.textContent = "Simulating secure checkout...";
      paymentMessage.classList.remove("error");
    }

    if (paySubmitBtn) {
      paySubmitBtn.classList.add("is-processing");
      paySubmitBtn.textContent = "Processing Payment...";
    }

    window.setTimeout(() => {
      const isSuccess = Math.random() > 0.15;
      const fakeId = createFakeTransactionId();
      const invoiceNo = `INV${Date.now().toString().slice(-8)}`;
      const currentDate = new Date().toLocaleString();

      if (paymentModal && paymentModalTitle && paymentModalCopy && transactionId && transactionAmount && transactionMethod) {
        paymentModal.classList.add("show");
        paymentModal.setAttribute("aria-hidden", "false");
        transactionId.textContent = fakeId;
        transactionAmount.textContent = `₹${amount}`;
        transactionMethod.textContent = payMethod;
        if (isSuccess) {
          latestInvoice = {
            invoiceNo,
            transactionId: fakeId,
            date: currentDate,
            memberName,
            memberPhone,
            planName,
            amount,
            method: payMethod
          };
          if (downloadInvoiceBtn) {
            downloadInvoiceBtn.disabled = false;
          }
          paymentModalTitle.textContent = "Payment Successful";
          paymentModalCopy.textContent = `Thank you ${memberName}. Your ${planName} membership is confirmed.`;
          if (paymentMessage) {
            paymentMessage.textContent = "Payment successful! Your membership is now active.";
            paymentMessage.classList.remove("error");
          }
        } else {
          latestInvoice = null;
          if (downloadInvoiceBtn) {
            downloadInvoiceBtn.disabled = true;
          }
          paymentModalTitle.textContent = "Payment Pending";
          paymentModalCopy.textContent = `Your ${planName} payment is pending verification. Please retry after a few minutes.`;
          if (paymentMessage) {
            paymentMessage.textContent = "Payment pending. Please try again shortly.";
            paymentMessage.classList.add("error");
          }
        }
      }

      if (isSuccess) {
        paymentForm.reset();
        if (payPlan) {
          payPlan.selectedIndex = 2;
          updatePaymentSummary(payPlan.value);
        }
        if (payMethod) {
          payMethod.selectedIndex = 0;
        }
        if (methodPills.length) {
          methodPills.forEach((item) => item.classList.remove("is-active"));
          methodPills[0].classList.add("is-active");
        }
      }

      if (paySubmitBtn) {
        paySubmitBtn.classList.remove("is-processing");
        paySubmitBtn.textContent = "Proceed to Secure Payment";
      }
    }, 1200);
  });
}

if (paymentModalClose && paymentModal) {
  paymentModalClose.addEventListener("click", () => {
    paymentModal.classList.remove("show");
    paymentModal.setAttribute("aria-hidden", "true");
  });
}

if (downloadInvoiceBtn) {
  downloadInvoiceBtn.addEventListener("click", () => {
    if (latestInvoice) {
      downloadFakeInvoice(latestInvoice);
    }
  });
}
