/*
* Objetivo: Model responsável pelo CRUD de dados de livros no Banco de Dados 
 * Data: 30/10/2025
 * Autor: Thayla Amorim 
* Versão: 1.0
*/

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

// Função para inserir um novo livro no banco de dados
const insertLivro = async function(livro){
    try {
        let sql = `insert into tbl_livro (titulo, data_publicacao, quantidade, isbn)
                   values ('${livro.titulo}', 
                           ${livro.data_publicacao ? `'${livro.data_publicacao}'` : 'null'}, 
                           ${livro.quantidade || 'null'}, 
                           ${livro.isbn ? `'${livro.isbn}'` : 'null'})`

        let result = await prisma.$executeRawUnsafe(sql)
        return result ? true : false
    } catch (error){
        return false
    }
}

// Função para atualizar um livro existente no banco de dados
const updateLivro = async function(livro){
    try {
        let sql = `update tbl_livro set 
                   titulo = '${livro.titulo}',
                   data_publicacao = ${livro.data_publicacao ? `'${livro.data_publicacao}'` : 'null'},
                   quantidade = ${livro.quantidade || 'null'},
                   isbn = ${livro.isbn ? `'${livro.isbn}'` : 'null'}
                   where id = ${livro.id}`
        
        let result = await prisma.$executeRawUnsafe(sql)
        return result ? true : false
    } catch (error) {
        return false
    }
}

// Função para excluir um livro existente no banco de dados
const deleteLivro = async function(id){
    try {
        let sql = 'delete from tbl_livro where id=' + id
        let result = await prisma.$executeRawUnsafe(sql)
        return result ? true : false
    } catch (error) {
        return false 
    }
}

// Função para retornar todos os livros do banco de dados
const selectAllLivros = async function(){
    try {
        let sql = 'select * from tbl_livro order by id desc'
        let result = await prisma.$queryRawUnsafe(sql)
        return result ? result : false
    } catch (error) {
        return false 
    }
}

// Função para listar um livro pelo ID no banco de dados
const selectByIdLivro = async function(id){
    try {
        let sql = 'select * from tbl_livro where id=' + id
        let result = await prisma.$queryRawUnsafe(sql)
        return result ? result : false
    } catch (error) {
        return false 
    }
}

module.exports = {
    insertLivro,
    updateLivro,
    deleteLivro,
    selectAllLivros,
    selectByIdLivro
}