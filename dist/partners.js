"use strict";

const partnerForm = document.getElementById("partner-form");
const brandsSelect = document.getElementById("partner-other-brands");
const brandsDetails = document.getElementById("partner-brands-details");
const brandsText = brandsDetails.querySelector("textarea");
const partnerStatus = document.getElementById("partner-status");
const partnerFile = document.getElementById("partner-profile");

function updateBrandsDetails() {
  const hasBrands = brandsSelect.value === "Sí";
  brandsDetails.hidden = !hasBrands;
  brandsText.disabled = !hasBrands;
  brandsText.required = hasBrands;
}
brandsSelect.addEventListener("change", updateBrandsDetails);
updateBrandsDetails();

function showPartnerStatus(message) {
  partnerStatus.textContent = message;
  partnerStatus.hidden = false;
}

partnerFile.addEventListener("change", () => partnerFile.setCustomValidity(""));
const partnerEndpoint = window.pumaConfig.partnerEndpoint;
document.getElementById("partner-note").hidden = Boolean(partnerEndpoint);

partnerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const requiredText = Array.from(partnerForm.querySelectorAll('input[required]:not([type="file"]), textarea[required]'));
  const emptyField = requiredText.find((input) => !input.value.trim());
  if (emptyField) {
    showPartnerStatus("Complete los campos obligatorios antes de enviar la solicitud.");
    emptyField.focus();
    return;
  }
  const file = partnerFile.files[0];
  if (file) {
    const signature = new Uint8Array(await file.slice(0, 5).arrayBuffer());
    if (String.fromCharCode(...signature) !== "%PDF-") {
      partnerFile.setCustomValidity("Seleccione una presentación en formato PDF.");
      partnerFile.reportValidity();
      return;
    }
  }
  if (!partnerEndpoint) {
    showPartnerStatus("Su solicitud todavía no se envió. El correo comercial está pendiente de conexión.");
    return;
  }
  const submit = partnerForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  partnerForm.setAttribute("aria-busy", "true");
  showPartnerStatus("Enviando solicitud…");
  try {
    const data = new FormData(partnerForm);
    data.append("request_type", "Solicitud de representación comercial");
    if (!file) data.delete("company_profile");
    const response = await fetch(partnerEndpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data
    });
    if (!response.ok) throw new Error("Request unavailable");
    partnerForm.reset();
    updateBrandsDetails();
    showPartnerStatus("Gracias por su interés. Un ejecutivo de expansión comercial analizará su solicitud y le responderá en un plazo de 48 a 72 horas hábiles.");
  } catch {
    showPartnerStatus("No se pudo enviar la solicitud. Puede volver a intentarlo con los datos que completó.");
  } finally {
    submit.disabled = false;
    partnerForm.removeAttribute("aria-busy");
  }
});
