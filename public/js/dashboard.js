document.addEventListener('DOMContentLoaded', function() {
    // Elementos da interface
    const booksContainer = document.getElementById('booksContainer');
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortBy = document.getElementById('sortBy');
    const viewOptions = document.querySelectorAll('.view-option');
    const addBookBtn = document.getElementById('addBookBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const bookModal = document.getElementById('bookModal');
    const closeModal = document.querySelector('.close-modal');
    const bookDetails = document.getElementById('bookDetails');
    const pagination = document.getElementById('pagination');
    
    // Estado da aplicação
    let books = [];
    let filteredBooks = [];
    let currentPage = 1;
    const booksPerPage = 12;
    
    // Inicialização
    init();
    
    // Função de inicialização
    async function init() {
        // Carregar livros da API
        await loadBooks();
        
        // Configurar eventos
        setupEventListeners();
        
        // Exibir livros
        displayBooks();
        
        // Atualizar informações do usuário
        updateUserInfo();
    }
    
    // Carregar livros da API
    async function loadBooks() {
        try {
            const response = await fetch('http://localhost:3000/v1/lionbook/livros');
            const result = await response.json();
            
            if (response.ok && result.livros) {
                books = result.livros;
                filteredBooks = [...books];
            } else {
                showNotification('Erro ao carregar os livros', 'error');
                console.error('Erro na API:', result);
            }
        } catch (error) {
            console.error('Erro ao carregar livros:', error);
            showNotification('Erro ao conectar ao servidor', 'error');
        }
    }
    
    // Configurar eventos
    function setupEventListeners() {
        // Pesquisa
        searchInput.addEventListener('input', filterBooks);
        
        // Filtros
        categoryFilter.addEventListener('change', filterBooks);
        sortBy.addEventListener('change', sortBooks);
        
        // Visualização
        viewOptions.forEach(option => {
            option.addEventListener('click', () => {
                viewOptions.forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');
                
                if (option.dataset.view === 'list') {
                    booksContainer.classList.add('list-view');
                } else {
                    booksContainer.classList.remove('list-view');
                }
            });
        });
        
        // Botões de ação
        addBookBtn.addEventListener('click', () => {
            // Implementar lógica para adicionar livro
            showNotification('Funcionalidade em desenvolvimento', 'info');
        });
        
        logoutBtn.addEventListener('click', () => {
            // Implementar lógica de logout
            localStorage.removeItem('authToken');
            window.location.href = '/login.html';
        });
        
        // Modal
        closeModal.addEventListener('click', () => {
            bookModal.classList.remove('show');
        });
        
        // Fechar modal ao clicar fora
        window.addEventListener('click', (e) => {
            if (e.target === bookModal) {
                bookModal.classList.remove('show');
            }
        });
    }
    
    // Filtrar livros
    function filterBooks() {
        const searchTerm = searchInput.value.toLowerCase();
        const category = categoryFilter.value;
        
        filteredBooks = books.filter(book => {
            const matchesSearch = book.titulo.toLowerCase().includes(searchTerm) || 
                                (book.autor && book.autor.toLowerCase().includes(searchTerm));
            
            const matchesCategory = !category || book.categoria === category;
            
            return matchesSearch && matchesCategory;
        });
        
        currentPage = 1;
        displayBooks();
    }
    
    // Ordenar livros
    function sortBooks() {
        const sortValue = sortBy.value;
        
        filteredBooks.sort((a, b) => {
            switch (sortValue) {
                case 'title':
                    return a.titulo.localeCompare(b.titulo);
                case 'author':
                    return (a.autor || '').localeCompare(b.autor || '');
                case 'recent':
                    return new Date(b.data_publicacao || 0) - new Date(a.data_publicacao || 0);
                case 'popular':
                    return (b.avaliacao_media || 0) - (a.avaliacao_media || 0);
                default:
                    return 0;
            }
        });
        
        displayBooks();
    }
    
    // Exibir livros na tela
    function displayBooks() {
        if (!filteredBooks.length) {
            booksContainer.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-book-open"></i>
                    <p>Nenhum livro encontrado</p>
                </div>
            `;
            pagination.innerHTML = '';
            return;
        }
        
        // Calcular índices para paginação
        const startIndex = (currentPage - 1) * booksPerPage;
        const endIndex = startIndex + booksPerPage;
        const paginatedBooks = filteredBooks.slice(startIndex, endIndex);
        
        // Gerar HTML dos livros
        booksContainer.innerHTML = paginatedBooks.map(book => createBookCard(book)).join('');
        
        // Configurar eventos dos botões dos livros
        setupBookEventListeners();
        
        // Atualizar paginação
        updatePagination();
    }
    
    // Criar card de livro
    function createBookCard(book) {
        return `
            <div class="book-card" data-id="${book.id}">
                <div class="book-cover">
                    <img src="${book.imagem_url || 'https://via.placeholder.com/200x300?text=Sem+imagem'}" alt="${book.titulo}">
                    ${book.status === 'disponivel' ? '<span class="book-badge">Disponível</span>' : ''}
                </div>
                <div class="book-details">
                    <h3 class="book-title">${book.titulo}</h3>
                    <p class="book-author">${book.autor || 'Autor desconhecido'}</p>
                    <div class="book-meta">
                        <div class="book-rating">
                            ${generateStarRating(book.avaliacao_media || 0)}
                        </div>
                        <div class="book-actions">
                            <button class="book-action-btn favorite" title="Adicionar aos favoritos">
                                <i class="far fa-heart"></i>
                            </button>
                            <button class="book-action-btn view-details" title="Ver detalhes">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Gerar estrelas de avaliação
    function generateStarRating(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let stars = '';
        
        // Estrelas cheias
        stars += '<i class="fas fa-star"></i>'.repeat(fullStars);
        
        // Meia estrela
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        
        // Estrelas vazias
        stars += '<i class="far fa-star"></i>'.repeat(emptyStars);
        
        return stars;
    }
    
    // Configurar eventos dos livros
    function setupBookEventListeners() {
        // Botão de favorito
        document.querySelectorAll('.favorite').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                this.classList.toggle('active');
                this.innerHTML = this.classList.contains('active') ? 
                    '<i class="fas fa-heart"></i>' : 
                    '<i class="far fa-heart"></i>';
                
                const bookId = this.closest('.book-card').dataset.id;
                // Implementar lógica de favorito
                showNotification('Livro adicionado aos favoritos', 'success');
            });
        });
        
        // Ver detalhes do livro
        document.querySelectorAll('.book-card').forEach(card => {
            card.addEventListener('click', function() {
                const bookId = this.dataset.id;
                showBookDetails(bookId);
            });
        });
    }
    
    // Mostrar detalhes do livro no modal
    async function showBookDetails(bookId) {
        try {
            const response = await fetch(`http://localhost:3000/v1/lionbook/livro/${bookId}`);
            const result = await response.json();
            
            if (response.ok && result.livro) {
                const book = result.livro;
                
                // Formatar a data
                const publicationDate = book.data_publicacao ? 
                    new Date(book.data_publicacao).toLocaleDateString('pt-BR') : 'Não informada';
                
                // Gerar HTML dos detalhes
                bookDetails.innerHTML = `
                    <div class="book-detail-container">
                        <div class="book-detail-cover">
                            <img src="${book.imagem_url || 'https://via.placeholder.com/300x450?text=Sem+imagem'}" 
                                 alt="${book.titulo}">
                        </div>
                        <div class="book-detail-info">
                            <h2>${book.titulo}</h2>
                            <p class="book-detail-author">${book.autor || 'Autor desconhecido'}</p>
                            
                            <div class="book-detail-rating">
                                ${generateStarRating(book.avaliacao_media || 0)}
                                <span class="rating-value">${book.avaliacao_media ? book.avaliacao_media.toFixed(1) : 'N/A'}</span>
                            </div>
                            
                            <div class="book-detail-meta">
                                <div class="meta-item">
                                    <i class="fas fa-calendar-alt"></i>
                                    <span>Publicação: ${publicationDate}</span>
                                </div>
                                <div class="meta-item">
                                    <i class="fas fa-book"></i>
                                    <span>Páginas: ${book.paginas || 'Não informado'}</span>
                                </div>
                                <div class="meta-item">
                                    <i class="fas fa-tag"></i>
                                    <span>Categoria: ${book.categoria || 'Não categorizado'}</span>
                                </div>
                                <div class="meta-item">
                                    <i class="fas fa-info-circle"></i>
                                    <span>Status: 
                                        <span class="status ${book.status === 'disponivel' ? 'available' : 'unavailable'}">
                                            ${book.status === 'disponivel' ? 'Disponível' : 'Indisponível'}
                                        </span>
                                    </span>
                                </div>
                            </div>
                            
                            <div class="book-detail-description">
                                <h3>Sinopse</h3>
                                <p>${book.descricao || 'Nenhuma descrição disponível.'}</p>
                            </div>
                            
                            <div class="book-detail-actions">
                                <button class="btn btn-primary reserve-btn" ${book.status !== 'disponivel' ? 'disabled' : ''}>
                                    <i class="fas fa-bookmark"></i> Reservar
                                </button>
                                <button class="btn btn-outline favorite-btn">
                                    <i class="far fa-heart"></i> Favorito
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                
                // Configurar eventos dos botões do modal
                const reserveBtn = bookDetails.querySelector('.reserve-btn');
                const favoriteBtn = bookDetails.querySelector('.favorite-btn');
                
                if (reserveBtn) {
                    reserveBtn.addEventListener('click', () => {
                        // Implementar lógica de reserva
                        showNotification('Livro reservado com sucesso!', 'success');
                        bookModal.classList.remove('show');
                    });
                }
                
                if (favoriteBtn) {
                    favoriteBtn.addEventListener('click', () => {
                        favoriteBtn.classList.toggle('active');
                        favoriteBtn.innerHTML = favoriteBtn.classList.contains('active') ?
                            '<i class="fas fa-heart"></i> Favoritado' :
                            '<i class="far fa-heart"></i> Favorito';
                        
                        // Implementar lógica de favorito
                        showNotification('Livro adicionado aos favoritos', 'success');
                    });
                }
                
                // Exibir o modal
                bookModal.classList.add('show');
                
            } else {
                throw new Error(result.message || 'Erro ao carregar detalhes do livro');
            }
        } catch (error) {
            console.error('Erro ao carregar detalhes do livro:', error);
            showNotification('Erro ao carregar os detalhes do livro', 'error');
        }
    }
    
    // Atualizar paginação
    function updatePagination() {
        const totalPages = Math.ceil(filteredBooks.length / booksPerPage);
        
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }
        
        let paginationHTML = '';
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }
        
        // Botão Anterior
        paginationHTML += `
            <button class="pagination-prev" ${currentPage === 1 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i>
            </button>
        `;
        
        // Primeira página
        if (startPage > 1) {
            paginationHTML += '<button class="pagination-page" data-page="1">1</button>';
            if (startPage > 2) {
                paginationHTML += '<span class="pagination-ellipsis">...</span>';
            }
        }
        
        // Páginas
        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <button class="pagination-page ${i === currentPage ? 'active' : ''}" data-page="${i}">
                    ${i}
                </button>
            `;
        }
        
        // Última página
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                paginationHTML += '<span class="pagination-ellipsis">...</span>';
            }
            paginationHTML += `<button class="pagination-page" data-page="${totalPages}">${totalPages}</button>`;
        }
        
        // Próximo botão
        paginationHTML += `
            <button class="pagination-next" ${currentPage === totalPages ? 'disabled' : ''}>
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
        
        pagination.innerHTML = paginationHTML;
        
        // Configurar eventos de paginação
        document.querySelectorAll('.pagination-page').forEach(btn => {
            btn.addEventListener('click', () => {
                currentPage = parseInt(btn.dataset.page);
                displayBooks();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });
        
        document.querySelector('.pagination-prev')?.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                displayBooks();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
        
        document.querySelector('.pagination-next')?.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                displayBooks();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }
    
    // Atualizar informações do usuário
    function updateUserInfo() {
        // Simular dados do usuário (substituir por dados reais da API)
        const userName = document.getElementById('userName');
        const userEmail = document.getElementById('userEmail');
        
        // Aqui você pode buscar as informações reais do usuário da API
        const userData = JSON.parse(localStorage.getItem('userData')) || {
            nome: 'Usuário',
            email: 'usuario@exemplo.com'
        };
        
        if (userName) userName.textContent = userData.nome;
        if (userEmail) userEmail.textContent = userData.email;
    }
    
    // Mostrar notificação
    function showNotification(message, type = 'info') {
        // Remover notificações existentes
        const existingNotifications = document.querySelectorAll('.notification-toast');
        existingNotifications.forEach(notification => notification.remove());
        
        // Criar elemento de notificação
        const notification = document.createElement('div');
        notification.className = `notification-toast ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;
        
        // Adicionar ao corpo do documento
        document.body.appendChild(notification);
        
        // Mostrar notificação com animação
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Configurar evento de fechar
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
        
        // Remover automaticamente após 5 segundos
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }
    
    // Obter ícone da notificação com base no tipo
    function getNotificationIcon(type) {
        switch (type) {
            case 'success':
                return 'fa-check-circle';
            case 'error':
                return 'fa-exclamation-circle';
            case 'warning':
                return 'fa-exclamation-triangle';
            case 'info':
            default:
                return 'fa-info-circle';
        }
    }
});

// Adicionar estilos para notificações
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification-toast {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background-color: #fff;
        color: #333;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        justify-content: space-between;
        max-width: 350px;
        transform: translateY(100px);
        opacity: 0;
        transition: all 0.3s ease;
        z-index: 1000;
    }
    
    .notification-toast.show {
        transform: translateY(0);
        opacity: 1;
    }
    
    .notification-toast .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .notification-toast i {
        font-size: 1.2rem;
    }
    
    .notification-toast.success {
        border-left: 4px solid #28a745;
    }
    
    .notification-toast.success i {
        color: #28a745;
    }
    
    .notification-toast.error {
        border-left: 4px solid #dc3545;
    }
    
    .notification-toast.error i {
        color: #dc3545;
    }
    
    .notification-toast.warning {
        border-left: 4px solid #ffc107;
    }
    
    .notification-toast.warning i {
        color: #ffc107;
    }
    
    .notification-toast.info {
        border-left: 4px solid #17a2b8;
    }
    
    .notification-toast.info i {
        color: #17a2b8;
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 1.2rem;
        color: #6c757d;
        cursor: pointer;
        padding: 0 0 0 15px;
        margin-left: 10px;
        line-height: 1;
    }
    
    .notification-close:hover {
        color: #343a40;
    }
`;

document.head.appendChild(notificationStyles);
