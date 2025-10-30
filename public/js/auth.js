/**
 * auth.js - Gerenciamento de autenticação
 * 
 * Este arquivo contém funções para gerenciar a autenticação do usuário,
 * incluindo login, logout e verificação de autenticação.
 */

// Constantes
const API_BASE_URL = 'http://localhost:3000/v1/lionbook';
const AUTH_TOKEN_KEY = 'authToken';
const USER_DATA_KEY = 'userData';

/**
 * Verifica se o usuário está autenticado
 * @returns {boolean} Verdadeiro se o usuário estiver autenticado, falso caso contrário
 */
function isAuthenticated() {
    return !!localStorage.getItem(AUTH_TOKEN_KEY);
}

/**
 * Obtém o token de autenticação
 * @returns {string|null} O token de autenticação ou null se não estiver autenticado
 */
function getAuthToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY);
}

/**
 * Obtém os dados do usuário autenticado
 * @returns {Object|null} Os dados do usuário ou null se não estiver autenticado
 */
function getUserData() {
    const userData = localStorage.getItem(USER_DATA_KEY);
    return userData ? JSON.parse(userData) : null;
}

/**
 * Faz login na aplicação
 * @param {string} email - O email do usuário
 * @param {string} senha - A senha do usuário
 * @returns {Promise<Object>} Os dados do usuário e token de autenticação
 * @throws {Error} Se as credenciais forem inválidas ou ocorrer um erro no servidor
 */
async function login(email, senha) {
    try {
        const response = await fetch(`${API_BASE_URL}/usuario/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, senha })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.mensagem || 'Erro ao fazer login');
        }
        
        // Salvar token e dados do usuário
        if (data.token) {
            localStorage.setItem(AUTH_TOKEN_KEY, data.token);
            
            if (data.usuario) {
                localStorage.setItem(USER_DATA_KEY, JSON.stringify(data.usuario));
            }
            
            return {
                token: data.token,
                user: data.usuario
            };
        }
        
        throw new Error('Resposta inválida do servidor');
    } catch (error) {
        console.error('Erro no login:', error);
        throw error;
    }
}

/**
 * Faz logout do usuário
 */
function logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_DATA_KEY);
    window.location.href = '/login.html';
}

/**
 * Verifica a autenticação e redireciona se necessário
 * @param {boolean} requireAuth - Se verdadeiro, redireciona para login se não estiver autenticado
 * @param {string} redirectTo - URL para redirecionar após o login (opcional)
 */
function checkAuth(requireAuth = true, redirectTo = null) {
    const isAuth = isAuthenticated();
    const isLoginPage = window.location.pathname.includes('login.html');
    const isRegisterPage = window.location.pathname.includes('cadastro.html');
    
    // Se estiver na página de login/cadastro e já estiver autenticado, redireciona para a página inicial
    if ((isLoginPage || isRegisterPage) && isAuth) {
        window.location.href = redirectTo || '/index.html';
        return;
    }
    
    // Se a autenticação for necessária e o usuário não estiver autenticado, redireciona para o login
    if (requireAuth && !isAuth && !isLoginPage && !isRegisterPage) {
        const redirect = redirectTo || window.location.pathname + window.location.search;
        window.location.href = `/login.html?redirect=${encodeURIComponent(redirect)}`;
    }
}

/**
 * Obtém os cabeçalhos de autorização para requisições à API
 * @returns {Object} Os cabeçalhos de autorização
 */
function getAuthHeaders() {
    const token = getAuthToken();
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
}

// Exportar funções
window.auth = {
    isAuthenticated,
    getAuthToken,
    getUserData,
    login,
    logout,
    checkAuth,
    getAuthHeaders
};

// Verificar autenticação ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação apenas em páginas que não são de login/cadastro
    if (!window.location.pathname.includes('login.html') && 
        !window.location.pathname.includes('cadastro.html')) {
        checkAuth(true);
    }
});
