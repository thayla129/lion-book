/**********************************************************************************************************************************************************************************
 * Objetivo: Controller responsável pela manipulação do CRUD de dados de livros 
 * Data: 30/10/2025
 * Autor: Thayla Amorim 
 * Versões: 1.0
 ***********************************************************************************************************************************************************************************/

const MESSAGE = require('../../modulo/config');
const livroDAO = require('../../model/DAO/livro');

// Função para inserir um livro
const inserirLivro = async function (livro, contentType) {
    try {
        if(String(contentType).toLowerCase() == 'application/json') { 
            if (livro.titulo == undefined || livro.titulo == '' || livro.titulo == null || livro.titulo.length > 100) {
                return MESSAGE.ERROR_REQUIRE_FIELDS
            } else {
                let resultLivro = await livroDAO.insertLivro(livro)
                if (resultLivro)
                    return MESSAGE.SUCCESS_CREATED_ITEM
                else
                    return MESSAGE.ERROR_INTERNAL_SERVER_MODEL
            }
        } else {
            return MESSAGE.ERROR_CONTENT_TYPE
        } 
    } catch (error) {
        return MESSAGE.ERROR_INTERNAL_SERVER_CONTROLLER
    }
}

// Função para atualizar um livro
const atualizarLivro = async function (livro, idLivro, contentType) {
    try {
        if(String(contentType).toLowerCase() == 'application/json') {
            if (livro.titulo == undefined || livro.titulo == '' || livro.titulo == null || livro.titulo.length > 100 ||
                idLivro == undefined || idLivro == '' || idLivro == null) {
                return MESSAGE.ERROR_REQUIRE_FIELDS
            } else {
                livro.id = idLivro
                let resultLivro = await livroDAO.updateLivro(livro)
                if (resultLivro)
                    return MESSAGE.SUCCESS_UPDATED_ITEM
                else
                    return MESSAGE.ERROR_INTERNAL_SERVER_MODEL
            }
        } else {
            return MESSAGE.ERROR_CONTENT_TYPE
        }
    } catch (error) {
        return MESSAGE.ERROR_INTERNAL_SERVER_CONTROLLER
    }
}

// Função para excluir um livro
const excluirLivro = async function (idLivro) {
    try {
        if (idLivro == undefined || idLivro == '' || idLivro == null) {
            return MESSAGE.ERROR_REQUIRE_FIELDS
        } else {
            let resultLivro = await livroDAO.deleteLivro(idLivro)
            if (resultLivro)
                return MESSAGE.SUCCESS_DELETE_ITEM
            else
                return MESSAGE.ERROR_INTERNAL_SERVER_MODEL
        }
    } catch (error) {
        return MESSAGE.ERROR_INTERNAL_SERVER_CONTROLLER
    }
}

// Função para listar todos os livros
const listarLivros = async function () {
    try{ 
        let dadosLivros = {}
        let resultLivros = await livroDAO.selectAllLivros()

        if(resultLivros != false && typeof(resultLivros) == 'object') {
            if(resultLivros.length > 0) {
                dadosLivros.status = true 
                dadosLivros.status_code = 200
                dadosLivros.items = resultLivros.length
                dadosLivros.livros = resultLivros
                return dadosLivros
            } else {
                return MESSAGE.ERROR_NOT_FOUND
            }
        } else {
            return MESSAGE.ERROR_INTERNAL_SERVER_MODEL
        }
    } catch (error) {
        return MESSAGE.ERROR_INTERNAL_SERVER_CONTROLLER
    }
}

// Função para buscar um livro pelo ID
const buscarLivro = async function (idLivro) {
    try {
        if (idLivro == undefined || idLivro == '' || idLivro == null) {
            return MESSAGE.ERROR_REQUIRE_FIELDS
        } else {
            let dadosLivro = {}
            let resultLivro = await livroDAO.selectByIdLivro(idLivro)

            if(resultLivro != false && typeof(resultLivro) == 'object') {
                if(resultLivro.length > 0) {
                    dadosLivro.status = true 
                    dadosLivro.status_code = 200
                    dadosLivro.livro = resultLivro[0]
                    return dadosLivro
                } else {
                    return MESSAGE.ERROR_NOT_FOUND
                }
            } else {
                return MESSAGE.ERROR_INTERNAL_SERVER_MODEL
            }
        }
    } catch (error) {
        return MESSAGE.ERROR_INTERNAL_SERVER_CONTROLLER
    }
}

module.exports = {
    inserirLivro,
    atualizarLivro,
    excluirLivro,
    listarLivros,
    buscarLivro
}