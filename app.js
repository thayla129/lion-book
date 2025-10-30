/**********************************************************************************************************************************************************************************
 * Objetivo: API responsável pelas requisições do projeto LionBook - Sistema de Biblioteca
 * Data: 30/10/2025
 * Autor: Thayla Amorim 
 * Versões: 1.0
 * Observações:
 * ************ Para criar a API precisamos instalar:
 *              express   npm install express --save
 *              cors        npm install cors --save
 *              body-parser npm install body-parser --save
 * ************* Para criar conexão com o banco de dados MYSQL precisamos instalar:
 *               prisma        npm install prisma --save
 *               prisma/client npm install @prisma/client --save
 * 
 * Após a instalação do prisma é necessário inicializar o prisma:
 *             npx prisma init 
 * Para sincronização do prisma com o banco de dados podemos utilizar:
 *             npx prisma migrate dev 
 ***********************************************************************************************************************************************************************************/

//Import das bibliotecas para criar a API 
const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')

//Import dos controllers do projeto
const controllerLivro = require('./controller/livro/controllerLivro.js')
const controllerUsuario = require('./controller/usuario/controllerUsuario.js')
const controllerMovimentacao = require('./controller/movimentacao/controllerMovimentacao.js')

//criando o  formato de dados que sera recebido no body da requisição (post/put)
const bodyParserJSON = bodyParser.json()

//Cria o objeto app para criar a API

const app = express()

// Configuração para servir arquivos estáticos da pasta public
app.use(express.static('public'))

// Rota para a página inicial
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/login.html');
});

app.use((request, response, next)=>{
    response.header('Access-Control-Allow-Origin', '*')
    response.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')

    app.use(cors())
    next()
})

// ========== ROTAS PARA LIVROS ==========
app.post('/v1/lionbook/livro', cors(), bodyParserJSON, async function (request, response) {
    let contentType = request.headers['content-type']
    let dadosBody = request.body
    let result = await controllerLivro.inserirLivro(dadosBody, contentType)
    response.status(result.status_code)
    response.json(result)
})

app.get('/v1/lionbook/livros', cors(), async function (request, response) {
    let result = await controllerLivro.listarLivros()
    response.status(result.status_code)
    response.json(result)
})

app.get('/v1/lionbook/livro/:id', cors(), async function (request, response) {
    let idLivro = request.params.id
    let result = await controllerLivro.buscarLivro(idLivro)
    response.status(result.status_code)
    response.json(result)
})

app.put('/v1/lionbook/livro/:id', cors(), bodyParserJSON, async function (request, response) {
    let contentType = request.headers['content-type']
    let idLivro = request.params.id
    let dadosBody = request.body
    let result = await controllerLivro.atualizarLivro(dadosBody, idLivro, contentType)
    response.status(result.status_code)
    response.json(result)
})

app.delete('/v1/lionbook/livro/:id', cors(), async function (request, response) {
    let idLivro = request.params.id
    let result = await controllerLivro.excluirLivro(idLivro)
    response.status(result.status_code)
    response.json(result)
})

// ========== ROTAS PARA USUÁRIOS ==========
app.post('/v1/lionbook/usuario', cors(), bodyParserJSON, async function (request, response) {
    let contentType = request.headers['content-type']
    let dadosBody = request.body
    let result = await controllerUsuario.inserirUsuario(dadosBody, contentType)
    response.status(result.status_code)
    response.json(result)
})

app.get('/v1/lionbook/usuarios', cors(), async function (request, response) {
    let result = await controllerUsuario.listarUsuarios()
    response.status(result.status_code)
    response.json(result)
})

app.get('/v1/lionbook/usuario/:id', cors(), async function (request, response) {
    let idUsuario = request.params.id
    let result = await controllerUsuario.buscarUsuario(idUsuario)
    response.status(result.status_code)
    response.json(result)
})

app.put('/v1/lionbook/usuario/:id', cors(), bodyParserJSON, async function (request, response) {
    let contentType = request.headers['content-type']
    let idUsuario = request.params.id
    let dadosBody = request.body
    let result = await controllerUsuario.atualizarUsuario(dadosBody, idUsuario, contentType)
    response.status(result.status_code)
    response.json(result)
})

app.delete('/v1/lionbook/usuario/:id', cors(), async function (request, response) {
    let idUsuario = request.params.id
    let result = await controllerUsuario.excluirUsuario(idUsuario)
    response.status(result.status_code)
    response.json(result)
})

// ========== ROTAS PARA MOVIMENTAÇÕES ==========
app.post('/v1/lionbook/movimentacao', cors(), bodyParserJSON, async function (request, response) {
    let contentType = request.headers['content-type']
    let dadosBody = request.body
    let result = await controllerMovimentacao.inserirMovimentacao(dadosBody, contentType)
    response.status(result.status_code)
    response.json(result)
})

// Configuração da porta do servidor
const PORT = process.env.PORT || 3000;

// Iniciar o servidor
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log(`Para acessar o sistema, abra no navegador: http://localhost:${PORT}`);
});

app.get('/v1/lionbook/movimentacoes', cors(), async function (request, response) {
    let result = await controllerMovimentacao.listarMovimentacoes()
    response.status(result.status_code)
    response.json(result)
})

app.get('/v1/lionbook/movimentacao/:id', cors(), async function (request, response) {
    let idMovimentacao = request.params.id
    let result = await controllerMovimentacao.buscarMovimentacao(idMovimentacao)
    response.status(result.status_code)
    response.json(result)
})
app.listen(8080, function(){
    console.log('Servidor aguardando novas requisições....')
})