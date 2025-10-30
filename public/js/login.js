document.addEventListener('DOMContentLoaded', function() {
    // Elementos do formulário
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const senhaInput = document.getElementById('senha');
    const togglePassword = document.getElementById('togglePassword');
    const lembrarCheckbox = document.getElementById('lembrar');
    const socialButtons = document.querySelectorAll('.social-btn');
    
    // Verificar autenticação ao carregar a página
    checkAuth();
    
    // Verificar se há credenciais salvas
    const savedEmail = localStorage.getItem('savedEmail');
    const savedPassword = localStorage.getItem('savedPassword');
    
    if (savedEmail && savedPassword) {
        emailInput.value = savedEmail;
        senhaInput.value = savedPassword;
        lembrarCheckbox.checked = true;
    }
    
    // Mostrar/ocultar senha
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const type = senhaInput.getAttribute('type') === 'password' ? 'text' : 'password';
            senhaInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }
    
    // Manipular envio do formulário
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Validar campos
            if (!validateForm()) {
                return;
            }
            
            // Mostrar loading
            const submitButton = this.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.innerHTML;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Entrando...';
            submitButton.disabled = true;
            
            try {
                // Fazer login
                const loginSuccess = await fazerLogin({
                    email: emailInput.value.trim(),
                    senha: senhaInput.value
                });
                
                if (loginSuccess) {
                    // Salvar credenciais se "Lembrar de mim" estiver marcado
                    if (lembrarCheckbox.checked) {
                        localStorage.setItem('savedEmail', emailInput.value.trim());
                        localStorage.setItem('savedPassword', senhaInput.value);
                    } else {
                        localStorage.removeItem('savedEmail');
                        localStorage.removeItem('savedPassword');
                    }
                    
                    showNotification('Login realizado com sucesso!', 'success');
                    
                    // Redirecionar para a página principal após um breve atraso
                    setTimeout(() => {
                        window.location.href = '/index.html';
                    }, 1000);
                } else {
                    showNotification('Credenciais inválidas. Por favor, tente novamente.', 'error');
                }
            } catch (error) {
                console.error('Erro ao fazer login:', error);
                showNotification('Ocorreu um erro ao tentar fazer login. Tente novamente mais tarde.', 'error');
            } finally {
                // Restaurar botão
                submitButton.innerHTML = originalButtonText;
                submitButton.disabled = false;
            }
        });
    }
    
    // Adicionar eventos aos botões de login social
    socialButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const provider = this.classList.contains('google') ? 'google' : 'facebook';
            showNotification(`Redirecionando para login com ${provider.charAt(0).toUpperCase() + provider.slice(1)}...`, 'info');
            // Aqui você pode adicionar a lógica de autenticação social
        });
    });
    
    // Função para validar o formulário
    function validateForm() {
        let isValid = true;
        const email = emailInput.value.trim();
        const senha = senhaInput.value.trim();
        
        // Limpar erros anteriores
        clearFieldError(emailInput);
        clearFieldError(senhaInput);
        
        // Validar email
        if (!email) {
            showFieldError(emailInput, 'Por favor, insira seu e-mail.');
            isValid = false;
        } else if (!isValidEmail(email)) {
            showFieldError(emailInput, 'Por favor, insira um e-mail válido.');
            isValid = false;
        }
        
        // Validar senha
        if (!senha) {
            showFieldError(senhaInput, 'Por favor, insira sua senha.');
            isValid = false;
        } else if (senha.length < 6) {
            showFieldError(senhaInput, 'A senha deve ter pelo menos 6 caracteres.');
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
        if (!formGroup) return;
        
        // Remover mensagem de erro existente
        clearFieldError(input);
        
        // Adicionar classe de erro
        formGroup.classList.add('has-error');
        
        // Criar e adicionar mensagem de erro
        const errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        formGroup.appendChild(errorElement);
        
        // Adicionar classe de erro ao input
        input.classList.add('error');
        
        // Adicionar borda vermelha ao input
        input.style.borderColor = '#e74c3c';
    }
    
    // Função para limpar mensagem de erro do campo
    function clearFieldError(input) {
        if (!input) return;
        
        const formGroup = input.closest('.form-group');
        if (!formGroup) return;
        
        // Remover classe de erro
        formGroup.classList.remove('has-error');
        
        // Remover mensagem de erro
        const errorElement = formGroup.querySelector('.error-message');
        if (errorElement) {
            formGroup.removeChild(errorElement);
        }
        
        // Remover classe de erro do input
        input.classList.remove('error');
        input.style.borderColor = '';
    }
    
    // Função para exibir notificação
    function showNotification(message, type = 'info') {
        // Remover notificações existentes
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 
                              type === 'success' ? 'fa-check-circle' : 
                              'fa-info-circle'}"></i>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);

        // Mostrar notificação
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // Remover após 5 segundos
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 5000);
    }
    
    // Função para fazer login na API
    async function fazerLogin(credenciais) {
        try {
            const response = await fetch('http://localhost:3000/v1/lionbook/usuario/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credenciais)
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.mensagem || 'Erro ao fazer login');
            }
            
            // Salvar token e dados do usuário
            if (data.token) {
                localStorage.setItem('authToken', data.token);
                
                // Salvar dados do usuário (se disponíveis)
                if (data.usuario) {
                    localStorage.setItem('userData', JSON.stringify(data.usuario));
                }
                
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Erro na requisição de login:', error);
            throw error;
        }
    }
    
    // Função para verificar autenticação
    function checkAuth() {
        const token = localStorage.getItem('authToken');
        if (token) {
            // Se já estiver autenticado, redirecionar para a página principal
            window.location.href = '/index.html';
        }
    }
    
    // Adicionar estilos dinâmicos
    const style = document.createElement('style');
    style.textContent = `
        /* Estilos para mensagens de erro */
        .error-message {
            color: #e74c3c;
            font-size: 0.8rem;
            margin-top: 5px;
            font-weight: 500;
        }
        
        .has-error input {
            border-color: #e74c3c !important;
            background-color: #fff8f8 !important;
        }
        
        /* Estilos para notificações */
        .notification {
            position: fixed;
            bottom: 25px;
            right: 25px;
            background: white;
            color: #333;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
            display: flex;
            align-items: center;
            gap: 12px;
            transform: translateY(100px);
            opacity: 0;
            transition: all 0.3s cubic-bezier(0.68, -0.55, 0.27, 1.55);
            z-index: 1000;
            max-width: 350px;
            pointer-events: none;
        }
        
        .notification.show {
            transform: translateY(0);
            opacity: 1;
            pointer-events: auto;
        }
        
        .notification i {
            font-size: 1.2rem;
            flex-shrink: 0;
        }
        
        .notification.success {
            border-left: 4px solid #2ecc71;
        }
        
        .notification.error {
            border-left: 4px solid #e74c3c;
        }
        
        .notification.info {
            border-left: 4px solid #3498db;
        }
        
        .notification i.fa-check-circle {
            color: #2ecc71;
        }
        
        .notification i.fa-exclamation-circle {
            color: #e74c3c;
        }
        
        .notification i.fa-info-circle {
            color: #3498db;
        }
        
        /* Animações */
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        
        /* Estilos para o botão de loading */
        .fa-spinner {
            animation: spin 1s linear infinite;
            margin-right: 8px;
        }
        
        /* Melhorias na responsividade */
        @media (max-width: 480px) {
            .notification {
                left: 15px;
                right: 15px;
                max-width: 100%;
                bottom: 15px;
            }
        }
    `;
    document.head.appendChild(style);
});
