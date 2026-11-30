package com.stockcontrol.stockcontrol.repository;

import com.stockcontrol.stockcontrol.model.Produto;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public class ProdutoRepository {
    private final MongoTemplate mongoTemplate;

    public ProdutoRepository(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public void salvar(Produto produto) {
        mongoTemplate.save(produto);
    }

    public Produto buscarPorCodigo(String codigo) {
        Query query = new Query(Criteria.where("_id").is(codigo));
        return mongoTemplate.findOne(query, Produto.class);
    }

    public List<Produto> listarTodos() {
        return mongoTemplate.findAll(Produto.class);
    }

    public void atualizar(Produto produto) {
        mongoTemplate.save(produto);
    }

    public void excluir(String codigo) {
        Produto produto = buscarPorCodigo(codigo);
        if (produto != null) {
            mongoTemplate.remove(produto);
        }
    }
}
