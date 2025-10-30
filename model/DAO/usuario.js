/*
* Objetivo: Model responsável pelo CRUD de dados de usuários no Banco de Dados 
 * Data: 30/10/2025
 * Autor: Thayla Amorim  
* Versão: 1.0
*/

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

// Função para inserir um novo usuário no banco de dados
const insertUsuario = async function(usuario){
    try {
        let sql = `insert into tbl_usuario (login, senha)
                   values ('${usuario.login}', '${usuario.senha}')`

        let result = await prisma.$executeRawUnsafe(sql)
        return result ? true : false
    } catch (error){
        return false
    }
}

// Função para atualizar um usuário existente no banco de dados
const updateUsuario = async function(usuario){
    try {
        let sql = `update tbl_usuario set 
                   login = '${usuario.login}',
                   senha = '${usuario.senha}'
                   where id = ${usuario.id}`
        
        let result = await prisma.$executeRawUnsafe(sql)
        return result ? true : false
    } catch (error) {
        return false
    }
}

// Função para excluir um usuário existente no banco de dados
const deleteUsuario = async function(id){
    try {
        let sql = 'delete from tbl_usuario where id=' + id
        let result = await prisma.$executeRawUnsafe(sql)
        return result ? true : false
    } catch (error) {
        return false 
    }
}

// Função para retornar todos os usuários do banco de dados
const selectAllUsuarios = async function(){
    try {
        let sql = 'select * from tbl_usuario order by id desc'
        let result = await prisma.$queryRawUnsafe(sql)
        return result ? result : false
    } catch (error) {
        return false 
    }
}

// Função para listar um usuário pelo ID no banco de dados
const selectByIdUsuario = async function(id){
    try {
        let sql = 'select * from tbl_usuario where id=' + id
        let result = await prisma.$queryRawUnsafe(sql)
        return result ? result : false
    } catch (error) {
        return false 
    }
}

module.exports = {
    insertUsuario,
    updateUsuario,
    deleteUsuario,
    selectAllUsuarios,
    selectByIdUsuario
}