const openModalBtn = document.getElementById("open-modal");
const closeModalBtn = document.getElementById("close-modal");
const modalOverlay = document.getElementById("modal-overlay");
const contactForm = document.getElementById("contact-form");

openModalBtn.addEventListener("click", () => {
    modalOverlay.classList.add("active");
});

function closeModal() {
    modalOverlay.classList.remove("active");
}
closeModalBtn.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (event) => {
    if (event.target === modalOverlay) {
        closeModal();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeModal();
    }
});

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    alert("Your form has been submitted successfully!");
    contactForm.reset();
    closeModal();
});
