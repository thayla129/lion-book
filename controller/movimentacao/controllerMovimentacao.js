/**********************************************************************************************************************************************************************************
 * Objetivo: Controller responsável pela manipulação do CRUD de dados de movimentações 
 * Data: 30/10/2025
 * Autor: Thayla Amorim 
 * Versões: 1.0
 ***********************************************************************************************************************************************************************************/

const MESSAGE = require('../../modulo/config');
const movimentacaoDAO = require('../../model/DAO/movimentacao');

// Função para inserir uma movimentação
const inserirMovimentacao = async function (movimentacao, contentType) {
    try {
        if(String(contentType).toLowerCase() == 'application/json') { 
            if (movimentacao.id_movimentacao == undefined || movimentacao.id_movimentacao == '' || movimentacao.id_movimentacao == null ||
                movimentacao.id_usuario == undefined || movimentacao.id_usuario == '' || movimentacao.id_usuario == null ||
                movimentacao.id_livro == undefined || movimentacao.id_livro == '' || movimentacao.id_livro == null) {
                return MESSAGE.ERROR_REQUIRE_FIELDS
            } else {
                let resultMovimentacao = await movimentacaoDAO.insertMovimentacao(movimentacao)
                if (resultMovimentacao)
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

// Função para listar todas as movimentações
const listarMovimentacoes = async function () {
    try{ 
        let dadosMovimentacoes = {}
        let resultMovimentacoes = await movimentacaoDAO.selectAllMovimentacoes()

        if(resultMovimentacoes != false && typeof(resultMovimentacoes) == 'object') {
            if(resultMovimentacoes.length > 0) {
                dadosMovimentacoes.status = true 
                dadosMovimentacoes.status_code = 200
                dadosMovimentacoes.items = resultMovimentacoes.length
                dadosMovimentacoes.movimentacoes = resultMovimentacoes
                return dadosMovimentacoes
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

// Função para buscar uma movimentação pelo ID
const buscarMovimentacao = async function (idMovimentacao) {
    try {
        if (idMovimentacao == undefined || idMovimentacao == '' || idMovimentacao == null) {
            return MESSAGE.ERROR_REQUIRE_FIELDS
        } else {
            let dadosMovimentacao = {}
            let resultMovimentacao = await movimentacaoDAO.selectByIdMovimentacao(idMovimentacao)

            if(resultMovimentacao != false && typeof(resultMovimentacao) == 'object') {
                if(resultMovimentacao.length > 0) {
                    dadosMovimentacao.status = true 
                    dadosMovimentacao.status_code = 200
                    dadosMovimentacao.movimentacao = resultMovimentacao[0]
                    return dadosMovimentacao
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
    inserirMovimentacao,
    listarMovimentacoes,
    buscarMovimentacao
}