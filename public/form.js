// Fills a WhatsApp message from the form. The form itself works without this file.
const form = document.querySelector(".request");
const button = form.querySelector("[data-send-wa]");
button.hidden = false;
button.addEventListener("click", () => {
  const picked = (name) => form.elements[name].selectedOptions[0].text;
  const text = [form.elements.name.value, picked("service"), picked("budget"), "", form.elements.message.value];
  window.location.href = `${form.dataset.wa}?text=${encodeURIComponent(text.join("\n").trim())}`;
});
