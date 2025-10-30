/**********************************************************************************************************************************************************************************
 * Objetivo: Controller responsável pela manipulação do CRUD de dados de usuários 
 * Data: 30/10/2025
 * Autor: Thayla Amorim 
 * Versões: 1.0
 ***********************************************************************************************************************************************************************************/

const MESSAGE = require('../../modulo/config');
const usuarioDAO = require('../../model/DAO/usuario');

// Função para inserir um usuário
const inserirUsuario = async function (usuario, contentType) {
    try {
        if(String(contentType).toLowerCase() == 'application/json') { 
            if (usuario.login == undefined || usuario.login == '' || usuario.login == null || usuario.login.length > 45 ||
                usuario.senha == undefined || usuario.senha == '' || usuario.senha == null || usuario.senha.length > 45) {
                return MESSAGE.ERROR_REQUIRE_FIELDS
            } else {
                let resultUsuario = await usuarioDAO.insertUsuario(usuario)
                if (resultUsuario)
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

// Função para atualizar um usuário
const atualizarUsuario = async function (usuario, idUsuario, contentType) {
    try {
        if(String(contentType).toLowerCase() == 'application/json') {
            if (usuario.login == undefined || usuario.login == '' || usuario.login == null || usuario.login.length > 45 ||
                usuario.senha == undefined || usuario.senha == '' || usuario.senha == null || usuario.senha.length > 45 ||
                idUsuario == undefined || idUsuario == '' || idUsuario == null) {
                return MESSAGE.ERROR_REQUIRE_FIELDS
            } else {
                usuario.id = idUsuario
                let resultUsuario = await usuarioDAO.updateUsuario(usuario)
                if (resultUsuario)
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

// Função para excluir um usuário
const excluirUsuario = async function (idUsuario) {
    try {
        if (idUsuario == undefined || idUsuario == '' || idUsuario == null) {
            return MESSAGE.ERROR_REQUIRE_FIELDS
        } else {
            let resultUsuario = await usuarioDAO.deleteUsuario(idUsuario)
            if (resultUsuario)
                return MESSAGE.SUCCESS_DELETE_ITEM
            else
                return MESSAGE.ERROR_INTERNAL_SERVER_MODEL
        }
    } catch (error) {
        return MESSAGE.ERROR_INTERNAL_SERVER_CONTROLLER
    }
}

// Função para listar todos os usuários
const listarUsuarios = async function () {
    try{ 
        let dadosUsuarios = {}
        let resultUsuarios = await usuarioDAO.selectAllUsuarios()

        if(resultUsuarios != false && typeof(resultUsuarios) == 'object') {
            if(resultUsuarios.length > 0) {
                dadosUsuarios.status = true 
                dadosUsuarios.status_code = 200
                dadosUsuarios.items = resultUsuarios.length
                dadosUsuarios.usuarios = resultUsuarios
                return dadosUsuarios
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

// Função para buscar um usuário pelo ID
const buscarUsuario = async function (idUsuario) {
    try {
        if (idUsuario == undefined || idUsuario == '' || idUsuario == null) {
            return MESSAGE.ERROR_REQUIRE_FIELDS
        } else {
            let dadosUsuario = {}
            let resultUsuario = await usuarioDAO.selectByIdUsuario(idUsuario)

            if(resultUsuario != false && typeof(resultUsuario) == 'object') {
                if(resultUsuario.length > 0) {
                    dadosUsuario.status = true 
                    dadosUsuario.status_code = 200
                    dadosUsuario.usuario = resultUsuario[0]
                    return dadosUsuario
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
    inserirUsuario,
    atualizarUsuario,
    excluirUsuario,
    listarUsuarios,
    buscarUsuario
}