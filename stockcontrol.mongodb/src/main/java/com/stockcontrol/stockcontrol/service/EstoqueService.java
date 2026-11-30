
package com.stockcontrol.stockcontrol.service;

import com.stockcontrol.stockcontrol.model.Movimentacao;
import com.stockcontrol.stockcontrol.model.Produto;
import com.stockcontrol.stockcontrol.repository.MovimentacaoRepository;
import com.stockcontrol.stockcontrol.repository.ProdutoRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class EstoqueService {

    private final ProdutoRepository produtoRepository;
    private final MovimentacaoRepository movimentacaoRepository;

    public EstoqueService(
            ProdutoRepository produtoRepository,
            MovimentacaoRepository movimentacaoRepository) {

        this.produtoRepository = produtoRepository;
        this.movimentacaoRepository = movimentacaoRepository;
    }

    public void registrarEntrada(String codigo, int quantidade) {

        validarQuantidade(quantidade);

        Produto produto = buscarProduto(codigo);

        produto.setQuantidade(
                produto.getQuantidade() + quantidade
        );

        produtoRepository.atualizar(produto);

        registrarMovimentacao(codigo, "ENTRADA", quantidade);
    }

    public void registrarSaida(String codigo, int quantidade) {

        validarQuantidade(quantidade);

        Produto produto = buscarProduto(codigo);

        if (produto.getQuantidade() < quantidade) {
            throw new IllegalArgumentException(
                    "Estoque insuficiente! Quantidade disponível: "
                            + produto.getQuantidade()
            );
        }

        produto.setQuantidade(
                produto.getQuantidade() - quantidade
        );

        produtoRepository.atualizar(produto);

        registrarMovimentacao(codigo, "SAIDA", quantidade);
    }

    private Produto buscarProduto(String codigo) {

        Produto produto = produtoRepository.buscarPorCodigo(codigo);

        if (produto == null) {
            throw new IllegalArgumentException(
                    "Produto não encontrado!"
            );
        }

        return produto;
    }

    private void registrarMovimentacao(
            String codigo,
            String tipo,
            int quantidade) {

        String id = UUID.randomUUID().toString();

        String dataHora = LocalDateTime.now().toString();

        Movimentacao movimentacao = new Movimentacao(
                id,
                codigo,
                tipo,
                quantidade,
                dataHora
        );

        movimentacaoRepository.salvar(movimentacao);
    }

    private void validarQuantidade(int quantidade) {

        if (quantidade <= 0) {
            throw new IllegalArgumentException(
                    "A quantidade deve ser maior que zero!"
            );
        }
    }

    public List<Movimentacao> listarHistorico() {

        return movimentacaoRepository.listarTodas();
    }

    public List<Produto> listarEstoqueBaixo() {

        List<Produto> produtos = produtoRepository.listarTodos();

        return produtos.stream()
                .filter(produto ->
                        produto.getQuantidade() <= produto.getEstoqueMinimo()
                )
                .toList();
    }
    public void excluirHistorico() {
        movimentacaoRepository.excluirTodas();
    }
}
