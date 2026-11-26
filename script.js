// Mobile Menu Toggle
const menuToggle = document.getElementById('mobile-menu');
const navMenu = document.querySelector('.nav-menu');

menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Close menu when clicking on a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// Lead Form Handling
const leadForm = document.getElementById('lead-form');
const formSucesso = document.getElementById('form-sucesso');

if (leadForm) {
    leadForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(leadForm);
        const data = Object.fromEntries(formData.entries());

        // Validação básica
        if (!data.nome || !data.email || !data.telefone || !data.tipo_interesse || !data.orcamento || !data.lgpd) {
            alert('Por favor, preencha todos os campos obrigatórios.');
            return;
        }

        const submitBtn = leadForm.querySelector('.btn-captacao');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        try {
            // Simulação de envio (substitua pela sua API real)
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Sucesso
            leadForm.style.display = 'none';
            formSucesso.style.display = 'block';

            // Opcional: Enviar para WhatsApp
            const msg = `Novo lead: ${data.nome} - ${data.email} - ${data.telefone} - Interesse: ${data.tipo_interesse} - Orçamento: ${data.orcamento} - Região: ${data.regiao || 'Não informada'}`;
            const whatsappUrl = `https://wa.me/5511999999999?text=${encodeURIComponent(msg)}`;

            // Redirecionar para WhatsApp após 2 segundos
            setTimeout(() => {
                window.open(whatsappUrl, '_blank');
            }, 2000);

        } catch (error) {
            console.error('Erro ao enviar:', error);
            alert('Erro ao enviar. Tente novamente ou entre em contato pelo WhatsApp.');
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

// Máscara para telefone
const telefoneInput = document.getElementById('telefone');
if (telefoneInput) {
    telefoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);

        if (value.length > 10) {
            value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        } else if (value.length > 6) {
            value = value.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
        } else if (value.length > 2) {
            value = value.replace(/(\d{2})(\d{0,5})/, '($1) $2');
        } else if (value.length > 0) {
            value = value.replace(/(\d{0,2})/, '($1');
        }

        e.target.value = value;
    });
}