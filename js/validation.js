function showValidationMessage(message) {
    const notice = document.querySelector('#notification');
    if (!notice) return;
    notice.textContent = message;
    notice.classList.add('visible');
    setTimeout(() => notice.classList.remove('visible'), 5000);
}

