/*
* Objetivo: Model responsável pelo CRUD de dados de movimentações no Banco de Dados 
 * Data: 30/10/2025
 * Autor: Thayla Amorim 
* Versão: 1.0
*/

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

// Função para inserir uma nova movimentação no banco de dados
const insertMovimentacao = async function(movimentacao){
    try {
        let sql = `insert into tbl_movimentacao (id_movimentacao, id_usuario, quantidade, data_movimentacao, id_livro)
                   values (${movimentacao.id_movimentacao}, 
                           ${movimentacao.id_usuario}, 
                           ${movimentacao.quantidade || 'null'}, 
                           ${movimentacao.data_movimentacao ? `'${movimentacao.data_movimentacao}'` : 'CURDATE()'}, 
                           ${movimentacao.id_livro})`

        let result = await prisma.$executeRawUnsafe(sql)
        return result ? true : false
    } catch (error){
        return false
    }
}

// Função para retornar todas as movimentações do banco de dados com dados relacionados
const selectAllMovimentacoes = async function(){
    try {
        let sql = `select m.id, m.quantidade, m.data_movimentacao,
                          u.login as usuario_login,
                          l.titulo as livro_titulo,
                          t.tipo as tipo_movimentacao
                   from tbl_movimentacao m
                   inner join tbl_usuario u on m.id_usuario = u.id
                   inner join tbl_livro l on m.id_livro = l.id
                   inner join tipo_movimentacao t on m.id_movimentacao = t.id
                   order by m.id desc`
        
        let result = await prisma.$queryRawUnsafe(sql)
        return result ? result : false
    } catch (error) {
        return false 
    }
}

// Função para listar uma movimentação pelo ID no banco de dados
const selectByIdMovimentacao = async function(id){
    try {
        let sql = `select m.id, m.quantidade, m.data_movimentacao,
                          u.login as usuario_login,
                          l.titulo as livro_titulo,
                          t.tipo as tipo_movimentacao
                   from tbl_movimentacao m
                   inner join tbl_usuario u on m.id_usuario = u.id
                   inner join tbl_livro l on m.id_livro = l.id
                   inner join tipo_movimentacao t on m.id_movimentacao = t.id
                   where m.id = ${id}`
        
        let result = await prisma.$queryRawUnsafe(sql)
        return result ? result : false
    } catch (error) {
        return false 
    }
}

module.exports = {
    insertMovimentacao,
    selectAllMovimentacoes,
    selectByIdMovimentacao
}