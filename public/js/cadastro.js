document.addEventListener('DOMContentLoaded', function() {
    // Elementos do formulário
    const cadastroForm = document.getElementById('cadastroForm');
    const nomeInput = document.getElementById('nome');
    const emailInput = document.getElementById('email');
    const loginInput = document.getElementById('login');
    const senhaInput = document.getElementById('senha');
    const confirmarSenhaInput = document.getElementById('confirmarSenha');
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const strengthSegments = document.querySelectorAll('.strength-segment');
    const strengthText = document.getElementById('strengthText');
    const passwordMatch = document.getElementById('passwordMatch');
    
    // Mostrar/ocultar senha
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const type = senhaInput.getAttribute('type') === 'password' ? 'text' : 'password';
            senhaInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }
    
    if (toggleConfirmPassword) {
        toggleConfirmPassword.addEventListener('click', function() {
            const type = confirmarSenhaInput.getAttribute('type') === 'password' ? 'text' : 'password';
            confirmarSenhaInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }
    
    // Validar força da senha em tempo real
    if (senhaInput) {
        senhaInput.addEventListener('input', function() {
            const password = this.value;
            checkPasswordStrength(password);
            
            // Verificar se as senhas coincidem
            if (confirmarSenhaInput.value !== '') {
                validatePasswordMatch();
            }
        });
    }
    
    // Validar correspondência de senhas em tempo real
    if (confirmarSenhaInput) {
        confirmarSenhaInput.addEventListener('input', validatePasswordMatch);
    }
    
    // Função para validar a força da senha
    function checkPasswordStrength(password) {
        // Reiniciar indicadores de força
        strengthSegments.forEach(segment => segment.classList.remove('active'));
        
        if (password.length === 0) {
            strengthText.textContent = 'Fraca';
            return;
        }
        
        // Verificar critérios de força
        const hasLower = /[a-z]/.test(password);
        const hasUpper = /[A-Z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        let strength = 0;
        
        // Pontuação baseada em critérios atendidos
        if (password.length >= 8) strength++;
        if (hasLower) strength++;
        if (hasUpper) strength++;
        if (hasNumbers) strength++;
        if (hasSpecial) strength++;
        
        // Atualizar indicadores visuais
        if (strength <= 1) {
            strengthText.textContent = 'Fraca';
            strengthSegments[0].classList.add('active');
        } else if (strength <= 3) {
            strengthText.textContent = 'Média';
            strengthSegments[0].classList.add('active');
            strengthSegments[1].classList.add('active');
        } else {
            strengthText.textContent = 'Forte';
            strengthSegments.forEach(segment => segment.classList.add('active'));
        }
    }
    
    // Função para validar se as senhas coincidem
    function validatePasswordMatch() {
        if (senhaInput.value !== confirmarSenhaInput.value) {
            passwordMatch.textContent = 'As senhas não coincidem';
            confirmarSenhaInput.classList.add('error');
            return false;
        } else {
            passwordMatch.textContent = '';
            confirmarSenhaInput.classList.remove('error');
            return true;
        }
    }
    
    // Manipular envio do formulário
    if (cadastroForm) {
        cadastroForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Validar formulário
            if (!validateForm()) {
                return;
            }
            
            // Mostrar loading
            const submitButton = this.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.innerHTML;
            submitButton.innerHTML = '<span class="loading"></span>';
            submitButton.disabled = true;
            
            try {
                // Dados do formulário
                const userData = {
                    nome: nomeInput.value.trim(),
                    email: emailInput.value.trim(),
                    login: loginInput.value.trim(),
                    senha: senhaInput.value
                };
                
                // Chamar a API para cadastrar o usuário
                const cadastroSuccess = await cadastrarUsuario(userData);
                
                if (cadastroSuccess) {
                    // Redirecionar para a página de login com mensagem de sucesso
                    window.location.href = '/login.html?cadastro=sucesso';
                } else {
                    showMessage('Ocorreu um erro ao cadastrar. Tente novamente mais tarde.', 'error');
                }
            } catch (error) {
                console.error('Erro ao cadastrar usuário:', error);
                showMessage('Ocorreu um erro ao processar seu cadastro. Tente novamente mais tarde.', 'error');
            } finally {
                // Restaurar botão
                submitButton.innerHTML = originalButtonText;
                submitButton.disabled = false;
            }
        });
    }
    
    // Função para validar o formulário
    function validateForm() {
        let isValid = true;
        
        // Validar nome
        if (!nomeInput.value.trim()) {
            showFieldError(nomeInput, 'Por favor, insira seu nome completo.');
            isValid = false;
        } else {
            clearFieldError(nomeInput);
        }
        
        // Validar email
        if (!emailInput.value.trim()) {
            showFieldError(emailInput, 'Por favor, insira seu e-mail.');
            isValid = false;
        } else if (!isValidEmail(emailInput.value.trim())) {
            showFieldError(emailInput, 'Por favor, insira um e-mail válido.');
            isValid = false;
        } else {
            clearFieldError(emailInput);
        }
        
        // Validar login
        if (!loginInput.value.trim()) {
            showFieldError(loginInput, 'Por favor, escolha um nome de usuário.');
            isValid = false;
        } else if (loginInput.value.trim().length < 3) {
            showFieldError(loginInput, 'O nome de usuário deve ter pelo menos 3 caracteres.');
            isValid = false;
        } else {
            clearFieldError(loginInput);
        }
        
        // Validar senha
        if (!senhaInput.value) {
            showFieldError(senhaInput, 'Por favor, crie uma senha.');
            isValid = false;
        } else if (senhaInput.value.length < 8) {
            showFieldError(senhaInput, 'A senha deve ter pelo menos 8 caracteres.');
            isValid = false;
        } else {
            clearFieldError(senhaInput);
        }
        
        // Validar confirmação de senha
        if (!validatePasswordMatch()) {
            isValid = false;
        }
        
        // Validar termos
        const termosCheckbox = document.getElementById('termos');
        if (!termosCheckbox.checked) {
            showMessage('Você deve aceitar os termos de uso para se cadastrar.', 'error');
            isValid = false;
        }
        
        return isValid;
    }
    
    // Função para validar formato de email
    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    // Função para exibir mensagem de erro no campo
    function showFieldError(input, message) {
        const formGroup = input.closest('.form-group');
        let errorElement = formGroup.querySelector('.error-message');
        
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            formGroup.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        input.classList.add('error');
    }
    
    // Função para limpar mensagem de erro do campo
    function clearFieldError(input) {
        const formGroup = input.closest('.form-group');
        const errorElement = formGroup.querySelector('.error-message');
        
        if (errorElement) {
            errorElement.style.display = 'none';
        }
        
        input.classList.remove('error');
    }
    
    // Função para exibir mensagem de feedback
    function showMessage(message, type = 'error') {
        // Remover mensagens existentes
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());
        
        // Criar nova mensagem
        const messageElement = document.createElement('div');
        messageElement.className = `message ${type}`;
        messageElement.textContent = message;
        
        // Inserir após o título
        const title = document.querySelector('h1');
        if (title) {
            title.parentNode.insertBefore(messageElement, title.nextSibling);
        } else {
            cadastroForm.prepend(messageElement);
        }
        
        // Rolar até a mensagem
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Remover mensagem após 5 segundos
        setTimeout(() => {
            messageElement.style.opacity = '0';
            setTimeout(() => messageElement.remove(), 300);
        }, 5000);
    }
    
    // Função para cadastrar usuário na API
    async function cadastrarUsuario(usuario) {
        try {
            const response = await fetch('http://localhost:3000/v1/lionbook/usuario', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(usuario)
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                // Se houver erro na API, lançar o erro para ser tratado no catch
                throw new Error(data.message || 'Erro ao cadastrar usuário');
            }
            
            return true;
        } catch (error) {
            console.error('Erro ao cadastrar usuário:', error);
            
            // Tratar erros específicos da API
            if (error.message.includes('já está em uso')) {
                if (error.message.includes('email')) {
                    showFieldError(emailInput, 'Este e-mail já está em uso.');
                } else if (error.message.includes('login')) {
                    showFieldError(loginInput, 'Este nome de usuário já está em uso.');
                } else {
                    showMessage(error.message, 'error');
                }
            } else {
                showMessage('Erro ao cadastrar. Verifique os dados e tente novamente.', 'error');
            }
            
            throw error;
        }
    }
    
    // Verificar se há parâmetro de cadastro bem-sucedido na URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('cadastro') === 'sucesso') {
        showMessage('Cadastro realizado com sucesso! Faça login para continuar.', 'success');
        
        // Limpar parâmetro da URL sem recarregar a página
        window.history.replaceState({}, document.title, window.location.pathname);
    }
    
    // Adicionar estilos dinâmicos
    const style = document.createElement('style');
    style.textContent = `
        .error {
            border-color: var(--error-color) !important;
        }
        
        .loading {
            position: relative;
            pointer-events: none;
        }
        
        .loading::after {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 20px;
            height: 20px;
            margin: -10px 0 0 -10px;
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-top-color: white;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
});
