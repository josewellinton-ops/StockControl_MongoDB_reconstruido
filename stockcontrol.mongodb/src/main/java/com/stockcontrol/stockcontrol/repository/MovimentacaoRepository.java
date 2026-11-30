package com.stockcontrol.stockcontrol.repository;

import com.stockcontrol.stockcontrol.model.Movimentacao;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public class MovimentacaoRepository {
    private final MongoTemplate mongoTemplate;

    public MovimentacaoRepository(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public void salvar(Movimentacao movimentacao) {
        mongoTemplate.save(movimentacao);
    }

    public List<Movimentacao> listarTodas() {
        return mongoTemplate.findAll(Movimentacao.class);
    }

    public void excluirTodas() {
        mongoTemplate.remove(new Query(Criteria.where("_id").exists(true)), Movimentacao.class);
    }
}
